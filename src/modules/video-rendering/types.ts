/**
 * The film timeline: a plain JSON description of a finished film. The browser
 * preview plays it today. The Dream Video Engine will render the same file to
 * MP4 later, so preview and export can't drift apart. See docs/VIDEO_ENGINE.md.
 */
export type Aspect = "9:16" | "16:9";

export interface Frame {
  /** 1 fills the frame. Must stay above 1 when x or y is not zero. */
  scale: number;
  /** Offset in percent of the frame. */
  x: number;
  y: number;
}

export interface Shot {
  id: string;
  kind: "title" | "scene" | "end";
  /** Milliseconds from the start of the film. */
  start: number;
  duration: number;
  /** Dissolve from the previous shot, inside this shot's own duration. */
  dissolveIn: number;
  image: { src: string; focusX: number; alt: string } | null;
  motion: { from: Frame; to: Frame };
  heading?: string;
  text?: string;
}

export interface Caption {
  start: number;
  end: number;
  text: string;
}

export interface FilmTimeline {
  version: 1;
  durationMs: number;
  shots: Shot[];
  captions: Caption[];
}
