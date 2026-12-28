import { packFor } from "@/modules/packs";
import type { Ctx } from "@/modules/packs/kit";
import type { StoryBody } from "./types";

/** Shared by every image in every story, so four scenes read as one film. */
export const FILM_LOOK =
  "35mm film still, natural low light, petrol-blue shadows and warm amber highlights, shallow depth of field, calm composition, the same person and the same clothes in every scene, faces turned away or partly hidden, no text, no logos";

export function storyWithRules(c: Ctx): { body: StoryBody; samples: Record<string, string | null> } {
  const pack = packFor(c);
  const plan = pack.story(c);
  // Image models follow English best, so prompts come from the English version.
  const english = pack.story(c.in("en"));
  const direction = `${FILM_LOOK}. Setting: ${english.setting}`.slice(0, 500);
  const scenes = plan.scenes.map((scene, i) => ({
    id: `scene-${i + 1}`,
    title: scene.title,
    description: scene.description,
    caption: scene.caption,
    imagePrompt: `${english.scenes[i].description}. ${direction}`.slice(0, 900),
  }));
  return {
    body: { title: plan.title, narrative: plan.narrative, direction, scenes },
    samples: Object.fromEntries(plan.scenes.map((s, i) => [`scene-${i + 1}`, s.sample])),
  };
}
