import type { CategoryId } from "@/modules/goal-discovery/categories";

/** What a question teaches us. Mirrors the DISCOVER section of docs/PRODUCT.md. */
export type Dimension =
  | "situation"
  | "motivation"
  | "timeline"
  | "resources"
  | "skills"
  | "constraints"
  | "vision";

export type AnswerValue = string | string[];
export type Answers = Record<string, AnswerValue>;

export interface Option {
  value: string;
  label: string;
}

interface QuestionBase {
  id: string;
  dimension: Dimension;
  prompt: string;
  hint?: string;
  /** Asked only when this returns true. This is what makes the set adaptive. */
  when?: (ctx: QuestionContext) => boolean;
}

export interface SingleQuestion extends QuestionBase {
  kind: "single";
  options: Option[];
}

export interface MultiQuestion extends QuestionBase {
  kind: "multi";
  options: Option[];
  max: number;
}

export interface TextQuestion extends QuestionBase {
  kind: "text";
  placeholder: string;
  maxLength: number;
}

export type Question = SingleQuestion | MultiQuestion | TextQuestion;

export interface QuestionContext {
  category: CategoryId;
  answers: Answers;
}
