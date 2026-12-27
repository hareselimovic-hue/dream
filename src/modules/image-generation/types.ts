import type { SceneDraft } from "@/modules/storyboard/types";

export interface GeneratedImage {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Horizontal centre of interest in percent, for portrait crops. */
  focusX: number;
  /** Tiny inline preview, used for blur-up. */
  blur: string;
  /** True for stock samples. The interface must label these. */
  isSample: boolean;
  credit?: string;
  creditUrl?: string;
}

export interface ImageProvider {
  id: string;
  /**
   * `photoRef` points at a photo the user has agreed to share. Nothing passes
   * one in Phase 1: photos never leave the device.
   */
  generate(scenes: SceneDraft[], options?: { photoRef?: string }): Promise<GeneratedImage[]>;
}
