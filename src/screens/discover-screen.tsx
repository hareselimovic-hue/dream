"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { button } from "@/components/button";
import { FocusingPicture } from "@/components/focusing-picture";
import { HelpPanel } from "@/components/help-panel";
import { TopBar } from "@/components/top-bar";
import { WithProject } from "@/components/with-project";
import { fill } from "@/i18n/fill";
import { useLocale } from "@/i18n/client";
import { DOMAIN_LABELS } from "@/modules/goal-intelligence/domains";
import { DOMAIN_IDS, type DomainId } from "@/modules/goal-intelligence/types";
import { api } from "@/modules/projects/api";
import { freshDream, updateProject } from "@/modules/projects/store";
import type { DreamProject } from "@/modules/projects/types";
import { firstOpen, usualLength, withAnswer, withGroup } from "@/modules/questionnaire/interview";
import { saidText, toExchanges, type Answer } from "@/modules/questionnaire/types";
import { AnswerForm } from "./answer-form";

type Problem = "failed" | "support" | "declined";

export function DiscoverScreen() {
  const reviewing = useSearchParams().has("review");
  const asked = useSearchParams().get("q");
  return (
    <WithProject>
      {(project) =>
        reviewing && !asked ? <Review project={project} /> : <Discover key={project.id} project={project} reviewing={reviewing} />
      }
    </WithProject>
  );
}

function Discover({ project, reviewing }: { project: DreamProject; reviewing: boolean }) {
  const router = useRouter();
  const { m } = useLocale();
  const requested = useSearchParams().get("q");
  const heading = useRef<HTMLHeadingElement>(null);
  const shownBefore = useRef<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);

  const { questions } = project;
  const question = questions.find((q) => q.id === requested) ?? firstOpen(project) ?? questions[questions.length - 1];
  const index = questions.indexOf(question);
  const total = usualLength(project);
  const suffix = reviewing ? "&review=1" : "";

  // Tell screen readers and keyboards that the question changed.
  useEffect(() => {
    if (shownBefore.current && shownBefore.current !== question.id) {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    }
    shownBefore.current = question.id;
  }, [question.id]);

  const show = (id: string) => window.history.pushState(null, "", `?q=${id}${suffix}`);

  /** Moves to the next open question, fetching more until there are none. */
  async function advance(from: DreamProject) {
    let current = from;
    setBusy(true);
    setProblem(null);
    try {
      for (;;) {
        const open = firstOpen(current);
        if (open) return show(open.id);
        if (current.interviewDone) return router.push(reviewing ? "/discover?review=1" : "/photo");
        const next = await api.questions(current.context!, toExchanges(current.questions, current.answers));
        if (next.status !== "ok") return setProblem(next.status);
        const patch = { ...withGroup(current, next), preview: next.preview };
        updateProject(current.id, patch);
        current = { ...current, ...patch };
      }
    } catch {
      setProblem("failed");
    } finally {
      setBusy(false);
    }
  }

  function answer(value: Answer) {
    const patch = withAnswer(project, question.id, value);
    updateProject(project.id, patch);
    void advance({ ...project, ...patch });
  }

  return (
    <main className="flex min-h-svh flex-col lg:grid lg:grid-cols-[1fr_1.1fr]">
      <div className="relative h-[27svh] min-h-44 shrink-0 lg:sticky lg:top-0 lg:h-svh">
        <FocusingPicture
          image={project.preview ?? { kind: "none" }}
          amount={(Object.keys(project.answers).length / total) * 0.82}
          sizes="(min-width: 1024px) 80vw, 100vw"
        />
        <div className="absolute inset-x-0 top-0 bg-linear-to-b from-night/80 to-transparent px-[clamp(1.25rem,5vw,3.5rem)]">
          <TopBar />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-[clamp(1.25rem,5vw,4.5rem)] pb-6 pt-5 lg:py-10">
        <div className="flex min-h-11 items-center justify-between gap-4 text-[0.9375rem] text-screen-soft">
          {index > 0 ? (
            <button
              type="button"
              onClick={() => show(questions[index - 1].id)}
              className="-ml-2 min-h-11 px-2 hover:text-screen"
            >
              {m.back}
            </button>
          ) : (
            <span>{m.discover.sharpen}</span>
          )}
          <span className="shrink-0 tabular-nums">
            {fill(project.interviewDone ? m.discover.progressExact : m.discover.progress, { n: index + 1, total })}
          </span>
        </div>

        <div key={question.id} className="w-full max-w-xl animate-rise pb-4 pt-3 lg:my-auto">
          {index === 0 && !reviewing && <Understood project={project} />}
          <h1 ref={heading} tabIndex={-1} className="display text-[clamp(1.875rem,7.5vw,3.25rem)]">
            {question.prompt}
          </h1>
          {question.hint && <p className="mt-2 text-screen-soft">{question.hint}</p>}
          <AnswerForm question={question} value={project.answers[question.id]} disabled={busy} onAnswer={answer} />
          <p role="status" className="mt-4 text-screen-soft empty:hidden">
            {busy ? m.discover.thinking : ""}
          </p>
          <div role="alert">
            {problem === "failed" && (
              <p className="mt-4 text-sun-bright">
                {m.failed}{" "}
                <button type="button" onClick={() => void advance(project)} className="min-h-11 font-semibold underline underline-offset-4">
                  {m.tryAgain}
                </button>
              </p>
            )}
            {(problem === "support" || problem === "declined") && <HelpPanel status={problem} />}
          </div>
        </div>
      </div>
    </main>
  );
}

/** Says back what we understood, so a mistake shows up before the questions do. */
function Understood({ project }: { project: DreamProject }) {
  const { locale, m } = useLocale();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);

  async function correct(domain: DomainId) {
    setFailed(false);
    try {
      const input = { goal: project.goal, locale, domain };
      const understood = await api.understand(input);
      if (understood.status !== "ok") throw new Error(understood.status);
      updateProject(project.id, freshDream(input, understood));
      window.history.replaceState(null, "", "/discover");
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="mb-6 border-l-2 border-sun pl-4">
      <p>
        {project.context!.summary}{" "}
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="min-h-11 text-screen-soft underline underline-offset-4 hover:text-screen"
        >
          {m.discover.wrong}
        </button>
      </p>
      {open && (
        <fieldset className="mt-2 animate-rise">
          <legend className="text-[0.9375rem] text-screen-soft">{m.discover.wrongQuestion}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {DOMAIN_IDS.filter((d) => d !== "other").map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => void correct(d)}
                className="min-h-11 rounded-screen border border-night-line px-3.5 text-[0.9375rem] hover:border-sun"
              >
                {DOMAIN_LABELS[d][locale]}
              </button>
            ))}
          </div>
          <Link href="/start?edit=1" className="mt-2 inline-flex min-h-11 items-center underline underline-offset-4">
            {m.discover.reword}
          </Link>
          {failed && <p role="alert" className="text-sun-bright">{m.failed}</p>}
        </fieldset>
      )}
    </div>
  );
}

/** All answers at a glance, for when life has changed. */
function Review({ project }: { project: DreamProject }) {
  const { m } = useLocale();
  const { questions, answers, interviewDone } = project;
  return (
    <main className="shell flex min-h-svh flex-col pb-16">
      <TopBar />
      <div className="w-full max-w-2xl pt-10 sm:pt-16">
        <h1 className="display text-[clamp(2.5rem,9vw,4.5rem)]">{m.discover.reviewTitle}</h1>
        <p className="mt-4 text-screen-soft">{m.discover.reviewText}</p>
        <dl className="mt-8 border-t border-night-line">
          {questions.map((q) => (
            <div key={q.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 border-b border-night-line py-3">
              <dt className="text-[0.9375rem] text-screen-soft">{q.label}</dt>
              <dd className="col-start-1 text-lg">
                {(answers[q.id] && saidText(q, answers[q.id])) || (
                  <span className="text-screen-soft">{m.discover.skipped}</span>
                )}
              </dd>
              <dd className="col-start-2 row-span-2 row-start-1">
                <Link
                  href={`/discover?q=${q.id}&review=1`}
                  aria-label={fill(m.discover.changeNamed, { label: q.label })}
                  className="inline-flex min-h-11 items-center font-semibold text-sun hover:text-sun-bright"
                >
                  {m.discover.change}
                </Link>
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href={interviewDone && !firstOpen(project) ? "/creating" : `/discover?review=1&q=${(firstOpen(project) ?? questions[questions.length - 1]).id}`}
            className={button()}
          >
            {interviewDone ? m.discover.update : m.discover.finish}
          </Link>
          <Link href="/my-plan" className={button("quiet")}>
            {m.discover.keepPlan}
          </Link>
        </div>
      </div>
    </main>
  );
}
