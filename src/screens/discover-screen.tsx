"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { button } from "@/components/button";
import { FocusingPicture } from "@/components/focusing-picture";
import { WithProject } from "@/components/with-project";
import { Wordmark } from "@/components/wordmark";
import { sampleImage } from "@/modules/image-generation/samples";
import { updateProject } from "@/modules/projects/store";
import type { DreamProject } from "@/modules/projects/types";
import {
  activeQuestions,
  firstUnanswered,
  progress,
  withAnswer,
} from "@/modules/questionnaire/engine";
import type {
  AnswerValue,
  MultiQuestion,
  Question,
  SingleQuestion,
  TextQuestion,
} from "@/modules/questionnaire/types";
import { trackFor } from "@/modules/roadmap/track";

export function DiscoverScreen() {
  return <WithProject>{(project) => <Discover key={project.id} project={project} />}</WithProject>;
}

function Discover({ project }: { project: DreamProject }) {
  const router = useRouter();
  const requested = useSearchParams().get("q");
  const heading = useRef<HTMLHeadingElement>(null);
  const shownBefore = useRef<string | null>(null);

  const questions = activeQuestions(project);
  const question =
    questions.find((q) => q.id === requested) ?? firstUnanswered(project) ?? questions[0];
  const index = questions.indexOf(question);

  // Tell screen readers and keyboards that the question changed.
  useEffect(() => {
    if (shownBefore.current && shownBefore.current !== question.id) {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    }
    shownBefore.current = question.id;
  }, [question.id]);

  function answer(value: AnswerValue) {
    const answers = withAnswer(project, question.id, value);
    updateProject(project.id, { answers });
    const next = activeQuestions({ ...project, answers })[index + 1];
    if (next) window.history.pushState(null, "", `?q=${next.id}`);
    else router.push("/photo");
  }

  return (
    <main className="flex min-h-svh flex-col lg:grid lg:grid-cols-[1fr_1.1fr]">
      <div className="relative h-[27svh] min-h-44 shrink-0 lg:sticky lg:top-0 lg:h-svh">
        <FocusingPicture
          image={sampleImage(`${trackFor(project)}-1`)}
          amount={progress(project) * 0.82}
          sizes="(min-width: 1024px) 80vw, 100vw"
        />
        <div className="absolute inset-x-0 top-0 bg-linear-to-b from-night/80 to-transparent px-[clamp(1.25rem,5vw,3.5rem)] py-2">
          <Wordmark />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-[clamp(1.25rem,5vw,4.5rem)] pb-6 pt-5 lg:py-10">
        <div className="flex min-h-11 items-center justify-between gap-4 text-[0.9375rem] text-screen-soft">
          {index > 0 ? (
            <button
              type="button"
              onClick={() =>
                window.history.pushState(null, "", `?q=${questions[index - 1].id}`)
              }
              className="-ml-2 min-h-11 px-2 hover:text-screen"
            >
              Back
            </button>
          ) : (
            <span>The picture sharpens as you answer.</span>
          )}
          <span className="shrink-0 tabular-nums">
            {index + 1} of {questions.length}
          </span>
        </div>

        <div key={question.id} className="w-full max-w-xl animate-rise pb-4 pt-3 lg:my-auto">
          <h1
            ref={heading}
            tabIndex={-1}
            className="display text-[clamp(1.875rem,7.5vw,3.25rem)]"
          >
            {question.prompt}
          </h1>
          {question.hint && <p className="mt-2 text-screen-soft">{question.hint}</p>}
          <Answer question={question} value={project.answers[question.id]} onAnswer={answer} />
        </div>
      </div>
    </main>
  );
}

function Answer({
  question,
  value,
  onAnswer,
}: {
  question: Question;
  value: AnswerValue | undefined;
  onAnswer: (value: AnswerValue) => void;
}) {
  switch (question.kind) {
    case "single":
      return <Single question={question} value={value} onAnswer={onAnswer} />;
    case "multi":
      return <Multi question={question} value={value} onAnswer={onAnswer} />;
    case "text":
      return <Text question={question} value={value} onAnswer={onAnswer} />;
  }
}

const row =
  "flex min-h-14 w-full items-center justify-between gap-4 border-b border-night-line py-3 text-left text-[1.125rem] leading-snug transition-colors hover:border-sun hover:text-sun-bright disabled:opacity-40 disabled:hover:border-night-line disabled:hover:text-screen";

function Tick({ on }: { on: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={`size-5 shrink-0 text-sun ${on ? "" : "invisible"}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      aria-hidden="true"
    >
      <path d="m3 10.5 4.5 4.5L17 5" />
    </svg>
  );
}

function Single({
  question,
  value,
  onAnswer,
}: {
  question: SingleQuestion;
  value: AnswerValue | undefined;
  onAnswer: (value: string) => void;
}) {
  // Buttons rather than radios: one tap answers and moves on.
  return (
    <ul className="mt-5 border-t border-night-line">
      {question.options.map((option) => (
        <li key={option.value}>
          <button
            type="button"
            aria-pressed={value === option.value}
            onClick={() => onAnswer(option.value)}
            className={`${row} ${value === option.value ? "font-semibold" : ""}`}
          >
            {option.label}
            <Tick on={value === option.value} />
          </button>
        </li>
      ))}
    </ul>
  );
}

function Multi({
  question,
  value,
  onAnswer,
}: {
  question: MultiQuestion;
  value: AnswerValue | undefined;
  onAnswer: (value: string[]) => void;
}) {
  const [picked, setPicked] = useState<string[]>(Array.isArray(value) ? value : []);
  return (
    <>
      <ul className="mt-5 border-t border-night-line">
        {question.options.map((option) => {
          const on = picked.includes(option.value);
          return (
            <li key={option.value}>
              <button
                type="button"
                aria-pressed={on}
                disabled={!on && picked.length >= question.max}
                onClick={() =>
                  setPicked(
                    on ? picked.filter((v) => v !== option.value) : [...picked, option.value],
                  )
                }
                className={`${row} ${on ? "font-semibold" : ""}`}
              >
                {option.label}
                <Tick on={on} />
              </button>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={() => onAnswer(picked)}
        className={button(picked.length ? "primary" : "quiet", "mt-6 w-full sm:w-auto")}
      >
        {picked.length ? "Continue" : "Skip this one"}
      </button>
    </>
  );
}

function Text({
  question,
  value,
  onAnswer,
}: {
  question: TextQuestion;
  value: AnswerValue | undefined;
  onAnswer: (value: string) => void;
}) {
  const [text, setText] = useState(typeof value === "string" ? value : "");
  const filled = text.trim() !== "";
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onAnswer(text.trim());
      }}
    >
      <textarea
        aria-label={question.prompt}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={question.placeholder}
        maxLength={question.maxLength}
        rows={3}
        className="display mt-6 w-full resize-none border-b-2 border-night-line bg-transparent pb-2 text-[1.5rem] leading-[1.25] caret-sun placeholder:text-screen-soft/70 focus:border-sun focus:outline-none"
      />
      <button
        type="submit"
        className={button(filled ? "primary" : "quiet", "mt-6 w-full sm:w-auto")}
      >
        {filled ? "Continue" : "Skip this one"}
      </button>
    </form>
  );
}
