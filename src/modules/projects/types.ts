import type { Blueprint, DreamBrief } from "@/modules/roadmap/types";
import type { Storyboard } from "@/modules/storyboard/types";

export interface DreamProject extends DreamBrief {
  id: string;
  createdAt: string;
  updatedAt: string;
  isExample: boolean;
  storyboard?: Storyboard;
  blueprint?: Blueprint;
  /** Ids of first steps the user has ticked off. */
  doneSteps: string[];
}
