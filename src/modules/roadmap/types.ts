import { z } from "zod";

const line = z.string().trim().min(1).max(420);
const id = z.string().regex(/^[a-z0-9][a-z0-9_-]{0,49}$/);

export const actionSchema = z.object({
  /** Stable across languages and revisions, so ticks survive both. */
  id,
  title: z.string().trim().min(1).max(140),
  /** What to do, concretely. */
  how: line,
  why: line,
  doneWhen: line,
});
export type Action = z.infer<typeof actionSchema>;

export const milestoneSchema = z.object({
  id,
  title: z.string().trim().min(1).max(120),
  /** How this moves the goal closer, and why it comes at this point. */
  detail: line,
  doneWhen: line,
  /** Something you can count or see. */
  indicator: line,
  actions: z.array(actionSchema).min(1).max(4),
});
export type Milestone = z.infer<typeof milestoneSchema>;

export const assumptionSchema = z.object({
  /** Told to us, worked out from what we were told, or taken for granted. */
  kind: z.enum(["known", "estimate", "assumption"]),
  text: line,
});
export type Assumption = z.infer<typeof assumptionSchema>;

export const planBodySchema = z.object({
  summary: line,
  milestones: z.array(milestoneSchema).min(3).max(5),
  assumptions: z.array(assumptionSchema).min(1).max(8),
  /** Set when the goal and the time don't fit. The goal itself never changes. */
  reality: z.object({ text: line, instead: line }).nullable(),
  /** Health, money and similar limits of what this plan can say. */
  care: z.array(line).max(4),
});
export type PlanBody = z.infer<typeof planBodySchema>;

export interface Plan extends PlanBody {
  source: "rules" | "ai";
  createdAt: string;
  /** Exactly what the person told us, in their own answers. */
  startingPoint: { label: string; value: string }[];
  /** In months, only when the person named a time. */
  months: number | null;
}
