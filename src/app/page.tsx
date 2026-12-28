import Link from "next/link";
import { button } from "@/components/button";
import { ExampleButton } from "@/components/example-button";
import { Picture } from "@/components/picture";
import { SampleTag } from "@/components/sample-tag";
import { SavedDreams } from "@/components/saved-dreams";
import { TopBar } from "@/components/top-bar";
import { brand } from "@/config/brand";
import { fill } from "@/i18n/fill";
import { getLocale, getMessages } from "@/i18n/server";
import { rebuild } from "@/modules/ai/engine";
import { sampleImage } from "@/modules/image-generation/samples";
import { EXAMPLE } from "@/modules/projects/example";

/** One picture per example goal, in the order of the dictionaries. */
const EXAMPLE_PICTURES = ["fit-3", "sav-2", "lan-2", "caf-1", "fam-2", "jap-3"];

export default async function LandingPage() {
  const m = await getMessages();
  const { landing } = m;
  // The page shows the real output of the example, not a mock-up of it.
  const example = await rebuild(EXAMPLE[await getLocale()]);
  if (example.status !== "ok" || !example.story || !example.plan) throw new Error("incomplete example");
  const film = example.story.scenes.map((s) => s.image);

  return (
    <main>
      <section className="relative isolate flex min-h-svh flex-col">
        <div className="absolute inset-0 -z-10 animate-open">
          <Picture image={film[0]} priority />
        </div>
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/65 via-45% to-night/25" />
        <div className="absolute inset-0 -z-10 hidden bg-linear-to-r from-night/70 to-transparent to-55% sm:block" />
        <header className="shell">
          <TopBar>
            <Link href="/start" className="flex min-h-11 items-center px-3 font-semibold hover:text-sun">
              {m.startShort}
            </Link>
          </TopBar>
        </header>
        <div className="shell mt-auto pb-10 pt-24 sm:pb-16">
          <h1 className="display text-[clamp(2.875rem,min(12.5vw,13svh),7.5rem)]">
            {m.promise.map((line, i) => (
              <span key={line} className="block animate-rise" style={{ animationDelay: `${0.5 + i * 0.22}s` }}>
                {line}{" "}
              </span>
            ))}
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg text-screen sm:text-xl">{m.description}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/start" className={button("primary")}>
              {m.start}
            </Link>
            <ExampleButton />
          </div>
        </div>
      </section>

      <SavedDreams />

      <section className="shell py-24 sm:py-36" aria-labelledby="see">
        <p className="max-w-3xl text-screen-soft">{landing.sentence}</p>
        <blockquote className="display mt-3 max-w-4xl text-[clamp(2.25rem,7vw,5rem)]">{landing.exampleGoal}</blockquote>
        <div className="mt-14 grid gap-10 lg:grid-cols-[1.7fr_1fr] lg:items-end">
          <div className="relative aspect-4/5 overflow-hidden rounded-screen sm:aspect-[2.39/1] lg:aspect-video">
            <Picture image={film[1]} sizes="(min-width: 1024px) 62vw, max(100vw, 700px)" />
            <SampleTag className="absolute bottom-3 left-3">{landing.sample}</SampleTag>
          </div>
          <div className="max-w-md">
            <h2 id="see" className="display text-[clamp(2rem,5vw,3rem)]">
              {landing.focusTitle}
            </h2>
            <p className="mt-4 text-screen-soft">{landing.focusText}</p>
          </div>
        </div>
      </section>

      <section className="pb-24 sm:pb-36" aria-labelledby="film">
        <div className="shell">
          <h2 id="film" className="display max-w-3xl text-[clamp(2.5rem,7vw,4.5rem)]">
            {landing.filmTitle}
          </h2>
          <p className="mt-5 max-w-lg text-screen-soft">{landing.filmText}</p>
        </div>
        <div
          className="mt-12 flex snap-x snap-mandatory gap-2 overflow-x-auto px-[clamp(1.25rem,5vw,3.5rem)] pb-4 [scroll-padding-inline:clamp(1.25rem,5vw,3.5rem)]"
          tabIndex={0}
          role="region"
          aria-label={landing.filmLabel}
        >
          {example.story.scenes.map(({ id, image, caption }) => (
            <figure key={id} className="w-[82vw] max-w-3xl shrink-0 snap-start">
              <div className="relative aspect-[2.39/1] overflow-hidden rounded-screen">
                <Picture image={image} sizes="(min-width: 1024px) 768px, 82vw" />
                <SampleTag className="absolute bottom-3 left-3">{landing.sample}</SampleTag>
              </div>
              <figcaption className="mt-3 max-w-md text-screen-soft">{caption}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="on-day bg-day py-24 text-ink sm:py-36" aria-labelledby="plan">
        <div className="shell grid gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2 id="plan" className="display text-[clamp(2.5rem,7vw,4.5rem)]">
              {landing.planTitle}
            </h2>
            <p className="mt-5 max-w-md text-ink-soft">{landing.planText}</p>
          </div>
          <ol className="border-t border-day-line">
            {example.plan.milestones.map((milestone) => (
              <li key={milestone.id} className="border-b border-day-line py-6">
                <h3 className="display text-[1.75rem]">{milestone.title}</h3>
                <p className="mt-1.5 text-ink-soft">{milestone.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="shell py-24 sm:py-36" aria-labelledby="bring">
        <h2 id="bring" className="display text-[clamp(2.5rem,7vw,4.5rem)]">
          {landing.bringTitle}
        </h2>
        <p className="mt-3 text-screen-soft">{landing.bringText}</p>
        <ul className="mt-10 border-t border-night-line">
          {m.examples.map((goal, i) => (
            <li key={goal} className="border-b border-night-line">
              <Link href={`/start?example=${i}`} className="group flex items-center gap-5 py-4 sm:gap-8">
                <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-screen sm:h-24 sm:w-56">
                  <Picture
                    image={sampleImage(EXAMPLE_PICTURES[i])}
                    sizes="224px"
                    decorative
                    className="transition-transform duration-700 ease-reveal group-hover:scale-105"
                  />
                </span>
                <span className="display text-[clamp(1.375rem,4vw,2.25rem)] group-hover:text-sun">{goal}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="relative isolate overflow-hidden" aria-labelledby="honest">
        <div className="absolute inset-0 -z-10">
          <Picture image={sampleImage("other-3")} decorative />
          <div className="absolute inset-0 bg-night/70" />
        </div>
        <div className="shell py-28 sm:py-44">
          <h2 id="honest" className="display max-w-3xl text-[clamp(2.75rem,9vw,6rem)]">
            {landing.honestTitle}
          </h2>
          <p className="mt-6 max-w-xl text-lg">{landing.honestText}</p>
          <Link href="/start" className={button("primary", "mt-9")}>
            {m.start}
          </Link>
        </div>
      </section>

      <footer className="shell flex flex-col gap-2 py-10 text-[0.9375rem] text-screen-soft sm:flex-row sm:justify-between">
        <p>{fill(landing.footerName, { name: brand.name })}</p>
        <p>{landing.footerNote}</p>
      </footer>
    </main>
  );
}
