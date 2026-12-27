"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { button } from "@/components/button";
import { Wordmark } from "@/components/wordmark";
import { CATEGORIES, type CategoryId } from "@/modules/goal-discovery/categories";
import {
  GOAL_MAX,
  GOAL_MIN,
  guessCategory,
  needsSupport,
  toDreamTitle,
} from "@/modules/goal-discovery/goal";
import { createProject } from "@/modules/projects/store";

export function GoalScreen({ initialCategory }: { initialCategory: CategoryId | null }) {
  const router = useRouter();
  const field = useRef<HTMLTextAreaElement>(null);
  const [goal, setGoal] = useState("");
  const [chosen, setChosen] = useState<CategoryId | null>(initialCategory);
  const [problem, setProblem] = useState<"short" | "support" | null>(null);

  const longEnough = goal.trim().length >= GOAL_MIN;
  const category = chosen ?? (longEnough ? guessCategory(goal) : null);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (needsSupport(goal)) return setProblem("support");
    if (!longEnough || !category) {
      setProblem("short");
      field.current?.focus();
      return;
    }
    createProject({ goal: goal.trim(), title: toDreamTitle(goal), category, answers: {} });
    router.push("/discover");
  }

  return (
    <main className="shell flex min-h-svh flex-col">
      <div className="py-2">
        <Wordmark />
      </div>
      <form onSubmit={submit} noValidate className="my-auto w-full max-w-3xl py-8">
        <h1 className="display text-[clamp(2.5rem,10vw,5rem)]">
          <label htmlFor="goal">What do you dream of?</label>
        </h1>
        <p className="mt-3 text-screen-soft" id="goal-hint">
          One sentence is enough. Write it the way you’d say it to a friend.
        </p>

        <textarea
          id="goal"
          ref={field}
          value={goal}
          onChange={(event) => {
            setGoal(event.target.value);
            setProblem(null);
          }}
          maxLength={GOAL_MAX}
          rows={3}
          aria-describedby="goal-hint goal-problem"
          aria-invalid={problem === "short"}
          placeholder="I want to…"
          className="display mt-8 field-sizing-content min-h-[3.3em] w-full resize-none border-b-2 border-night-line bg-transparent pb-3 text-[clamp(1.625rem,5.5vw,2.5rem)] leading-[1.2] caret-sun placeholder:text-screen-soft/70 focus:border-sun focus:outline-none"
        />
        <div id="goal-problem" role="alert">
          {problem === "short" && (
            <p className="mt-3 text-sun-bright">Tell us a little more, so we know what to picture.</p>
          )}
          {problem === "support" && (
            <div className="mt-4 rounded-screen border border-sun p-5">
              <p className="font-semibold">It sounds like things are very hard right now.</p>
              <p className="mt-1">
                Dream isn’t the right help for this, but a person can be. You can find a free,
                confidential helpline in your country at{" "}
                <a className="underline" href="https://findahelpline.com" rel="noreferrer">
                  findahelpline.com
                </a>
                . If you’re in danger now, call your local emergency number.
              </p>
            </div>
          )}
        </div>

        {goal === "" && (
          <div className="mt-6">
            <p className="text-[0.9375rem] text-screen-soft">Or borrow one to try it out:</p>
            <ul className="mt-1">
              {CATEGORIES.filter((c) => !initialCategory || c.id === initialCategory)
                .slice(0, 3)
                .map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setGoal(c.example);
                        field.current?.focus();
                      }}
                      className="min-h-11 py-1.5 text-left underline decoration-night-line decoration-2 underline-offset-4 hover:decoration-sun"
                    >
                      {c.example}
                    </button>
                  </li>
                ))}
            </ul>
          </div>
        )}

        {category && goal !== "" && (
          <fieldset className="mt-8 animate-rise">
            <legend className="text-[0.9375rem] text-screen-soft">
              We’d put this under the highlighted one. Change it if we’re wrong.
            </legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <label
                  key={c.id}
                  className="flex min-h-11 cursor-pointer items-center rounded-screen border border-night-line px-3.5 text-[0.9375rem] hover:border-screen-soft has-checked:border-sun has-checked:bg-sun has-checked:font-semibold has-checked:text-night has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-sun"
                >
                  <input
                    type="radio"
                    name="category"
                    value={c.id}
                    checked={category === c.id}
                    onChange={() => setChosen(c.id)}
                    className="sr-only"
                  />
                  {c.label}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <button type="submit" className={button("primary", "mt-10 w-full sm:w-auto")}>
          Continue
        </button>
      </form>
    </main>
  );
}
