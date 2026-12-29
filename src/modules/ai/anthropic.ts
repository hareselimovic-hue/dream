import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { RefusedError, type TextProvider, type TextTask } from "./text-provider";

/** Understanding and choosing photos are quick work. Stories and plans deserve more thought. */
export const EFFORT: Record<TextTask, "low" | "medium"> = {
  understand: "low", questions: "low", story: "medium", plan: "medium", searches: "low", pick: "low",
};

/**
 * Claude through the official SDK. Off unless TEXT_PROVIDER=anthropic, because
 * every call costs money. Retries live in engine.ts, so the SDK does none.
 */
export function anthropicTextProvider(
  model: string,
  client = new Anthropic({ maxRetries: 0 }),
): TextProvider {
  return {
    id: "anthropic",
    async write({ task, schema, system, input, signal }) {
      const message = await client.beta.messages.parse(
        {
          model,
          max_tokens: 16_000,
          system,
          messages: [{ role: "user", content: input }],
          output_config: { effort: EFFORT[task], format: betaZodOutputFormat(schema) },
          // If a safety classifier declines, the API may try its default fallback model.
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
        },
        { signal },
      );
      if (message.stop_reason === "refusal") throw new RefusedError("refusal");
      if (message.stop_reason !== "end_turn") throw new Error(`stopped: ${message.stop_reason}`);
      return {
        value: message.parsed_output,
        tokensIn: message.usage.input_tokens,
        tokensOut: message.usage.output_tokens,
      };
    },
  };
}
