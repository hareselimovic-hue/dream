import type { z } from "zod";

export type TextTask = "understand" | "questions" | "story" | "plan" | "searches" | "pick";

export interface TextRequest<S extends z.ZodType> {
  task: TextTask;
  /** The shape of the answer. The engine checks it again after the provider. */
  schema: S;
  system: string;
  input: string;
  signal: AbortSignal;
}

export interface TextResult {
  value: unknown;
  tokensIn: number;
  tokensOut: number;
}

/** Anything that can fill a schema with text. Swap it in registry.ts. */
export interface TextProvider {
  id: string;
  write<S extends z.ZodType>(request: TextRequest<S>): Promise<TextResult>;
}

/** The provider said no for a reason that asking again won't change. */
export class RefusedError extends Error {}
