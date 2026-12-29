import { z } from "zod";
import { LOCALES } from "@/i18n/locale";
import { DOMAIN_IDS, GOAL_MAX, GOAL_MIN, goalContextSchema } from "@/modules/goal-intelligence/types";
import { answerSchema, exchangeSchema, questionSchema } from "@/modules/questionnaire/types";
import { storyBodySchema } from "@/modules/storyboard/types";

/** The scenes of a finished story, to look for photos again. */
export const picturesInput = z.object({ locale: z.enum(LOCALES), scenes: storyBodySchema.shape.scenes });

const MAX_BODY = 24_000;

export const goalInput = z.object({
  goal: z.string().trim().min(GOAL_MIN).max(GOAL_MAX),
  locale: z.enum(LOCALES),
  domain: z.enum(DOMAIN_IDS).optional(),
});
export const rebuildInput = goalInput.extend({ answers: z.record(questionSchema.shape.id, answerSchema) });
export const contextInput = z.object({
  context: goalContextSchema,
  exchanges: z.array(exchangeSchema).max(12),
});
export const planInput = contextInput.extend({ existingActionIds: z.array(z.string().max(50)).max(40).optional() });

/** Checks the request, runs the engine, and never leaks an internal error. */
export async function answer<S extends z.ZodType>(
  request: Request,
  schema: S,
  run: (input: z.infer<S>) => Promise<unknown>,
): Promise<Response> {
  const body = await request.text().catch(() => "");
  let input: unknown;
  try {
    input = body.length <= MAX_BODY ? JSON.parse(body) : undefined;
  } catch {
    input = undefined;
  }
  const parsed = schema.safeParse(input);
  if (!parsed.success) return Response.json({ error: "invalid_request" }, { status: 400 });
  try {
    return Response.json(await run(parsed.data));
  } catch (error) {
    console.error(JSON.stringify({ at: "api", error: error instanceof Error ? error.constructor.name : "unknown" }));
    return Response.json({ error: "generation_failed" }, { status: 502 });
  }
}
