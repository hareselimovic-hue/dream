"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { button } from "@/components/button";
import { FocusingPicture } from "@/components/focusing-picture";
import { SampleTag } from "@/components/sample-tag";
import { WithProject } from "@/components/with-project";
import { sampleImage } from "@/modules/image-generation/samples";
import { generateDream } from "@/modules/projects/generate";
import { updateProject } from "@/modules/projects/store";
import type { DreamProject } from "@/modules/projects/types";
import { isComplete } from "@/modules/questionnaire/engine";
import { trackFor } from "@/modules/roadmap/track";

const STAGES = [
  "Reading your answers",
  "Finding four moments to show you",
  "Working backwards from the finish",
  "Choosing your first three steps",
];
/** The mock answers instantly. This pace previews how real generation will feel. */
const STAGE_MS = 1500;

export function CreatingScreen() {
  return <WithProject>{(project) => <Creating key={project.id} project={project} />}</WithProject>;
}

function Creating({ project }: { project: DreamProject }) {
  const router = useRouter();
  const [stage, setStage] = useState(0);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const ready = isComplete(project);
  const { id, goal, title, category, answers } = project;

  useEffect(() => {
    if (!ready) {
      router.replace("/discover");
      return;
    }
    const abort = new AbortController();
    const timers = STAGES.map((_, i) => setTimeout(() => setStage(i), i * STAGE_MS));
    const paced = new Promise((resolve) => {
      timers.push(setTimeout(resolve, STAGES.length * STAGE_MS));
    });
    Promise.all([generateDream({ goal, title, category, answers }, abort.signal), paced])
      .then(([results]) => {
        if (abort.signal.aborted) return;
        updateProject(id, { ...results, doneSteps: [] });
        router.replace("/vision");
      })
      .catch(() => {
        if (!abort.signal.aborted) setFailed(true);
      });
    return () => {
      abort.abort();
      timers.forEach(clearTimeout);
    };
  }, [ready, id, goal, title, category, answers, attempt, router]);

  return (
    <main className="relative isolate flex min-h-svh flex-col">
      <div className="absolute inset-0 -z-10">
        <FocusingPicture
          image={sampleImage(`${trackFor(project)}-1`)}
          amount={failed ? 0.5 : 0.82 + (0.18 * (stage + 1)) / STAGES.length}
        />
        <div className="absolute inset-0 bg-linear-to-t from-night via-night/60 via-35% to-transparent" />
      </div>
      <div className="shell mt-auto pb-14 pt-24">
        {failed ? (
          <div role="alert" className="max-w-lg">
            <h1 className="display text-[clamp(2.25rem,8vw,3.5rem)]">That didn’t work.</h1>
            <p className="mt-3">Your answers are saved. Check your connection and try again.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                className={button()}
                onClick={() => {
                  setFailed(false);
                  setStage(0);
                  setAttempt((n) => n + 1);
                }}
              >
                Try again
              </button>
              <Link href="/discover" className={button("quiet")}>
                Back to questions
              </Link>
            </div>
          </div>
        ) : (
          <>
            <h1 className="display max-w-3xl text-[clamp(2.25rem,8vw,4.5rem)]">{title}</h1>
            <p role="status" key={stage} className="mt-4 animate-rise text-lg">
              {STAGES[stage]}
            </p>
            <SampleTag className="mt-6">Prototype: no AI is running yet</SampleTag>
          </>
        )}
      </div>
    </main>
  );
}
