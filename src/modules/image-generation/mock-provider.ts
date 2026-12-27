import { sampleImage } from "./samples";
import type { ImageProvider } from "./types";

/** Returns stock photographs. Scene ids match sample ids by convention. */
export const mockImageProvider: ImageProvider = {
  id: "mock",
  generate: async (scenes) => scenes.map((scene) => sampleImage(scene.id)),
};
