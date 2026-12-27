import type { Frame, Shot } from "./types";

/** Position within the film, with no state, so a renderer can ask for any frame. */
export interface ShotFrame {
  opacity: number;
  frame: Frame;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

/**
 * How a shot looks at time `t`. Shots stack in order; each one dissolves in
 * over the shot before it, which stays visible underneath until that ends.
 */
export function sampleShot(shot: Shot, next: Shot | undefined, t: number): ShotFrame {
  const local = t - shot.start;
  const lifetime = shot.duration + (next?.dissolveIn ?? 0);
  if (local < 0 || local >= lifetime + 1) return { opacity: 0, frame: shot.motion.from };
  const p = clamp(local / lifetime);
  const { from, to } = shot.motion;
  return {
    opacity: shot.dissolveIn ? ease(clamp(local / shot.dissolveIn)) : 1,
    frame: {
      scale: mix(from.scale, to.scale, p),
      x: mix(from.x, to.x, p),
      y: mix(from.y, to.y, p),
    },
  };
}
