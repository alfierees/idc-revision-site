import { generateText } from "ai";

/** Vercel AI Gateway model id. When changing it, update the prices so the monthly cap stays right. */
export const MODEL = "anthropic/claude-haiku-5.5";
/** US dollars per million tokens, which is also millionths of a dollar per token. */
const PRICE = { input: 0.1, output: 0.5 };
/** Includes the model's own reasoning, not just the visible answer. */
const MAX_OUTPUT_TOKENS = 4000;

/** Set aside per question before the real cost is known: 12,000 tokens in and a full-length reply, rounded up. */
export const RESERVE_MICRO_USD = 4000;

export interface Generated { text: string; complete: boolean; refused: boolean; microUsd: number }

export async function generateAnswer(instructions: string, prompt: string): Promise<Generated> {
  const result = await generateText({
    model: MODEL,
    instructions,
    prompt,
    reasoning: "low",
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    maxRetries: 1,
    abortSignal: AbortSignal.timeout(45_000),
    // Students' questions go only to providers that neither keep them nor train on them.
    providerOptions: { gateway: { zeroDataRetention: true, disallowPromptTraining: true } },
  });
  const { inputTokens = 0, outputTokens = 0 } = result.usage;
  return {
    text: result.text.trim(),
    complete: result.finishReason === "stop",
    refused: result.finishReason === "content-filter",
    microUsd: Math.ceil(inputTokens * PRICE.input + outputTokens * PRICE.output),
  };
}
