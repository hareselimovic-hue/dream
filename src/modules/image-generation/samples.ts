import library from "./sample-library.json";
import type { ImageProvider, SamplePicture } from "./types";

const byId = new Map(library.map((image) => [image.id, image]));

export function sampleImage(id: string, alt = ""): SamplePicture {
  const found = byId.get(id);
  if (!found) throw new Error(`No sample image called "${id}"`);
  return {
    kind: "sample", src: found.src, width: found.width, height: found.height,
    focusX: found.focusX, blur: found.blur, credit: found.credit, creditUrl: found.creditUrl, alt,
  };
}

/**
 * Free stock photographs that show the right subject. Returns "none" when we
 * have nothing that fits: an unrelated photo would misrepresent the dream.
 */
export const sampleImageProvider: ImageProvider = {
  id: "samples",
  capabilities: { generates: false, referencePhoto: false, estimatedCostPerImageUsd: null },
  generate: async ({ scenes, samples }) =>
    scenes.map((scene) => {
      const id = samples[scene.id];
      return id && byId.has(id) ? sampleImage(id, scene.description) : { kind: "none" };
    }),
};
