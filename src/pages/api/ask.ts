import type { APIRoute } from "astro";
import { findPassages, isCourse } from "../../lib/ask/courses";
import { redisFromEnv, settle, takeSlot, type LimitHit } from "../../lib/ask/limits";
import { generateAnswer, RESERVE_MICRO_USD } from "../../lib/ask/model";
import { buildPrompt, citedSources, INSTRUCTIONS, type Turn } from "../../lib/ask/prompt";
import { renderAnswer } from "../../lib/ask/render-answer";

export const prerender = false;

const MAX_QUESTION = 600;
const MAX_TURN = 3000;
const MAX_BODY = 24_000;

const LIMIT_MESSAGES: Record<LimitHit, string> = {
  minute: "Lots of questions at once. Please wait a minute and try again.",
  day: "You've reached today's question limit. It resets at midnight UTC.",
  month: "The bot has used up this month's budget. It'll be back next month.",
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function parseHistory(value: unknown): Turn[] {
  if (!Array.isArray(value)) return [];
  return value.slice(-4)
    .filter((t) => t && (t.role === "user" || t.role === "assistant") && typeof t.content === "string")
    .map((t) => ({ role: t.role, content: t.content.slice(0, MAX_TURN) }));
}

export const POST: APIRoute = async ({ request }) => {
  // Browsers send this header; it stops other websites from spending the budget through their visitors.
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return json({ error: "Please ask from the revision site." }, 403);

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ error: "That conversation is too long. Start a new chat." }, 413);
  let body: Record<string, unknown>;
  try { body = JSON.parse(raw) ?? {}; } catch { return json({ error: "Invalid request." }, 400); }
  const question = typeof body.question === "string" ? body.question.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject : "";
  if (!question || question.length > MAX_QUESTION) return json({ error: `Please ask a question of up to ${MAX_QUESTION} characters.` }, 400);
  if (!isCourse(subject)) return json({ error: "Please pick a course first." }, 400);
  const history = parseHistory(body.history);

  // No limits, no answers: without the counters the budget couldn't be protected.
  const store = redisFromEnv();
  if (!store) return json({ error: "The bot isn't switched on here yet." }, 503);

  const lastQuestion = history.findLast((turn) => turn.role === "user")?.content ?? "";
  const chunks = await findPassages(subject, question, question.length < 120 ? lastQuestion : "");
  if (!chunks.length) {
    const answer = "I couldn't find anything on that in this course's notes. Try naming the topic, or pick another course.";
    return json({ answer, html: `<p>${answer}</p>`, sources: [] });
  }

  const now = new Date();
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0].trim() || "unknown";
  try {
    const hit = await takeSlot(store.redis, store.secret, { ip, userAgent: request.headers.get("user-agent") ?? "" }, RESERVE_MICRO_USD, now);
    if (hit) return json({ error: LIMIT_MESSAGES[hit] }, 429);
  } catch (error) {
    console.error("ask: limits unavailable", error instanceof Error ? error.message : "unknown");
    return json({ error: "The bot is unavailable right now. Please try again later." }, 503);
  }

  // If the call fails outright its cost is unknown, so the full reserve stays counted.
  let cost = RESERVE_MICRO_USD;
  try {
    const { prompt, sources } = buildPrompt(question, history, chunks);
    const result = await generateAnswer(INSTRUCTIONS, prompt);
    cost = result.microUsd;
    if (result.refused) return json({ error: "The bot couldn't answer that one. Try rewording it." }, 422);
    if (!result.text || !result.complete) throw new Error("incomplete answer");
    return json({ answer: result.text, html: await renderAnswer(result.text, sources), sources: citedSources(result.text, sources) });
  } catch (error) {
    // Never log the question or the answer.
    const issue = error as { name?: string; statusCode?: number; message?: string };
    console.error("ask: answer failed", { name: issue.name, status: issue.statusCode, message: issue.message?.slice(0, 200) });
    return json({ error: "I couldn't get an answer just now. Please try again." }, 502);
  } finally {
    await settle(store.redis, RESERVE_MICRO_USD, cost, now).catch(() => {});
  }
};
