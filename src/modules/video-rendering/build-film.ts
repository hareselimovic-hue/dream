import type { SceneImage } from "@/modules/image-generation/types";
import type { Story } from "@/modules/storyboard/types";
import type { Caption, FilmTimeline, Frame, Shot } from "./types";

/** Three scenes make about 29 seconds, four with a moment make 40. */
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

const toShotImage = (image: SceneImage): Shot["image"] =>
  image.kind === "none" ? null : { src: image.src, focusX: image.focusX, alt: image.alt };

/** The words come in already translated, so the timeline has no language of its own. */
export function buildFilm(
  title: string,
  story: Pick<Story, "scenes" | "moment">,
  words: { moment: string | null; end: string; nextStep: string | null },
): FilmTimeline {
  const shots: Shot[] = [];
  const captions: Caption[] = [];
  let cursor = 0;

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
    image: toShotImage(story.scenes[0].image),
    motion: { from: { scale: 1.02, x: 0, y: 0 }, to: { scale: 1.1, x: 0, y: 0 } },
    heading: title,
  });

  story.scenes.forEach((scene, i) => {
    const moment = i === story.scenes.length - 1 ? words.moment : null;
    const start = cursor;
    add({
      id: scene.id,
      kind: "scene",
      duration: SCENE_MS + (moment ? MOMENT_MS : 0),
      dissolveIn: DISSOLVE_MS,
      image: toShotImage(scene.image),
      motion: MOVES[i % MOVES.length],
      heading: scene.title,
    });
    captions.push({ start: start + 900, end: start + SCENE_MS - 300, text: scene.caption });
    if (moment) captions.push({ start: start + SCENE_MS, end: cursor - 300, text: moment });
  });

  add({
    id: "end",
    kind: "end",
    duration: END_MS,
    dissolveIn: DISSOLVE_MS,
    image: null,
    motion: { from: still, to: still },
    heading: words.end,
    text: words.nextStep ?? undefined,
  });

  return { version: 1, durationMs: cursor, shots, captions };
}
