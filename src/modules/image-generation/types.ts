import type { SceneDraft } from "@/modules/storyboard/types";

interface ImageBase {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Horizontal centre of interest in percent, for portrait crops. */
  focusX: number;
  /** Tiny inline preview, used for blur-up. */
  blur?: string;
}

export type SceneImage =
  /** Made for this person by an image model. */
  | (ImageBase & { kind: "generated" })
  /** A stock photograph with the right subject. The interface must say so. */
  | (ImageBase & { kind: "sample"; credit: string; creditUrl: string })
  /** Nothing fits, and an unrelated photo would mislead. Shown as light only. */
  | { kind: "none" };

export type SamplePicture = Extract<SceneImage, { kind: "sample" }>;

/** A stock photograph from a search, before anyone decided that it fits. */
export interface FoundPhoto {
  id: string;
  shows: string;
  src: string;
  width: number;
  height: number;
  credit: string;
  creditUrl: string;
}

export type PhotoSearch = (words: string) => Promise<FoundPhoto[]>;

/** What a provider can do, so the interface only offers what really works. */
export interface ImageCapabilities {
  /** Makes new images from prompts. */
  generates: boolean;
  /** Keeps a person recognisable from a reference photo. */
  referencePhoto: boolean;
  /** Shown to the founder before a provider is switched on. Null when free. */
  estimatedCostPerImageUsd: number | null;
}

export interface ImageRequest {
  scenes: SceneDraft[];
  /** The same words go into every prompt, which is what holds a story together. */
  direction: string;
  /** Sample ids suggested per scene id. Only the sample provider reads these. */
  samples: Record<string, string | null>;
  /**
   * A photo the user agreed to share for this purpose. No provider supports it
   * yet, nothing passes one in, and photos never leave the device.
   */
  reference?: { photo: Blob; consentedAt: string };
}

export interface ImageProvider {
  id: string;
  capabilities: ImageCapabilities;
  generate(request: ImageRequest, signal?: AbortSignal): Promise<SceneImage[]>;
}
