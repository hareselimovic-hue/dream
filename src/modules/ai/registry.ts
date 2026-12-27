import "server-only";

import { mockImageProvider } from "@/modules/image-generation/mock-provider";
import type { ImageProvider } from "@/modules/image-generation/types";
import { mockBlueprintProvider } from "@/modules/roadmap/mock-provider";
import type { BlueprintProvider } from "@/modules/roadmap/types";
import { mockStoryboardProvider } from "@/modules/storyboard/mock-provider";
import type { StoryboardProvider } from "@/modules/storyboard/types";

/**
 * The only place that knows which AI provider does what. Runs on the server,
 * so provider keys never reach the browser. To add a provider, implement the
 * interface, list it here and set the environment variable.
 */
const blueprintProviders = [mockBlueprintProvider];
const storyboardProviders = [mockStoryboardProvider];
const imageProviders = [mockImageProvider];

function pick<T extends { id: string }>(envName: string, providers: T[]): T {
  const id = process.env[envName] || "mock";
  const provider = providers.find((p) => p.id === id);
  if (!provider) {
    const known = providers.map((p) => p.id).join(", ");
    throw new Error(`${envName}="${id}" is not a known provider. Known: ${known}`);
  }
  return provider;
}

export const getBlueprintProvider = (): BlueprintProvider =>
  pick("BLUEPRINT_PROVIDER", blueprintProviders);
export const getStoryboardProvider = (): StoryboardProvider =>
  pick("STORYBOARD_PROVIDER", storyboardProviders);
export const getImageProvider = (): ImageProvider =>
  pick("IMAGE_PROVIDER", imageProviders);
