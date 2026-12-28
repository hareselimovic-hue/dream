"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useLocale } from "@/i18n/client";
import { api } from "@/modules/projects/api";
import { EXAMPLE } from "@/modules/projects/example";
import { updateProject, useCurrentProject } from "@/modules/projects/store";
import type { DreamProject } from "@/modules/projects/types";
import { button } from "./button";
import { TopBar } from "./top-bar";

type Understood = DreamProject & Required<Pick<DreamProject, "context">>;
export type Finished = Understood & Required<Pick<DreamProject, "story" | "plan">>;

export function Nothing({ title, text, href, action }: Record<"title" | "text" | "href" | "action", string>) {
  return (
    <main className="shell flex min-h-svh flex-col">
      <TopBar />
      <div className="my-auto max-w-lg pb-24">
        <h1 className="display text-[clamp(2.25rem,8vw,3.5rem)]">{title}</h1>
        <p className="mt-4 text-screen-soft">{text}</p>
        <Link href={href} className={button("primary", "mt-8")}>
          {action}
        </Link>
      </div>
    </main>
  );
}

/** Shows its children once there is a dream to work with, in the chosen language. */
export function WithProject({ children }: { children: (project: Understood) => ReactNode }) {
  const current = useCurrentProject();
  const { m } = useLocale();
  if (current.status === "pending") return <main className="min-h-svh" aria-busy="true" />;
  if (current.status === "none") {
    return <Nothing title={m.empty.noneTitle} text={m.empty.noneText} href="/start" action={m.start} />;
  }
  const { project } = current;
  if (!project.context) {
    return (
      <Nothing title={m.empty.unfinishedTitle} text={m.empty.unfinishedText} href="/start?edit=1" action={m.continue} />
    );
  }
  return <InLanguage project={project as Understood}>{children}</InLanguage>;
}

/** As above, but only once the pictures and the plan exist. */
export function WithResults({ children }: { children: (project: Finished) => ReactNode }) {
  const { m } = useLocale();
  return (
    <WithProject>
      {(project) =>
        project.story && project.plan ? (
          children(project as Finished)
        ) : (
          <Nothing title={m.empty.unfinishedTitle} text={m.empty.unfinishedText} href="/discover" action={m.continue} />
        )
      }
    </WithProject>
  );
}

/**
 * Follows the language switch. Dreams from the built-in rules are replayed in
 * the new language, free and at once. Dreams written by a model would cost
 * another call, so there we ask first (see OtherLanguage).
 */
function InLanguage({ project, children }: { project: Understood; children: (project: Understood) => ReactNode }) {
  const { locale, m } = useLocale();
  const [failedFor, setFailedFor] = useState<string | null>(null);
  const { id, goal, domain, answers, isExample } = project;
  const byRules = project.context.source === "rules";
  const outdated = project.locale !== locale && byRules && failedFor !== locale;
  const finished = !!project.plan;

  useEffect(() => {
    if (!outdated) return;
    const abort = new AbortController();
    const source = isExample ? EXAMPLE[locale] : { goal, locale, domain, answers };
    api.rebuild(source, abort.signal)
      .then((result) => {
        if (result.status !== "ok") throw new Error(result.status);
        const { context, preview, questions, interviewDone, story, plan } = result;
        updateProject(id, {
          locale, context, preview, questions, interviewDone, goal: source.goal, answers: source.answers,
          title: context.title,
          ...(finished && story && plan ? { story, plan } : {}),
        });
      })
      .catch(() => {
        if (!abort.signal.aborted) setFailedFor(locale);
      });
    return () => abort.abort();
  }, [outdated, isExample, locale, id, goal, domain, answers, finished]);

  if (outdated) {
    return (
      <main className="shell flex min-h-svh items-center" aria-busy="true">
        <p role="status" className="text-screen-soft">
          {m.language.switching}
        </p>
      </main>
    );
  }
  return children(project);
}
