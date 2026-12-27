import { z } from "zod";
import { CATEGORY_IDS } from "@/modules/goal-discovery/categories";
import { GOAL_MAX, GOAL_MIN, needsSupport } from "@/modules/goal-discovery/goal";

export const briefSchema = z.object({
  goal: z
    .string()
    .trim()
    .min(GOAL_MIN)
    .max(GOAL_MAX)
    .refine((goal) => !needsSupport(goal)),
  title: z.string().trim().min(1).max(120),
  category: z.enum(CATEGORY_IDS),
  answers: z.record(
    z.string().max(40),
    z.union([z.string().max(200), z.array(z.string().max(40)).max(10)]),
  ),
});
