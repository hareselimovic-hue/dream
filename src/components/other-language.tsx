"use client";

import { useState } from "react";
import { useLocale } from "@/i18n/client";
import { api } from "@/modules/projects/api";
import { updateProject } from "@/modules/projects/store";
import { toExchanges } from "@/modules/questionnaire/types";
import { withPlan } from "@/modules/roadmap/progress";
import type { Finished } from "./with-project";

/** Offered when a dream written by a model is in the language that's now off. */
export function OtherLanguage({ project }: { project: Finished }) {
  const { locale, m } = useLocale();
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  if (project.locale === locale) return null;

  async function rewrite() {
    setState("busy");
    try {
      const { goal, domain, questions, answers, plan: old } = project;
      const understood = await api.understand({ goal, locale, domain });
      if (understood.status !== "ok") throw new Error(understood.status);
      const exchanges = toExchanges(questions, answers);
      const ids = old.milestones.flatMap((x) => x.actions.map((a) => a.id));
      const [story, plan] = await Promise.all([
        api.story(understood.context, exchanges),
        api.plan(understood.context, exchanges, ids),
      ]);
      if (story.status !== "ok" || plan.status !== "ok") throw new Error("blocked");
      updateProject(project.id, {
        locale, context: understood.context, title: understood.context.title, story: story.story,
        ...withPlan(project, plan.plan),
      });
    } catch {
      setState("failed");
    }
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex flex-wrap items-center justify-center gap-x-4 bg-night-raised px-5 py-2 text-screen">
      <p role="status">{state === "failed" ? m.failed : m.language.otherText}</p>
      <button type="button" disabled={state === "busy"} onClick={rewrite} className="min-h-11 font-semibold text-sun">
        {state === "busy" ? m.language.switching : m.language.rewrite}
      </button>
    </div>
  );
}
