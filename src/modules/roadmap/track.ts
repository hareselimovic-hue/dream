import type { DreamBrief } from "./types";

/** A finer split than the category, used to pick templates and sample images. */
export type Track =
  | "business"
  | "role"
  | "lifestyle"
  | "travel"
  | "skill"
  | "project"
  | "other";

export function trackFor({
  category,
  answers,
}: Pick<DreamBrief, "category" | "answers">): Track {
  switch (category) {
    case "career":
      return answers.career_path === "new_role" || answers.career_path === "grow"
        ? "role"
        : "business";
    case "skills":
      return "skill";
    default:
      return category;
  }
}
