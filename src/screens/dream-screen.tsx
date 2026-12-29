"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { button } from "@/components/button";
import { JourneyBar } from "@/components/journey-bar";
import { OtherLanguage } from "@/components/other-language";
import { Picture } from "@/components/picture";
import { SampleTag } from "@/components/sample-tag";
import { WithResults, type Finished } from "@/components/with-project";
import { fill } from "@/i18n/fill";
import { useLocale } from "@/i18n/client";
import { api } from "@/modules/projects/api";
import { usePhoto } from "@/modules/projects/photo";
import { updateProject } from "@/modules/projects/store";
import { progressOf } from "@/modules/roadmap/progress";
import { buildFilm } from "@/modules/video-rendering/build-film";
import { FilmPlayer } from "@/modules/video-rendering/film-player";

export function DreamScreen() {
  return <WithResults>{(project) => <Dream key={project.id} project={project} />}</WithResults>;
}

const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** Dreams saved before we could search for photos get theirs on the next visit. */
function useMissingPictures({ id, story, locale }: Finished): boolean {
  const [looking, setLooking] = useState(false);
  const missing = !story.picturesSearched && story.scenes.some((s) => s.image.kind === "none");
  useEffect(() => {
    if (!missing) return;
    const abort = new AbortController();
    // Waits a beat, so leaving straight away costs nothing.
    const timer = setTimeout(() => {
      setLooking(true);
      api.pictures(story, locale, abort.signal)
        .then(({ images, searched }) => {
          if (abort.signal.aborted || !searched) return;
          const scenes = story.scenes.map((s, i) => (s.image.kind === "none" ? { ...s, image: images[i] } : s));
          updateProject(id, { story: { ...story, scenes, picturesSearched: true } });
        })
        // The dream works without them, and the next visit tries again.
        .catch(() => {})
        .finally(() => setLooking(false));
    }, 300);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [missing, id, story, locale]);
  return looking;
}

function Dream({ project }: { project: Finished }) {
  const { locale, m } = useLocale();
  const { story, plan, done, title } = project;
  const photo = usePhoto(project.id);
  const [running, setRunning] = useState(false);
  const looking = useMissingPictures(project);
  const step = progressOf(plan, done).next?.action.title;
  const moment = story.moment && (locale === "bs" ? `„${story.moment}“` : `“${story.moment}”`);
  const film = useMemo(
    () =>
      buildFilm(story.title, story, {
        moment,
        end: m.possible,
        nextStep: step ? fill(m.dream.firstStep, { step: lower(step) }) : null,
      }),
    [story, moment, step, m],
  );
  const anySample = story.scenes.some((s) => s.image.kind === "sample");
  const anyMissing = story.scenes.some((s) => s.image.kind === "none");

  return (
    <>
      <JourneyBar tone="night" hidden={running} />
      <main>
        <FilmPlayer
          film={film}
          photo={photo}
          onRunning={setRunning}
          poster={
            <>
              <p className="animate-rise text-screen">{title}</p>
              <p className="display mt-2 max-w-4xl animate-rise text-[clamp(2.75rem,min(12vw,13svh),7rem)]" aria-hidden="true">
                {story.title}
              </p>
              <p className="mt-3 text-lg text-sun-bright">{m.possible}</p>
              {anySample && <SampleTag className="mt-4">{m.dream.photosSample}</SampleTag>}
              {looking && <p role="status" className="mt-4 text-screen-soft">{m.dream.photosLooking}</p>}
            </>
          }
          ending={
            <Link href="/my-plan" className={button()}>
              {m.dream.toPlan}
            </Link>
          }
        />

        <section className="shell py-24 sm:py-36">
          <h1 className="sr-only">{story.title}</h1>
          <p className="display max-w-4xl text-[clamp(1.875rem,6vw,3.5rem)] leading-[1.15]!">{story.narrative}</p>
          {moment && (
            <figure className="mt-14 max-w-3xl border-l-2 border-sun pl-5 sm:pl-8">
              <figcaption className="text-screen-soft">{m.dream.moment}</figcaption>
              <blockquote className="display mt-2 text-[clamp(1.75rem,5.5vw,3rem)] text-sun">{moment}</blockquote>
            </figure>
          )}
        </section>

        <section aria-labelledby="moments">
          <div className="shell pb-8">
            <h2 id="moments" className="display text-[clamp(2rem,6vw,3.25rem)]">
              {m.dream.momentsTitle}
            </h2>
            {anySample && <SampleTag className="mt-4">{m.dream.photosSample}</SampleTag>}
            {anyMissing && !looking && <p className="mt-4 max-w-xl text-screen-soft">{m.dream.photosNone}</p>}
          </div>
          {story.scenes.map((scene, i) => (
            <article key={scene.id} className="relative isolate flex min-h-[82svh] flex-col justify-end overflow-hidden">
              <div className="scene-drift absolute inset-0 -z-10">
                <Picture image={scene.image} priority={i === 0} />
              </div>
              <div className="absolute inset-0 -z-10 bg-linear-to-t from-night/95 via-night/45 via-30% to-transparent to-60%" />
              <div className="shell pb-12 sm:pb-16">
                <h3 className="display text-[clamp(2.25rem,8vw,4.5rem)]">{scene.title}</h3>
                <p className="mt-3 max-w-xl text-lg sm:text-xl">{scene.caption}</p>
                {scene.image.kind === "sample" && (
                  <a href={scene.image.creditUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-[0.9375rem] text-screen-soft underline underline-offset-4">
                    {fill(m.dream.photoCredit, { name: scene.image.credit })}
                  </a>
                )}
              </div>
            </article>
          ))}
        </section>

        <section className="shell py-24 sm:py-36" aria-labelledby="onward">
          <h2 id="onward" className="display max-w-2xl text-[clamp(2.25rem,7vw,4rem)]">
            {m.dream.toPlanTitle}
          </h2>
          <p className="mt-4 max-w-lg">{m.dream.toPlanText}</p>
          <Link href="/my-plan" className={button("primary", "mt-8 w-full sm:w-auto")}>
            {m.dream.toPlan}
          </Link>
          {story.source === "rules" && (
            <p data-sample className="mt-10 text-[0.9375rem] text-screen-soft">
              {m.dream.writtenByRules}
            </p>
          )}
        </section>
      </main>
      <OtherLanguage project={project} />
    </>
  );
}
