import type { Blueprint } from "@/modules/roadmap/types";
import type { Storyboard } from "@/modules/storyboard/types";
import type { Caption, FilmTimeline, Frame, Shot } from "./types";

const TITLE_MS = 4500;
const SCENE_MS = 6000;
const MOMENT_MS = 5000;
const END_MS = 6500;
const DISSOLVE_MS = 1200;

const still: Frame = { scale: 1, x: 0, y: 0 };
/** Camera moves, one per scene, alternating so no two neighbours match. */
const MOVES: { from: Frame; to: Frame }[] = [
  { from: { scale: 1.04, x: 0, y: 0 }, to: { scale: 1.16, x: 0, y: 1 } },
  { from: { scale: 1.14, x: 3, y: 0 }, to: { scale: 1.14, x: -3, y: 0 } },
  { from: { scale: 1.18, x: 0, y: -1 }, to: { scale: 1.05, x: 0, y: 0 } },
  { from: { scale: 1.12, x: -2, y: 1 }, to: { scale: 1.16, x: 2, y: -1 } },
];

export function buildFilm(
  title: string,
  storyboard: Storyboard,
  blueprint: Blueprint,
): FilmTimeline {
  const shots: Shot[] = [];
  const captions: Caption[] = [];
  let cursor = 0;
  const opening = storyboard.scenes[0]?.image ?? null;

  const add = (shot: Omit<Shot, "start">) => {
    shots.push({ ...shot, start: cursor });
    cursor += shot.duration;
  };

  add({
    id: "title",
    kind: "title",
    duration: TITLE_MS,
    dissolveIn: DISSOLVE_MS,
    // The player and the engine swap this for the person's photo if they gave one.
    image: opening && { src: opening.src, focusX: opening.focusX, alt: opening.alt },
    motion: { from: { scale: 1.02, x: 0, y: 0 }, to: { scale: 1.1, x: 0, y: 0 } },
    heading: title,
  });

  storyboard.scenes.forEach((scene, i) => {
    const isLast = i === storyboard.scenes.length - 1;
    const moment = isLast ? storyboard.userMoment : null;
    const start = cursor;
    add({
      id: scene.id,
      kind: "scene",
      duration: SCENE_MS + (moment ? MOMENT_MS : 0),
      dissolveIn: DISSOLVE_MS,
      image: { src: scene.image.src, focusX: scene.image.focusX, alt: scene.image.alt },
      motion: MOVES[i % MOVES.length],
      heading: scene.title,
    });
    captions.push({ start: start + 900, end: start + SCENE_MS - 300, text: scene.narration });
    if (moment) {
      captions.push({ start: start + SCENE_MS, end: cursor - 300, text: `“${moment}”` });
    }
  });

  add({
    id: "end",
    kind: "end",
    duration: END_MS,
    dissolveIn: DISSOLVE_MS,
    image: null,
    motion: { from: still, to: still },
    heading: "This is one way it could look.",
    text: `Your first step is real: ${blueprint.firstSteps[0].title.replace(/^./, (c) => c.toLowerCase())}.`,
  });

  return { version: 1, durationMs: cursor, shots, captions };
}
