import "server-only";

import { sampleImageProvider } from "@/modules/image-generation/samples";
import type { ImageProvider } from "@/modules/image-generation/types";
import { anthropicTextProvider } from "./anthropic";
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
  if (id === "anthropic") return anthropicTextProvider(process.env.TEXT_MODEL || DEFAULT_MODEL);
  throw new Error(`TEXT_PROVIDER="${id}" is not a known provider. Known: rules, anthropic`);
}

export function getImageProvider(): ImageProvider {
  const id = process.env.IMAGE_PROVIDER || "samples";
  if (id === "samples") return sampleImageProvider;
  throw new Error(`IMAGE_PROVIDER="${id}" is not a known provider. Known: samples`);
}
