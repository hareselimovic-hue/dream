"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Atmosphere } from "@/components/atmosphere";
import { fill } from "@/i18n/fill";
import { useLocale } from "@/i18n/client";
import { sampleShot } from "./sample";
import type { FilmTimeline } from "./types";

function useCalm(): boolean {
  const query = "(prefers-reduced-motion: reduce)";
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

/**
 * Plays a FilmTimeline across the whole screen: tall on a phone, wide on a
 * laptop. Everything in the picture is a function of `time`.
 */
export function FilmPlayer({
  film,
  photo,
  poster,
  ending,
  onRunning,
}: {
  film: FilmTimeline;
  photo: string | null;
  /** Shown over the first picture until someone presses play. */
  poster: ReactNode;
  /** Shown on the last frame. */
  ending: ReactNode;
  onRunning: (running: boolean) => void;
}) {
  const { m } = useLocale();
  const frame = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const calm = useCalm();
  const ended = time >= film.durationMs;
  const started = playing || time > 0;
  const running = playing && !ended;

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

  useEffect(() => onRunning(running), [running, onRunning]);

  function toggle() {
    if (ended) setTime(0);
    setPlaying(!running);
  }

  const caption = film.captions.find((c) => time >= c.start && time < c.end);
  const label = running ? m.dream.pause : ended ? m.dream.again : started ? m.dream.play : m.dream.watch;

  return (
    <div
      ref={frame}
      data-testid="film"
      data-playing={running}
      className="group @container-size relative isolate h-svh min-h-[30rem] w-full overflow-hidden bg-black"
    >
      {film.shots.map((shot, i) => {
        const { opacity, frame: move } = sampleShot(shot, film.shots[i + 1], time);
        const opening = !started && i === 0;
        const at = calm ? shot.motion.from : move;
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
              style={{ transform: `translate(${at.x}%, ${at.y}%) scale(${at.scale})` }}
            >
              {shot.kind === "title" && photo && started ? (
                // The person's own photo. A local data URL, never sent anywhere.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt="" data-testid="film-photo" className="h-full w-full object-cover opacity-55" />
              ) : shot.image ? (
                <Image
                  src={shot.image.src}
                  alt=""
                  fill
                  loading="eager"
                  sizes="max(110vw, 165vh)"
                  className={`object-cover transition-opacity duration-1000 ${shot.kind === "title" && started ? "opacity-40" : ""}`}
                  style={{ objectPosition: `${shot.image.focusX}% 50%` }}
                />
              ) : (
                shot.kind !== "end" && <Atmosphere />
              )}
            </div>
            {shot.kind === "scene" ? (
              <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/40 via-25% to-transparent to-55%" />
            ) : (
              started && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-[9cqw] pb-[8cqh] text-center">
                  <p className="display text-[max(2.25rem,8.5cqmin)]">{shot.heading}</p>
                  {shot.text && <p className="max-w-[34ch] text-[max(1.125rem,3.2cqmin)] text-sun">{shot.text}</p>}
                </div>
              )
            )}
          </div>
        );
      })}

      {caption && (
        <p
          key={caption.start}
          className="absolute inset-x-0 bottom-[15cqh] mx-auto max-w-[30ch] animate-rise text-balance px-6 text-center text-[max(1.375rem,4.2cqmin)] leading-snug [text-shadow:0_1px_14px_rgb(0_0_0/0.85)]"
        >
          {caption.text}
        </p>
      )}
      <p className="sr-only" aria-live="polite">
        {running ? caption?.text : ""}
      </p>

      {/* Tapping the picture works too; the button below is the accessible one. */}
      <div className="absolute inset-0 cursor-pointer" onClick={toggle} />

      {!started && (
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-night via-night/70 via-45% to-transparent to-85%" />
      )}
      <div className="pointer-events-none absolute inset-x-0 bottom-0">
        {!started && (
          <div className="shell pb-6">{poster}</div>
        )}
        {ended && <div className="shell pointer-events-auto flex justify-center pb-[7cqh]">{ending}</div>}
        <div className="shell pointer-events-auto flex items-center gap-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] transition-opacity duration-500 group-data-[playing=true]:opacity-0 group-hover:opacity-100! has-focus-visible:opacity-100!">
          <button
            type="button"
            onClick={toggle}
            className={
              started
                ? "min-h-11 shrink-0 text-left font-semibold text-sun"
                : "inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-screen bg-sun px-7 text-[1.0625rem] font-semibold text-night hover:bg-sun-bright sm:w-auto"
            }
          >
            {!started && (
              <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
                <path d="M6 3.5v17l14-8.5z" />
              </svg>
            )}
            {label}
          </button>
          <div className={started ? "contents" : "sr-only"}>
            <input
              type="range"
              min={0}
              max={film.durationMs}
              step={100}
              value={time}
              onChange={(event) => setTime(Number(event.target.value))}
              aria-label={m.dream.position}
              aria-valuetext={fill(m.dream.positionValue, { now: clock(time), total: clock(film.durationMs) })}
              className="h-11 min-w-0 flex-1 cursor-pointer accent-sun"
            />
            <span className="shrink-0 text-[0.9375rem] tabular-nums text-screen-soft">
              {clock(time)} / {clock(film.durationMs)}
            </span>
            <FullscreenButton target={frame} label={m.dream.fullscreen} />
          </div>
        </div>
      </div>
    </div>
  );
}

function FullscreenButton({ target, label }: { target: React.RefObject<HTMLDivElement | null>; label: string }) {
  // Phones already show the film edge to edge, and iPhones can't do more.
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
      className="hidden min-h-11 shrink-0 text-[0.9375rem] underline underline-offset-4 lg:block"
    >
      {label}
    </button>
  );
}
