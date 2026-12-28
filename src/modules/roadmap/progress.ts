import type { DreamProject } from "@/modules/projects/types";
import type { Action, Milestone, Plan } from "./types";

export const isReached = (m: Milestone, done: string[]) => m.actions.every((a) => done.includes(a.id));

export interface Progress {
  /** Index of the milestone someone is working on, or null when all are reached. */
  current: number | null;
  next: { action: Action; milestone: Milestone } | null;
  reached: number;
}

export function progressOf(plan: Plan, done: string[]): Progress {
  const current = plan.milestones.findIndex((m) => !isReached(m, done));
  const milestone = plan.milestones[current];
  return {
    current: current === -1 ? null : current,
    next: milestone ? { milestone, action: milestone.actions.find((a) => !done.includes(a.id))! } : null,
    reached: plan.milestones.filter((m) => isReached(m, done)).length,
  };
}

/** Puts a revised plan in place without losing anything already done. */
export function withPlan(project: DreamProject, plan: Plan): Pick<DreamProject, "plan" | "past"> {
  const ids = new Set(plan.milestones.flatMap((m) => m.actions.map((a) => a.id)));
  const before = project.plan?.milestones.flatMap((m) => m.actions) ?? [];
  const known = new Set(project.past.map((p) => p.id));
  const dropped = before.filter((a) => project.done.includes(a.id) && !ids.has(a.id) && !known.has(a.id));
  return {
    plan,
    past: [
      ...project.past.filter((p) => !ids.has(p.id)),
      ...dropped.map(({ id, title }) => ({ id, title })),
    ],
  };
}
