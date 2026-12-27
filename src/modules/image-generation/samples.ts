import library from "./sample-library.json";
import type { GeneratedImage } from "./types";

const byId = new Map(library.map((image) => [image.id, image]));

export function sampleImage(id: string): GeneratedImage {
  const found = byId.get(id);
  if (!found) throw new Error(`No sample image called "${id}"`);
  return { ...found, isSample: true };
}
