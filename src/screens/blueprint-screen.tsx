"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { button } from "@/components/button";
import { JourneyBar } from "@/components/journey-bar";
import { WithResults } from "@/components/with-project";
import { updateProject } from "@/modules/projects/store";
import type { DreamProject } from "@/modules/projects/types";
import type { Blueprint, Milestone } from "@/modules/roadmap/types";

const monthYear = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const when = (iso: string) => monthYear.format(new Date(iso));

export function BlueprintScreen() {
  return (
    <WithResults>
      {(project) => (
        <div className="on-day min-h-svh animate-lights-up bg-day text-ink">
          <JourneyBar tone="day" />
          <BlueprintBody project={project} blueprint={project.blueprint} />
        </div>
      )}
    </WithResults>
  );
}

function BlueprintBody({ project, blueprint }: { project: DreamProject; blueprint: Blueprint }) {
  const { goal, assumptions } = blueprint;
  return (
    <main className="shell pb-24">
      <header className="max-w-4xl pb-12 pt-14 sm:pb-16 sm:pt-24">
        {blueprint.source === "mock" && (
          <p data-sample className="mb-6 inline-block rounded-screen bg-ink px-2.5 py-1 text-[0.8125rem] leading-snug text-screen">
            Sample plan, built from your answers and a template
          </p>
        )}
        <h1 className="display text-[clamp(2.75rem,10vw,6rem)]">{project.title}</h1>
        <p className="mt-6 max-w-2xl text-lg sm:text-xl">
          {goal.why}{" "}
          {goal.hasDeadline
            ? `You’re aiming for ${when(goal.targetDate)}.`
            : `You haven’t set a date, so this plan runs to ${when(goal.targetDate)}.`}
        </p>
        <dl className="mt-10 grid gap-6 border-t border-day-line pt-6 sm:grid-cols-2 sm:gap-10">
          <div>
            <dt className="font-semibold">Your goal, in your words</dt>
            <dd className="mt-1 text-ink-soft">“{project.goal}”</dd>
          </div>
          <div>
            <dt className="font-semibold">How you’ll know you’re there</dt>
            <dd className="mt-1 text-ink-soft">{goal.finishLine}</dd>
          </div>
        </dl>
      </header>

      <FirstSteps project={project} blueprint={blueprint} />

      <Section title="Where you are today">
        <ul className="space-y-2 text-lg">
          {blueprint.today.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Section>

      <Section title="Is the timing realistic?">
        <p className="text-lg">{assumptions.pace}</p>
        {assumptions.tight && (
          <p className="mt-4 border-t-2 border-ember pt-3 font-semibold">{assumptions.tight}</p>
        )}
        {assumptions.notes.map((note) => (
          <p key={note} className="mt-4 text-ink-soft">
            {note}
          </p>
        ))}
      </Section>

      <Section title="The way there">
        <Timeline milestones={blueprint.milestones} />
      </Section>

      <Section title="What you’ll need">
        <Pairs items={blueprint.resources.map((r) => [r.name, r.detail])} />
      </Section>

      <Section title="What could get in the way">
        <Pairs items={blueprint.obstacles.map((o) => [o.risk, o.response])} />
      </Section>

      <Section title="Other ways to get there">
        <Pairs items={blueprint.alternatives.map((a) => [a.title, a.detail])} />
      </Section>

      <div className="border-t border-day-line pt-12">
        <p className="max-w-2xl text-ink-soft">
          This plan is a starting point, not a guarantee, and it isn’t professional advice. Change
          it as you learn.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href="/cinema" className={button("ink")}>
            Watch your film
          </Link>
          <Link
            href="/discover?q=stage"
            className="inline-flex min-h-14 items-center justify-center rounded-screen border border-ink-soft px-7 font-semibold hover:border-ink hover:bg-ink/5"
          >
            Change my answers
          </Link>
        </div>
      </div>
    </main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-day-line py-12 [section:first-of-type+&]:border-t-0 sm:py-16 lg:grid-cols-[1fr_2fr] lg:gap-16">
      <h2 className="display text-[clamp(2rem,6vw,2.75rem)]">{title}</h2>
      <div className="max-w-2xl">{children}</div>
    </section>
  );
}

function FirstSteps({ project, blueprint }: { project: DreamProject; blueprint: Blueprint }) {
  const done = project.doneSteps;
  const toggle = (id: string) =>
    updateProject(project.id, {
      doneSteps: done.includes(id) ? done.filter((d) => d !== id) : [...done, id],
    });
  const count = blueprint.firstSteps.filter((s) => done.includes(s.id)).length;

  return (
    <section
      aria-labelledby="first-steps"
      className="-mx-[clamp(1.25rem,5vw,3.5rem)] scheme-dark bg-ink px-[clamp(1.25rem,5vw,3.5rem)] py-12 text-screen sm:mx-0 sm:rounded-screen sm:py-14"
    >
      <h2 id="first-steps" className="display text-[clamp(2.25rem,7vw,3.5rem)]">
        Start this week
      </h2>
      <p className="mt-2 text-screen-soft" role="status">
        {count === 0
          ? "Three small steps, in order."
          : count === 3
            ? "All three done. Your first milestone is next."
            : `${count} of 3 done.`}
      </p>
      <ol className="mt-8 grid gap-px overflow-hidden lg:grid-cols-3 lg:gap-10">
        {blueprint.firstSteps.map((step) => {
          const checked = done.includes(step.id);
          return (
            <li key={step.id} className="border-t border-night-line py-5">
              <label className="flex cursor-pointer gap-4">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggle(step.id)}
                  aria-describedby={`${step.id}-detail`}
                  className="mt-1 size-6 shrink-0 accent-sun outline-sun!"
                />
                <span>
                  <span
                    className={`block text-xl font-semibold leading-snug ${checked ? "text-screen-soft line-through" : ""}`}
                  >
                    {step.title}
                  </span>
                  <span id={`${step.id}-detail`} className="mt-1.5 block text-screen-soft">
                    {step.detail}
                    <span className="mt-1.5 block text-sun">{step.effort}</span>
                  </span>
                </span>
              </label>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Timeline({ milestones }: { milestones: Milestone[] }) {
  return (
    <ol data-testid="timeline">
      {milestones.map((m, i) => {
        const last = i === milestones.length - 1;
        return (
          <li key={m.id} className="relative grid grid-cols-[1.25rem_1fr] gap-x-5 pb-10 last:pb-0">
            {!last && (
              <span aria-hidden="true" className="absolute bottom-0 left-[0.5625rem] top-3 w-0.5 bg-day-line" />
            )}
            <span
              aria-hidden="true"
              className={`relative mt-1.5 size-5 rounded-full border-2 border-ember ${last ? "bg-ember" : "bg-day"}`}
            />
            <div>
              <p className="font-semibold text-ember">
                <time dateTime={m.targetDate}>{when(m.targetDate)}</time>
              </p>
              <h3 className="display mt-0.5 text-[1.75rem]">{m.title}</h3>
              <p className="mt-2">{m.detail}</p>
              <p className="mt-2 text-ink-soft">
                <span className="font-semibold text-ink">Done when:</span>{" "}
                {m.doneWhen.charAt(0).toLowerCase() + m.doneWhen.slice(1)}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Pairs({ items }: { items: [string, string][] }) {
  return (
    <dl className="space-y-6">
      {items.map(([term, detail]) => (
        <div key={term}>
          <dt className="text-lg font-semibold">{term}</dt>
          <dd className="mt-0.5 text-ink-soft">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}
