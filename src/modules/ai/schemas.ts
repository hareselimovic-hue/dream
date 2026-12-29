import { z } from "zod";
import { DOMAIN_IDS, INTENT_IDS, SAFETY_FLAGS } from "@/modules/goal-intelligence/types";

/**
 * What we ask a model to fill in. Flat, with every field required, because that
 * is what structured output handles best. Blank strings mean "nothing here".
 */
const questionDraft = z.object({
  id: z.string().describe("snake_case, unique in the conversation"),
  label: z.string().describe("two or three words that name the answer, e.g. 'Time per week'"),
  prompt: z.string(),
  hint: z.string().describe("blank unless it really helps"),
  kind: z.enum(["one", "many", "text"]),
  options: z.array(z.object({ value: z.string().describe("short snake_case id"), label: z.string() })),
  placeholder: z.string().describe("an example answer, only for kind 'text'"),
});
export type QuestionDraft = z.infer<typeof questionDraft>;

export const questionsDraft = z.object({
  questions: z.array(questionDraft),
  done: z.boolean().describe("true when these are the last questions, or none are needed"),
});

export const understandingDraft = z.object({
  title: z.string().describe("the goal as a short title, close to the person's own words"),
  summary: z.string().describe("one sentence that says back what they want"),
  intent: z.enum(INTENT_IDS),
  domains: z.array(z.enum(DOMAIN_IDS)),
  ambiguous: z.boolean(),
  safety: z.array(z.enum(SAFETY_FLAGS)),
  questions: z.array(questionDraft),
  done: z.boolean(),
});

export const storyDraft = z.object({
  title: z.string(),
  narrative: z.string(),
  direction: z.string().describe("in English: one visual style shared by all scenes"),
  scenes: z.array(
    z.object({
      title: z.string(),
      description: z.string(),
      caption: z.string(),
      imagePrompt: z.string().describe("in English"),
      sample: z.string().describe("id of a listed photo that truly shows this scene, else blank"),
    }),
  ),
});

export const searchesDraft = z.object({
  scenes: z.array(z.object({ id: z.string(), specific: z.string(), broader: z.string() })),
});

export const pickDraft = z.object({
  scenes: z.array(z.object({ id: z.string(), photo: z.string().describe("id of a candidate, or blank") })),
});
