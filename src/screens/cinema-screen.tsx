"use client";

import Link from "next/link";
import { useMemo } from "react";
import { button } from "@/components/button";
import { JourneyBar } from "@/components/journey-bar";
import { WithResults } from "@/components/with-project";
import { usePhoto } from "@/modules/projects/photo";
import type { DreamProject } from "@/modules/projects/types";
import type { Blueprint } from "@/modules/roadmap/types";
import type { Storyboard } from "@/modules/storyboard/types";
import { buildFilm } from "@/modules/video-rendering/build-film";
import { FilmPlayer } from "@/modules/video-rendering/film-player";

export function CinemaScreen() {
  return (
    <WithResults>
      {(project) => (
        <Cinema
          key={project.id}
          project={project}
          storyboard={project.storyboard}
          blueprint={project.blueprint}
        />
      )}
    </WithResults>
  );
}

function Cinema({
  project,
  storyboard,
  blueprint,
}: {
  project: DreamProject;
  storyboard: Storyboard;
  blueprint: Blueprint;
}) {
  const photo = usePhoto(project.id);
  const film = useMemo(
    () => buildFilm(project.title, storyboard, blueprint),
    [project.title, storyboard, blueprint],
  );

  return (
    <>
      <JourneyBar tone="night" />
      <main className="shell pb-24 pt-20">
        <h1 className="sr-only">Dream Cinema: {project.title}</h1>
        <FilmPlayer film={film} photo={photo} title={project.title} />

        <section className="mx-auto mt-16 max-w-2xl" aria-labelledby="preview">
          <h2 id="preview" className="display text-[clamp(2rem,6vw,2.75rem)]">
            This is a preview
          </h2>
          <p className="mt-3 text-screen-soft">
            It plays in your browser with sample images. The finished film will have pictures made
            for you, a narrator, music and a video file you can keep. None of that is built yet.
          </p>
          <p className="mt-3 text-screen-soft">
            The film shows an imagined outcome, not a prediction.
          </p>
          <Link href="/blueprint" className={button("primary", "mt-8 w-full sm:w-auto")}>
            Go to your first step
          </Link>
        </section>
      </main>
    </>
  );
}
