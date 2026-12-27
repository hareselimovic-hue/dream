import Link from "next/link";
import { button } from "@/components/button";
import { ExampleButton } from "@/components/example-button";
import { Picture } from "@/components/picture";
import { SampleTag } from "@/components/sample-tag";
import { SavedDreams } from "@/components/saved-dreams";
import { Wordmark } from "@/components/wordmark";
import { brand } from "@/config/brand";
import { CATEGORIES } from "@/modules/goal-discovery/categories";
import { sampleImage } from "@/modules/image-generation/samples";
import { EXAMPLE_BRIEF } from "@/modules/projects/example";
import { buildBlueprint } from "@/modules/roadmap/mock-provider";

export default function LandingPage() {
  const plan = buildBlueprint(EXAMPLE_BRIEF, new Date());
  const film = ["business-1", "business-2", "business-3", "business-4"].map(sampleImage);

  return (
    <main>
      <section className="relative isolate flex min-h-svh flex-col">
        <div className="absolute inset-0 -z-10 animate-open">
          <Picture image={film[0]} priority />
        </div>
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-night via-night/65 via-45% to-night/25" />
        <div className="absolute inset-0 -z-10 hidden bg-linear-to-r from-night/70 to-transparent to-55% sm:block" />
        <header className="shell flex items-center justify-between py-2">
          <Wordmark />
          <Link href="/start" className="flex min-h-11 items-center font-semibold hover:text-sun">
            Start
          </Link>
        </header>
        <div className="shell mt-auto pb-10 pt-24 sm:pb-16">
          <h1 className="display text-[clamp(3.5rem,min(15vw,15svh),8.5rem)]">
            {brand.philosophy.split(/(?<=\.)\s/).map((line, i) => (
              <span
                key={line}
                className="block animate-rise"
                style={{ animationDelay: `${0.5 + i * 0.22}s` }}
              >
                {line}
              </span>
            ))}
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg text-screen sm:text-xl">{brand.description}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/start" className={button("primary")}>
              Start with your dream
            </Link>
            <ExampleButton />
          </div>
        </div>
      </section>

      <SavedDreams />

      <section className="shell py-24 sm:py-36" aria-labelledby="see">
        <p className="max-w-3xl text-screen-soft">It starts with one sentence.</p>
        <blockquote className="display mt-3 max-w-4xl text-[clamp(2.25rem,7vw,5rem)]">
          “{EXAMPLE_BRIEF.goal}.”
        </blockquote>
        <div className="mt-14 grid gap-10 lg:grid-cols-[1.7fr_1fr] lg:items-end">
          <div className="relative aspect-4/5 overflow-hidden rounded-screen sm:aspect-[2.39/1] lg:aspect-video">
            <Picture image={film[1]} sizes="(min-width: 1024px) 62vw, max(100vw, 700px)" />
            <SampleTag className="absolute bottom-3 left-3">Sample image</SampleTag>
          </div>
          <div className="max-w-md">
            <h2 id="see" className="display text-[clamp(2rem,5vw,3rem)]">
              Then it comes into focus.
            </h2>
            <p className="mt-4 text-screen-soft">
              A few short questions about your life as it is now: your time, your money, what
              you’re good at, what worries you. With each answer, the picture gets a little
              clearer.
            </p>
          </div>
        </div>
      </section>

      <section className="on-day bg-day py-24 text-ink sm:py-36" aria-labelledby="plan">
        <div className="shell grid gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2 id="plan" className="display text-[clamp(2.5rem,7vw,4.5rem)]">
              The lights come up, and there’s a plan.
            </h2>
            <p className="mt-5 max-w-md text-ink-soft">
              Your Blueprint says what to do, in what order, and what could go wrong. It also
              tells you when your timeline is too tight.
            </p>
          </div>
          <ol className="border-t border-day-line">
            {plan.milestones.map((m) => (
              <li key={m.id} className="border-b border-day-line py-6">
                <h3 className="display text-[1.75rem]">{m.title}</h3>
                <p className="mt-1.5 text-ink-soft">{m.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-24 sm:py-36" aria-labelledby="film">
        <div className="shell">
          <h2 id="film" className="display max-w-3xl text-[clamp(2.5rem,7vw,4.5rem)]">
            Forty seconds you’ll want to watch again.
          </h2>
          <p className="mt-5 max-w-lg text-screen-soft">
            Dream Cinema turns your scenes into a short film. It ends on the first thing you can
            do this week.
          </p>
        </div>
        <div
          className="mt-12 flex snap-x snap-mandatory gap-2 overflow-x-auto px-[clamp(1.25rem,5vw,3.5rem)] pb-4 [scroll-padding-inline:clamp(1.25rem,5vw,3.5rem)]"
          tabIndex={0}
          role="region"
          aria-label="Frames from a sample film"
        >
          {film.map((image) => (
            <div
              key={image.src}
              className="relative aspect-[2.39/1] w-[82vw] max-w-3xl shrink-0 snap-start overflow-hidden rounded-screen"
            >
              <Picture image={image} sizes="(min-width: 1024px) 768px, 82vw" />
              <SampleTag className="absolute bottom-3 left-3">Sample image</SampleTag>
            </div>
          ))}
        </div>
      </section>

      <section className="shell pb-24 sm:pb-36" aria-labelledby="bring">
        <h2 id="bring" className="display text-[clamp(2.5rem,7vw,4.5rem)]">
          What would you bring?
        </h2>
        <ul className="mt-10 border-t border-night-line">
          {CATEGORIES.map((c) => (
            <li key={c.id} className="border-b border-night-line">
              <Link
                href={`/start?category=${c.id}`}
                className="group flex items-center gap-5 py-4 sm:gap-8"
              >
                <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-screen sm:h-24 sm:w-56">
                  <Picture
                    image={sampleImage(c.imageId)}
                    sizes="224px"
                    decorative
                    className="transition-transform duration-700 ease-reveal group-hover:scale-105"
                  />
                </span>
                <span>
                  <span className="display block text-[clamp(1.5rem,4vw,2.25rem)] group-hover:text-sun">
                    {c.label}
                  </span>
                  <span className="mt-1 block text-[0.9375rem] leading-snug text-screen-soft">
                    {c.example}
                  </span>
                </span>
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
            A picture, not a promise.
          </h2>
          <p className="mt-6 max-w-xl text-lg">
            Dream can’t tell you what will happen. It shows one way things could look, and what it
            would take. The rest is work, luck and other people, and we’ll always say so.
          </p>
          <Link href="/start" className={button("primary", "mt-9")}>
            Start with your dream
          </Link>
        </div>
      </section>

      <footer className="shell flex flex-col gap-2 py-10 text-[0.9375rem] text-screen-soft sm:flex-row sm:justify-between">
        <p>{brand.name} is a working title.</p>
        <p>Prototype. Images and plans are samples, not AI output.</p>
      </footer>
    </main>
  );
}
