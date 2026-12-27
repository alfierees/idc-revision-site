// Spending and abuse limits, kept in Redis so they hold across function instances.
import { createHmac } from "node:crypto";
import { Redis } from "@upstash/redis";

export const LIMITS = {
  /** Per browser per day. */
  personPerDay: 40,
  /** Per network address. High enough for a class sharing the campus Wi-Fi. */
  networkPerMinute: 20,
  networkPerDay: 400,
  /** The whole site, per calendar month (UTC). */
  monthlyUsd: 5,
};

const MONTH_TTL = 40 * 24 * 60 * 60;
const DAY_TTL = 26 * 60 * 60;

export function redisFromEnv(): { redis: Redis; secret: string } | null {
  const url = process.env.RAG_REDIS_KV_REST_API_URL;
  const token = process.env.RAG_REDIS_KV_REST_API_TOKEN;
  return url && token ? { redis: new Redis({ url, token }), secret: token } : null;
}

export type LimitHit = "minute" | "day" | "month";
export const spendKey = (now: Date) => `ask:spend:${now.toISOString().slice(0, 7)}`;

/**
 * Counts this question and sets aside `reserve` millionths of a dollar for it.
 * The visitor key is a hash that includes the date and a server secret, so it
 * can't be turned back into an address or followed from one day to the next.
 */
export async function takeSlot(
  redis: Redis, secret: string, visitor: { ip: string; userAgent: string }, reserve: number, now = new Date(),
): Promise<LimitHit | null> {
  const day = now.toISOString().slice(0, 10);
  const hash = (value: string) => createHmac("sha256", secret).update(`${day}\0${value}`).digest("hex").slice(0, 24);
  const network = hash(visitor.ip);
  const person = hash(`${visitor.ip}\0${visitor.userAgent}`);
  const minuteKey = `ask:net:${network}:${Math.floor(now.getTime() / 60_000)}`;
  const [perMinute, , networkDay, , personDay] = await redis.multi()
    .incr(minuteKey).expire(minuteKey, 90)
    .incr(`ask:net:${network}`).expire(`ask:net:${network}`, DAY_TTL)
    .incr(`ask:person:${person}`).expire(`ask:person:${person}`, DAY_TTL)
    .exec<number[]>();
  if (perMinute > LIMITS.networkPerMinute) return "minute";
  if (networkDay > LIMITS.networkPerDay || personDay > LIMITS.personPerDay) return "day";

  const key = spendKey(now);
  const [spent] = await redis.multi().incrby(key, reserve).expire(key, MONTH_TTL).exec<number[]>();
  if (spent > LIMITS.monthlyUsd * 1_000_000) {
    await redis.decrby(key, reserve);
    return "month";
  }
  return null;
}

/** Swaps the amount set aside for what the question really cost. */
export async function settle(redis: Redis, reserve: number, actual: number, now: Date): Promise<void> {
  if (actual !== reserve) await redis.incrby(spendKey(now), actual - reserve);
}
