import "server-only";

import { sampleImageProvider } from "@/modules/image-generation/samples";
import { pexelsSearch } from "@/modules/image-generation/pexels";
import type { ImageProvider, PhotoSearch } from "@/modules/image-generation/types";
import { anthropicTextProvider } from "./anthropic";
import { claudeCodeTextProvider } from "./claude-code";
import type { TextProvider } from "./text-provider";

/**
 * The only place that knows which AI provider does what. Runs on the server,
 * so provider keys never reach the browser. Everything is off by default: a
 * paid provider starts only when someone sets its variable on purpose.
 */
const DEFAULT_MODEL = "claude-opus-5-6";

/** Null means the built-in rules write everything, for free. */
export function getTextProvider(): TextProvider | null {
  const id = process.env.TEXT_PROVIDER || "rules";
  if (id === "rules") return null;
  const model = process.env.TEXT_MODEL || DEFAULT_MODEL;
  if (id === "anthropic") return anthropicTextProvider(model);
  if (id === "claude-code") return claudeCodeTextProvider(model);
  throw new Error(`TEXT_PROVIDER="${id}" is not a known provider. Known: rules, claude-code, anthropic`);
}

export function getImageProvider(): ImageProvider {
  const id = process.env.IMAGE_PROVIDER || "samples";
  if (id === "samples" || id === "pexels") return sampleImageProvider;
  throw new Error(`IMAGE_PROVIDER="${id}" is not a known provider. Known: samples, pexels`);
}

/** Looks for stock photos when our own samples don't fit. Null unless switched on. */
export function getPhotoSearch(): PhotoSearch | null {
  if (process.env.IMAGE_PROVIDER !== "pexels") return null;
  if (!process.env.PEXELS_API_KEY) throw new Error("IMAGE_PROVIDER=pexels needs PEXELS_API_KEY");
  return pexelsSearch(process.env.PEXELS_API_KEY);
}
