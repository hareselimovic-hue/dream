import type { CategoryId } from "@/modules/goal-discovery/categories";
import type { Answers } from "@/modules/questionnaire/types";

/** Everything a generator may know about a dream. Never contains the photo. */
export interface DreamBrief {
  goal: string;
  title: string;
  category: CategoryId;
  answers: Answers;
}

export interface Milestone {
  id: string;
  title: string;
  detail: string;
  /** An observable test for "is this finished?" */
  doneWhen: string;
  /** ISO date, first day of the target month. */
  targetDate: string;
}

export interface FirstStep {
  id: string;
  title: string;
  detail: string;
  effort: string;
}

export interface Blueprint {
  /** Which generator wrote this. The interface labels anything from "mock". */
  source: "mock" | "ai";
  createdAt: string;
  goal: { why: string; finishLine: string; targetDate: string; hasDeadline: boolean };
  today: string[];
  firstSteps: [FirstStep, FirstStep, FirstStep];
  milestones: Milestone[];
  resources: { name: string; detail: string }[];
  assumptions: { pace: string; tight: string | null; notes: string[] };
  obstacles: { risk: string; response: string }[];
  alternatives: { title: string; detail: string }[];
}

export interface BlueprintProvider {
  id: string;
  generate(brief: DreamBrief): Promise<Blueprint>;
}
