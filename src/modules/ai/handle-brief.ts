import "server-only";

import type { DreamBrief } from "@/modules/roadmap/types";
import { briefSchema } from "./brief-schema";

/** Shared request handling: validate, generate, and never leak internals. */
export async function handleBrief(
  request: Request,
  generate: (brief: DreamBrief) => Promise<unknown>,
): Promise<Response> {
  const parsed = briefSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "invalid_brief" }, { status: 400 });
  }
  try {
    return Response.json(await generate(parsed.data));
  } catch (error) {
    console.error("Generation failed", error);
    return Response.json({ error: "generation_failed" }, { status: 502 });
  }
}
