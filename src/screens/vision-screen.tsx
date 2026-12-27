"use client";

import Link from "next/link";
import { button } from "@/components/button";
import { JourneyBar } from "@/components/journey-bar";
import { Picture } from "@/components/picture";
import { SampleTag } from "@/components/sample-tag";
import { WithResults } from "@/components/with-project";

export function VisionScreen() {
  return (
    <WithResults>
      {({ title, storyboard: { scenes, userMoment, source } }) => (
        <>
          <JourneyBar tone="night" />
          <main className="h-svh snap-y snap-mandatory overflow-y-auto" tabIndex={-1}>
            <section className="flex min-h-svh snap-start flex-col justify-center gap-8 py-20">
              <h1 className="display shell animate-rise text-[clamp(2.75rem,11vw,7rem)]">
                {title}
              </h1>
              <div className="relative aspect-[2.39/1] w-full animate-open overflow-hidden lg:aspect-auto lg:h-[34svh]">
                <Picture image={scenes[0].image} priority decorative />
              </div>
              <div className="shell">
                <p className="text-screen-soft">
                  Four moments from one possible version of this. Scroll to see them.
                </p>
              </div>
            </section>

            {scenes.map((scene, i) => (
              <section
                key={scene.id}
                className="relative isolate flex min-h-svh snap-start flex-col justify-end overflow-hidden"
              >
                <div className="scene-drift absolute inset-0 -z-10">
                  <Picture image={scene.image} priority={i === 0} />
                </div>
                <div className="absolute inset-0 -z-10 bg-linear-to-t from-night/95 via-night/45 via-30% to-transparent to-60%" />
                <div className="shell pb-12 sm:pb-16">
                  <h2 className="display text-[clamp(2.25rem,8vw,4.5rem)]">{scene.title}</h2>
                  <p className="mt-3 max-w-xl text-lg sm:text-xl">{scene.narration}</p>
                  {source === "mock" && (
                    <SampleTag className="mt-5">Sample image, not generated for you</SampleTag>
                  )}
                </div>
              </section>
            ))}

            <section className="flex min-h-svh snap-start flex-col justify-center py-20">
              <div className="shell">
                {userMoment && (
                  <figure className="mb-14 max-w-3xl">
                    <figcaption className="text-screen-soft">And the moment you described:</figcaption>
                    <blockquote className="display mt-3 text-[clamp(2rem,7vw,3.75rem)] text-sun">
                      “{userMoment}”
                    </blockquote>
                  </figure>
                )}
                <h2 className="display max-w-2xl text-[clamp(2rem,6vw,3.25rem)]">
                  That’s the picture. Here’s what it takes.
                </h2>
                <p className="mt-4 max-w-lg text-screen-soft">
                  This is imagined, not predicted. Nobody can promise it. Your Blueprint covers the
                  part you can work on.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link href="/blueprint" className={button()}>
                    Open your Blueprint
                  </Link>
                  <Link href="/cinema" className={button("quiet")}>
                    Watch it as a film
                  </Link>
                </div>
              </div>
            </section>
          </main>
        </>
      )}
    </WithResults>
  );
}
