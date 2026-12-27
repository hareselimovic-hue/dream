"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { sampleShot } from "./sample";
import type { Aspect, FilmTimeline } from "./types";

function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

const clock = (ms: number) => {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

/** Plays a FilmTimeline. Everything on screen is a function of `time`. */
export function FilmPlayer({
  film,
  photo,
  title,
}: {
  film: FilmTimeline;
  photo: string | null;
  title: string;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [chosenAspect, setAspect] = useState<Aspect | null>(null);
  const wide = useMedia("(min-width: 700px)");
  const calm = useMedia("(prefers-reduced-motion: reduce)");
  const aspect = chosenAspect ?? (wide ? "16:9" : "9:16");
  const ended = time >= film.durationMs;
  const started = time > 0;

  useEffect(() => {
    if (!playing) return;
    let last: number | null = null;
    let handle = requestAnimationFrame(function tick(now) {
      // After a hidden tab or a long stall, carry on rather than jump ahead.
      const delta = last === null ? 0 : Math.min(now - last, 100);
      last = now;
      setTime((t) => Math.min(film.durationMs, t + delta));
      handle = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(handle);
  }, [playing, film.durationMs]);

  const running = playing && !ended;

  function toggle() {
    if (ended) setTime(0);
    setPlaying(!running);
  }

  function seek(to: number) {
    setTime(to);
  }

  const caption = film.captions.find((c) => time >= c.start && time < c.end);
  const label = running ? "Pause" : ended ? "Play again" : "Play";

  return (
    <div>
      <div
        ref={frame}
        data-testid="film"
        data-playing={running}
        className={`@container-size relative mx-auto max-w-full overflow-hidden rounded-screen bg-black [&:fullscreen]:h-screen [&:fullscreen]:w-screen ${
          aspect === "16:9" ? "aspect-video w-[min(100%,124svh)]" : "aspect-9/16 h-[min(70svh,44rem)]"
        }`}
      >
        {film.shots.map((shot, i) => {
          const { opacity, frame: move } = sampleShot(shot, film.shots[i + 1], time);
          const opening = !started && i === 0;
          const m = calm ? shot.motion.from : move;
          return (
            <div
              key={shot.id}
              aria-hidden="true"
              className="absolute inset-0 bg-night"
              style={{
                opacity: opening ? 1 : opacity,
                visibility: opacity > 0 || opening ? "visible" : "hidden",
              }}
            >
              <div
                className="absolute inset-0 will-change-transform"
                style={{ transform: `translate(${m.x}%, ${m.y}%) scale(${m.scale})` }}
              >
                {shot.image && !(shot.kind === "title" && photo) && (
                  <Image
                    src={shot.image.src}
                    alt=""
                    fill
                    loading="eager"
                    sizes={aspect === "16:9" ? "max(100vw, 150vh)" : "110vh"}
                    className={`object-cover ${shot.kind === "title" ? "opacity-45" : ""}`}
                    style={{ objectPosition: `${shot.image.focusX}% 50%` }}
                  />
                )}
                {shot.kind === "title" && photo && (
                  // The person's own photo. A local data URL, never sent anywhere.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt="" data-testid="film-photo" className="h-full w-full object-cover opacity-55" />
                )}
              </div>
              {shot.kind === "scene" ? (
                <div className="absolute inset-0 bg-linear-to-t from-black/75 to-transparent to-45%" />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-[3cqmin] px-[9cqw] text-center">
                  <p className="display text-[max(1.75rem,9cqmin)]">{shot.heading}</p>
                  {shot.text && <p className="max-w-[34ch] text-[max(1rem,3.8cqmin)] text-sun">{shot.text}</p>}
                </div>
              )}
            </div>
          );
        })}

        {caption && (
          <p className="absolute inset-x-0 bottom-[7cqh] mx-auto max-w-[36ch] text-balance px-6 text-center text-[max(1.125rem,4cqmin)] leading-snug [text-shadow:0_1px_12px_rgb(0_0_0/0.8)]">
            {caption.text}
          </p>
        )}

        {/* Tapping the picture works too; the button below is the accessible one. */}
        <div className="absolute inset-0 cursor-pointer" onClick={toggle}>
          {!running && !ended && (
            <span className="absolute inset-x-0 bottom-[9%] mx-auto flex size-18 items-center justify-center rounded-full bg-sun text-night">
              <svg viewBox="0 0 24 24" className="ml-1 size-8" fill="currentColor" aria-hidden="true">
                <path d="M6 3.5v17l14-8.5z" />
              </svg>
            </span>
          )}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {running ? caption?.text : ""}
      </p>

      <div className="mx-auto mt-5 max-w-2xl">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={toggle}
            className="min-h-11 w-24 shrink-0 text-left font-semibold text-sun"
          >
            {label}
          </button>
          <input
            type="range"
            min={0}
            max={film.durationMs}
            step={100}
            value={time}
            onChange={(event) => seek(Number(event.target.value))}
            aria-label={`Position in the film ${title}`}
            aria-valuetext={`${clock(time)} of ${clock(film.durationMs)}`}
            className="h-11 min-w-0 flex-1 cursor-pointer accent-sun"
          />
          <span className="shrink-0 text-[0.9375rem] tabular-nums text-screen-soft">
            {clock(time)} / {clock(film.durationMs)}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6">
          <fieldset className="flex items-center gap-4">
            <legend className="sr-only">Film shape</legend>
            {(["9:16", "16:9"] as const).map((option) => (
              <label key={option} className="flex min-h-11 cursor-pointer items-center gap-2 text-[0.9375rem]">
                <input
                  type="radio"
                  name="aspect"
                  checked={aspect === option}
                  onChange={() => setAspect(option)}
                  className="size-4 accent-sun"
                />
                {option === "9:16" ? "Tall" : "Wide"}
              </label>
            ))}
          </fieldset>
          <FullscreenButton target={frame} />
        </div>

        <h2 className="display mt-10 text-[1.75rem]">Scenes</h2>
        <ol className="mt-3 border-t border-night-line">
          {film.shots
            .filter((shot) => shot.kind === "scene")
            .map((shot) => {
              const current = time >= shot.start && time < shot.start + shot.duration;
              return (
                <li key={shot.id} className="border-b border-night-line">
                  <button
                    type="button"
                    // Land just after the dissolve, on a clean frame.
                    onClick={() => seek(shot.start + shot.dissolveIn)}
                    aria-current={current ? "true" : undefined}
                    className="flex w-full gap-5 py-3.5 text-left hover:text-sun-bright"
                  >
                    <span className="w-10 shrink-0 tabular-nums text-screen-soft">{clock(shot.start)}</span>
                    <span>
                      <span className={`block font-semibold ${current ? "text-sun" : ""}`}>{shot.heading}</span>
                      <span className="block text-screen-soft">
                        {film.captions.find((c) => c.start >= shot.start)?.text}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
        </ol>
      </div>
    </div>
  );
}

function FullscreenButton({ target }: { target: React.RefObject<HTMLDivElement | null> }) {
  // iPhones only allow fullscreen on <video>, so the button hides there.
  const supported = useSyncExternalStore(
    () => () => {},
    () => document.fullscreenEnabled === true,
    () => false,
  );
  if (!supported) return null;
  return (
    <button
      type="button"
      onClick={() => void target.current?.requestFullscreen()}
      className="min-h-11 text-[0.9375rem] underline underline-offset-4"
    >
      Full screen
    </button>
  );
}
