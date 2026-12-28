"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { button } from "@/components/button";
import { FocusingPicture } from "@/components/focusing-picture";
import { HelpPanel } from "@/components/help-panel";
import { WithProject } from "@/components/with-project";
import { useLocale } from "@/i18n/client";
import { api } from "@/modules/projects/api";
import { updateProject } from "@/modules/projects/store";
import type { DreamProject } from "@/modules/projects/types";
import { firstOpen } from "@/modules/questionnaire/interview";
import { toExchanges } from "@/modules/questionnaire/types";
import { withPlan } from "@/modules/roadmap/progress";

/** Long enough to take in the moment, short enough not to feel like waiting. */
const STAGE_MS = 1300;

export function CreatingScreen() {
  return <WithProject>{(project) => <Creating key={project.id} project={project} />}</WithProject>;
}

/** A changed circumstance changes the plan. The dream itself stays put. */
async function make(project: DreamProject, signal: AbortSignal): Promise<Partial<DreamProject> | "support" | "declined"> {
  const { story: old, plan: oldPlan, questions, answers } = project;
  const context = project.context!;
  const exchanges = toExchanges(questions, answers);
  const moment = exchanges.find((e) => e.id === "moment")?.said || null;
  // The built-in story comes out the same unless an answer it uses has changed.
  // A model would tell a different one each time, so that one is kept.
  const keepStory = old?.source === "ai" && old.moment === moment;
  const ids = oldPlan?.milestones.flatMap((m) => m.actions.map((a) => a.id)) ?? [];
  const [story, plan] = await Promise.all([
    keepStory ? ({ status: "ok", story: old } as const) : api.story(context, exchanges, signal),
    api.plan(context, exchanges, ids, signal),
  ]);
  if (story.status !== "ok") return story.status;
  if (plan.status !== "ok") return plan.status;
  return { story: story.story, ...withPlan(project, plan.plan) };
}

function Creating({ project: latest }: { project: DreamProject }) {
  const router = useRouter();
  const { m } = useLocale();
  // The dream as it was when we started, so saving the result doesn't start over.
  const [project] = useState(latest);
  const [stage, setStage] = useState(0);
  const [problem, setProblem] = useState<"failed" | "support" | "declined" | null>(null);
  const [attempt, setAttempt] = useState(0);
  const updating = !!project.plan;
  const stages = updating ? m.creating.updating : m.creating.stages;
  const count = stages.length;
  const ready = project.interviewDone && !firstOpen(project);

  useEffect(() => {
    if (!ready) {
      router.replace("/discover");
      return;
    }
    const abort = new AbortController();
    const timers = Array.from({ length: count }, (_, i) => setTimeout(() => setStage(i), i * STAGE_MS));
    const paced = new Promise((resolve) => timers.push(setTimeout(resolve, count * STAGE_MS)));
    Promise.all([make(project, abort.signal), paced])
      .then(([result]) => {
        if (abort.signal.aborted) return;
        if (typeof result === "string") return setProblem(result);
        updateProject(project.id, result);
        router.replace(updating ? "/my-plan" : "/my-dream");
      })
      .catch(() => {
        if (!abort.signal.aborted) setProblem("failed");
      });
    return () => {
      abort.abort();
      timers.forEach(clearTimeout);
    };
  }, [ready, project, updating, count, attempt, router]);

  return (
    <main className="relative isolate flex min-h-svh flex-col">
      <div className="absolute inset-0 -z-10">
        <FocusingPicture
          image={project.story?.scenes[0].image ?? project.preview ?? { kind: "none" }}
          amount={problem ? 0.5 : 0.82 + (0.18 * (stage + 1)) / count}
        />
        <div className="absolute inset-0 bg-linear-to-t from-night via-night/60 via-35% to-transparent" />
      </div>
      <div className="shell mt-auto pb-14 pt-24">
        {problem ? (
          <div role="alert" className="max-w-lg">
            {problem === "failed" ? (
              <>
                <h1 className="display text-[clamp(2.25rem,8vw,3.5rem)]">{m.creating.failedTitle}</h1>
                <p className="mt-3">{m.creating.failedText}</p>
              </>
            ) : (
              <HelpPanel status={problem} />
            )}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              {problem === "failed" && (
                <button
                  type="button"
                  className={button()}
                  onClick={() => {
                    setProblem(null);
                    setStage(0);
                    setAttempt((n) => n + 1);
                  }}
                >
                  {m.tryAgain}
                </button>
              )}
              <Link href="/discover" className={button("quiet")}>
                {m.photo.backToQuestions}
              </Link>
            </div>
          </div>
        ) : (
          <>
            <h1 className="display max-w-3xl text-[clamp(2.25rem,8vw,4.5rem)]">{project.title}</h1>
            <p role="status" key={stage} className="mt-4 animate-rise text-lg">
              {stages[stage]}
            </p>
          </>
        )}
      </div>
    </main>
  );
}
