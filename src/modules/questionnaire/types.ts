import { z } from "zod";

export const questionSchema = z.object({
  id: z.string().regex(/^[a-z][a-z0-9_]{0,39}$/),
  /** Two or three words, used when the answer is shown again: "Time per week". */
  label: z.string().trim().min(1).max(60),
  prompt: z.string().trim().min(1).max(200),
  hint: z.string().trim().max(200).optional(),
  kind: z.enum(["one", "many", "text"]),
  options: z
    .array(z.object({ value: z.string().min(1).max(40), label: z.string().trim().min(1).max(90) }))
    .max(8),
  /** Most answers a "many" question takes. */
  max: z.number().int().min(1).max(6).optional(),
  placeholder: z.string().trim().max(120).optional(),
});
export type Question = z.infer<typeof questionSchema>;

/** A question that has been asked. Later groups depend on earlier answers. */
export type AskedQuestion = Question & { group: number };

/** No values and no text means the person skipped it. */
export const answerSchema = z.object({
  values: z.array(z.string().max(40)).max(6),
  text: z.string().trim().max(200).optional(),
});
export type Answer = z.infer<typeof answerSchema>;
export type Answers = Record<string, Answer>;

/** One question and its answer, in words as well as ids. */
export const exchangeSchema = answerSchema.extend({
  id: questionSchema.shape.id,
  label: questionSchema.shape.label,
  question: z.string().max(200),
  /** What the person sees as their answer. Empty when skipped. */
  said: z.string().max(400),
});
export type Exchange = z.infer<typeof exchangeSchema>;

/** The next questions, or `done` when we know enough. */
export interface QuestionGroup {
  questions: Question[];
  done: boolean;
}

export const MAX_QUESTIONS = 6;

export const isSkipped = (a: Answer) => a.values.length === 0 && !a.text;

export function saidText(question: Question, answer: Answer): string {
  const labels = question.options.filter((o) => answer.values.includes(o.value)).map((o) => o.label);
  return [...labels, answer.text ?? ""].filter(Boolean).join(", ");
}

export function toExchanges(questions: Question[], answers: Answers): Exchange[] {
  return questions.flatMap((q) => {
    const answer = answers[q.id];
    if (!answer) return [];
    return [{ id: q.id, label: q.label, question: q.prompt, said: saidText(q, answer), ...answer }];
  });
}
