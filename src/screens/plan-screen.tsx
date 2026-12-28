"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { button } from "@/components/button";
import { JourneyBar } from "@/components/journey-bar";
import { OtherLanguage } from "@/components/other-language";
import { Picture } from "@/components/picture";
import { WithResults, type Finished } from "@/components/with-project";
import { fill } from "@/i18n/fill";
import { useLocale } from "@/i18n/client";
import { updateProject } from "@/modules/projects/store";
import { isReached, progressOf } from "@/modules/roadmap/progress";
import type { Action, Milestone } from "@/modules/roadmap/types";

export function PlanScreen() {
  return (
    <WithResults>
      {(project) => (
        <div className="on-day min-h-svh animate-lights-up bg-day text-ink">
          <JourneyBar tone="day" />
          <PlanBody project={project} />
          <OtherLanguage project={project} />
        </div>
      )}
    </WithResults>
  );
}

function PlanBody({ project }: { project: Finished }) {
  const { m } = useLocale();
  const { plan, story, done, past, id } = project;
  const progress = progressOf(plan, done);
  const toggle = (action: string) =>
    updateProject(id, { done: done.includes(action) ? done.filter((d) => d !== action) : [...done, action] });

  return (
    <main className="shell pb-20">
      <header className="grid gap-8 pb-10 pt-8 sm:pt-14 lg:grid-cols-[1.6fr_1fr] lg:items-end lg:gap-16">
        <div className="order-2 lg:order-1">
          <h1 className="display text-[clamp(2.5rem,9vw,5rem)]">{project.title}</h1>
          <p className="mt-5 max-w-2xl text-lg sm:text-xl">{plan.summary}</p>
        </div>
        <Link href="/my-dream" className="group order-1 block lg:order-2">
          <span className="relative block aspect-[2.39/1] overflow-hidden rounded-screen">
            <Picture image={story.scenes[0].image} sizes="(min-width: 1024px) 400px, 100vw" decorative priority className="transition-transform duration-700 ease-reveal group-hover:scale-105" />
          </span>
          <span className="mt-2 inline-flex min-h-11 items-center font-semibold underline decoration-ember decoration-2 underline-offset-4">
            {m.plan.again}
          </span>
        </Link>
      </header>

      {plan.reality && (
        <section aria-labelledby="honest" className="mb-10 max-w-3xl border-l-2 border-ember pl-5">
          <h2 id="honest" className="font-semibold text-ember">
            {m.plan.honest}
          </h2>
          <p className="mt-1">{plan.reality.text}</p>
          <p className="mt-2 font-semibold">{plan.reality.instead}</p>
        </section>
      )}

      <NextStep project={project} toggle={toggle} />

      <Section title={m.plan.pathTitle}>
        <ol data-testid="path">
          {plan.milestones.map((milestone, i) => (
            <Stop
              key={milestone.id}
              milestone={milestone}
              last={i === plan.milestones.length - 1}
              state={isReached(milestone, done) ? "reached" : i === progress.current ? "now" : "ahead"}
              done={done}
              toggle={toggle}
            />
          ))}
        </ol>
        {past.length > 0 && (
          <div className="mt-10">
            <h3 className="font-semibold">{m.plan.earlier}</h3>
            <ul className="mt-2 text-ink-soft">
              {past.map((p) => (
                <li key={p.id}>{p.title}</li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      {(plan.startingPoint.length > 0 || plan.months) && (
        <Section title={m.plan.fromTitle}>
          <dl className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
            {plan.startingPoint.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-ink-soft">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
            <TimeFrame project={project} />
          </dl>
        </Section>
      )}

      <Section title={m.plan.basisTitle}>
        <ul className="space-y-4">
          {plan.assumptions.map(({ kind, text }) => (
            <li key={text}>
              <span className={`block text-[0.9375rem] font-semibold ${kind === "known" ? "text-ink-soft" : "text-ember"}`}>
                {m.plan[kind]}
              </span>
              {text}
            </li>
          ))}
        </ul>
        {plan.care.length > 0 && (
          <>
            <h3 className="mt-10 font-semibold">{m.plan.careTitle}</h3>
            <ul className="mt-2 space-y-2">
              {plan.care.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </>
        )}
      </Section>

      <Section title={m.plan.changedTitle}>
        <p className="text-lg">{m.plan.changedText}</p>
        <Link href="/discover?review=1" className={button("ink", "mt-6 w-full sm:w-auto")}>
          {m.plan.changed}
        </Link>
        <p className="mt-10 text-[0.9375rem] text-ink-soft">
          {m.plan.disclaimer} {plan.source === "rules" && <span data-sample>{m.plan.rules}</span>}
        </p>
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-day-line py-12 [section[aria-labelledby=next]+&]:border-t-0 sm:py-16 lg:grid-cols-[1fr_2fr] lg:gap-16">
      <h2 className="display text-[clamp(2rem,6vw,2.75rem)]">{title}</h2>
      <div className="max-w-2xl">{children}</div>
    </section>
  );
}

function TimeFrame({ project: { questions, answers, goal, plan } }: { project: Finished }) {
  const { m } = useLocale();
  if (!plan.months) return null;
  // In their words: the option they chose, or the goal that already says it.
  const when = questions.find((q) => q.id === "when");
  const said = when && answers.when ? (when.options.find((o) => o.value === answers.when.values[0])?.label ?? answers.when.text) : goal;
  return (
    <div>
      <dt className="text-ink-soft">{m.plan.timeFrame}</dt>
      <dd className="font-semibold">{said}</dd>
    </div>
  );
}

function Check({ action, checked, toggle, big = false }: { action: Action; checked: boolean; toggle: (id: string) => void; big?: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-3.5 py-1.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={() => toggle(action.id)}
        className={`mt-0.5 size-6 shrink-0 ${big ? "accent-sun outline-sun!" : "accent-ember"}`}
      />
      <span className={`text-lg leading-snug ${checked ? "line-through opacity-70" : ""}`}>{action.title}</span>
    </label>
  );
}

/** The one thing to do now, with the rest of its milestone in reach. */
function NextStep({ project: { plan, done }, toggle }: { project: Finished; toggle: (id: string) => void }) {
  const { m } = useLocale();
  const { next, current } = progressOf(plan, done);
  const others = next?.milestone.actions.filter((a) => a.id !== next.action.id) ?? [];
  return (
    <section
      aria-labelledby="next"
      className="-mx-[clamp(1.25rem,5vw,3.5rem)] scheme-dark bg-ink px-[clamp(1.25rem,5vw,3.5rem)] py-12 text-screen sm:mx-0 sm:rounded-screen sm:py-14"
    >
      {next && current !== null ? (
        <>
          <p className="text-screen-soft" role="status">
            {fill(m.plan.milestoneOf, { n: current + 1, total: plan.milestones.length })}: {next.milestone.title}.{" "}
            {fill(m.plan.doneCount, {
              done: next.milestone.actions.length - 1 - others.filter((a) => !done.includes(a.id)).length,
              total: next.milestone.actions.length,
            })}
          </p>
          <div key={next.action.id} className="mt-5 animate-rise">
            <h2 id="next" className="font-semibold text-sun">
              {m.plan.next}
            </h2>
            <p className="display mt-1 max-w-3xl text-[clamp(2rem,7vw,3.5rem)]">{next.action.title}</p>
            <p className="mt-4 max-w-2xl text-lg">{next.action.how}</p>
            <dl className="mt-6 grid max-w-3xl gap-5 sm:grid-cols-2">
              <div>
                <dt className="text-screen-soft">{m.plan.why}</dt>
                <dd>{next.action.why}</dd>
              </div>
              <div>
                <dt className="text-screen-soft">{m.plan.doneWhen}</dt>
                <dd>{next.action.doneWhen}</dd>
              </div>
            </dl>
            <button type="button" onClick={() => toggle(next.action.id)} className={button("primary", "mt-8 w-full sm:w-auto")}>
              {m.plan.markDone}
            </button>
          </div>
          {others.length > 0 && (
            <div className="mt-10 border-t border-night-line pt-5">
              <h3 className="text-screen-soft">{m.plan.upNext}</h3>
              <ul className="mt-2">
                {others.map((a) => (
                  <li key={a.id}>
                    <Check action={a} checked={done.includes(a.id)} toggle={toggle} big />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : (
        <div role="status">
          <h2 id="next" className="display max-w-3xl text-[clamp(2.25rem,7vw,3.5rem)]">
            {m.plan.allDoneTitle}
          </h2>
          <p className="mt-4 max-w-2xl text-lg">{m.plan.allDoneText}</p>
          <Link href="/my-dream" className={button("primary", "mt-8 w-full sm:w-auto")}>
            {m.plan.again}
          </Link>
        </div>
      )}
    </section>
  );
}

function Stop({
  milestone,
  last,
  state,
  done,
  toggle,
}: {
  milestone: Milestone;
  last: boolean;
  state: "reached" | "now" | "ahead";
  done: string[];
  toggle: (id: string) => void;
}) {
  const { m } = useLocale();
  return (
    <li className="relative grid grid-cols-[1.25rem_1fr] gap-x-5 pb-10 last:pb-0" aria-current={state === "now" ? "step" : undefined}>
      {!last && (
        <span
          aria-hidden="true"
          className={`absolute bottom-0 left-[0.5625rem] top-3 w-0.5 ${state === "reached" ? "bg-ember" : "bg-day-line"}`}
        />
      )}
      <span
        aria-hidden="true"
        className={`relative mt-1.5 size-5 rounded-full border-2 border-ember ${state === "reached" ? "bg-ember" : "bg-day"} ${state === "now" ? "ring-4 ring-ember/20" : ""}`}
      />
      <div>
        {state !== "ahead" && <p className="font-semibold text-ember">{state === "now" ? m.plan.now : m.plan.reached}</p>}
        <h3 className="display text-[1.75rem]">{milestone.title}</h3>
        <p className="mt-2">{milestone.detail}</p>
        <dl className="mt-3 space-y-1">
          <Fact term={m.plan.doneWhen}>{milestone.doneWhen}</Fact>
          <Fact term={m.plan.measure}>{milestone.indicator}</Fact>
        </dl>
        {state !== "now" && (
          <details className="group mt-3">
            <summary className="min-h-11 cursor-pointer py-2 font-semibold underline decoration-day-line decoration-2 underline-offset-4 hover:decoration-ember">
              {m.plan.steps} ({milestone.actions.length})
            </summary>
            <ul className="mt-1 space-y-4">
              {milestone.actions.map((a) => (
                <li key={a.id}>
                  <Check action={a} checked={done.includes(a.id)} toggle={toggle} />
                  <p className="pl-9.5 text-ink-soft">
                    {a.how} {a.why}
                  </p>
                  <p className="pl-9.5 text-ink-soft">
                    <span className="font-semibold text-ink">{m.plan.doneWhen}:</span> {a.doneWhen}
                  </p>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </li>
  );
}

function Fact({ term, children }: { term: string; children: string }) {
  return (
    <div className="text-ink-soft">
      <dt className="inline font-semibold text-ink">{term}:</dt> <dd className="inline">{children}</dd>
    </div>
  );
}
