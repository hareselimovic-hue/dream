import type { GeneratedImage } from "@/modules/image-generation/types";
import type { DreamBrief } from "@/modules/roadmap/types";

/** One moment of the imagined outcome, before it has a picture. */
export interface SceneDraft {
  id: string;
  title: string;
  narration: string;
  /** What an image model would be asked for. Unused by the mock. */
  imagePrompt: string;
}

export interface Scene extends SceneDraft {
  image: GeneratedImage;
}

export interface Storyboard {
  source: "mock" | "ai";
  createdAt: string;
  scenes: Scene[];
  /** The moment the user described in their own words, if they gave one. */
  userMoment: string | null;
}

export interface StoryboardProvider {
  id: string;
  generate(brief: DreamBrief): Promise<SceneDraft[]>;
}
