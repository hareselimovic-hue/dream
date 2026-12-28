"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { button } from "@/components/button";
import { HelpPanel } from "@/components/help-panel";
import { TopBar } from "@/components/top-bar";
import { useLocale, useSwitchLocale } from "@/i18n/client";
import { detectLanguage } from "@/i18n/locale";
import { SWITCH_LABELS } from "@/i18n/switch-labels";
import { GOAL_MAX, GOAL_MIN } from "@/modules/goal-intelligence/types";
import { api } from "@/modules/projects/api";
import { createProject, freshDream, updateProject, useCurrentProject } from "@/modules/projects/store";

export function GoalScreen({ borrowed, edit }: { borrowed: number | null; edit: boolean }) {
  const current = useCurrentProject();
  const { m } = useLocale();
  if (current.status === "pending") return <main className="min-h-svh" aria-busy="true" />;
  const editing = edit && current.status === "ready" ? current.project : null;
  const initial = editing?.goal ?? (borrowed === null ? "" : (m.examples[borrowed] ?? ""));
  return <GoalForm initial={initial} editingId={editing?.id ?? null} />;
}

function GoalForm({ initial, editingId }: { initial: string; editingId: string | null }) {
  const router = useRouter();
  const { locale, m } = useLocale();
  const { switchTo } = useSwitchLocale();
  const field = useRef<HTMLTextAreaElement>(null);
  const [goal, setGoal] = useState(initial);
  const [state, setState] = useState<"idle" | "busy" | "short" | "failed" | "support" | "declined">("idle");
  const typedIn = goal.trim().length > 12 ? detectLanguage(goal) : null;
  const other = typedIn && typedIn !== locale ? typedIn : null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (goal.trim().length < GOAL_MIN) {
      setState("short");
      field.current?.focus();
      return;
    }
    setState("busy");
    try {
      const input = { goal: goal.trim(), locale };
      const understood = await api.understand(input);
      if (understood.status !== "ok") return setState(understood.status);
      const dream = freshDream(input, understood);
      if (editingId) updateProject(editingId, { ...dream, done: [], past: [], isExample: false });
      else createProject(dream);
      router.push("/discover");
    } catch {
      setState("failed");
    }
  }

  return (
    <main className="shell flex min-h-svh flex-col">
      <TopBar />
      <form onSubmit={submit} noValidate className="my-auto w-full max-w-3xl py-8">
        <h1 className="display text-[clamp(2.5rem,10vw,5rem)]">
          <label htmlFor="goal">{m.goal.question}</label>
        </h1>
        <p className="mt-3 text-screen-soft" id="goal-hint">
          {m.goal.hint}
        </p>

        <textarea
          id="goal"
          ref={field}
          value={goal}
          onChange={(event) => {
            setGoal(event.target.value);
            if (state !== "busy") setState("idle");
          }}
          maxLength={GOAL_MAX}
          rows={3}
          aria-describedby="goal-hint goal-problem"
          aria-invalid={state === "short"}
          placeholder={m.goal.placeholder}
          className="display mt-8 field-sizing-content min-h-[3.3em] w-full resize-none border-b-2 border-night-line bg-transparent pb-3 text-[clamp(1.625rem,5.5vw,2.5rem)] leading-[1.2] caret-sun placeholder:text-screen-soft/70 focus:border-sun focus:outline-none"
        />
        <div id="goal-problem" role="alert">
          {state === "short" && <p className="mt-3 text-sun-bright">{m.goal.short}</p>}
          {state === "failed" && <p className="mt-3 text-sun-bright">{m.failed}</p>}
          {(state === "support" || state === "declined") && <HelpPanel status={state} />}
        </div>

        {other && (
          <p className="mt-4 text-[0.9375rem] text-screen-soft">
            {m.goal.otherLanguage}{" "}
            <button
              type="button"
              lang={other}
              onClick={() => switchTo(other)}
              className="min-h-11 font-semibold text-sun underline underline-offset-4"
            >
              {SWITCH_LABELS[other]}
            </button>
          </p>
        )}

        {goal === "" && (
          <div className="mt-6">
            <p className="text-[0.9375rem] text-screen-soft">{m.goal.borrow}</p>
            <ul className="mt-1">
              {m.examples.slice(0, 4).map((example) => (
                <li key={example}>
                  <button
                    type="button"
                    onClick={() => {
                      setGoal(example);
                      field.current?.focus();
                    }}
                    className="min-h-11 py-1.5 text-left underline decoration-night-line decoration-2 underline-offset-4 hover:decoration-sun"
                  >
                    {example}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <button type="submit" disabled={state === "busy"} className={button("primary", "mt-10 w-full sm:w-auto")}>
          {state === "busy" ? m.goal.working : m.continue}
        </button>
      </form>
    </main>
  );
}
