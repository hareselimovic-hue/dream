import { z } from "zod";
import type { SceneImage } from "@/modules/image-generation/types";

export const sceneDraftSchema = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9_-]{0,49}$/),
  title: z.string().trim().min(1).max(80),
  /** What can be seen. Becomes the alt text of a generated image. */
  description: z.string().trim().min(1).max(300),
  /** On screen for about five seconds, so it has to be short. */
  caption: z.string().trim().min(1).max(110),
  /** For an image model. Always in English, whatever the user reads. */
  imagePrompt: z.string().trim().min(1).max(900),
});
export type SceneDraft = z.infer<typeof sceneDraftSchema>;

export const storyBodySchema = z.object({
  title: z.string().trim().min(1).max(80),
  narrative: z.string().trim().min(1).max(600),
  /** One look for all scenes: light, palette, lens, recurring details. */
  direction: z.string().trim().min(1).max(500),
  scenes: z.array(sceneDraftSchema).min(3).max(4),
});
export type StoryBody = z.infer<typeof storyBodySchema>;

export interface Scene extends SceneDraft {
  image: SceneImage;
}

export interface Story extends Omit<StoryBody, "scenes"> {
  source: "rules" | "ai";
  createdAt: string;
  scenes: Scene[];
  /** True once we searched for photos, so scenes without one stay that way. */
  picturesSearched?: boolean;
  /** The moment the user described in their own words, if they gave one. */
  moment: string | null;
}
