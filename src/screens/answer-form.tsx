"use client";

import { useState, type FormEvent } from "react";
import { button } from "@/components/button";
import { useLocale } from "@/i18n/client";
import type { Answer, Question } from "@/modules/questionnaire/types";

const row =
  "flex min-h-14 w-full items-center justify-between gap-4 border-b border-night-line py-3 text-left text-[1.125rem] leading-snug transition-colors hover:border-sun hover:text-sun-bright disabled:opacity-40 disabled:hover:border-night-line disabled:hover:text-screen";
const MAX_TEXT = 200;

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

/** Every question takes a suggested answer, the person's own words, or a skip. */
export function AnswerForm({
  question,
  value,
  disabled,
  onAnswer,
}: {
  question: Question;
  value: Answer | undefined;
  disabled: boolean;
  onAnswer: (answer: Answer) => void;
}) {
  const { discover, ...m } = useLocale().m;
  const many = question.kind === "many";
  const open = question.kind === "text";
  const [picked, setPicked] = useState<string[]>(value?.values ?? []);
  const [text, setText] = useState(value?.text ?? "");
  const [ownOpen, setOwnOpen] = useState(!!value?.text);
  const own = open || ownOpen ? text.trim() : "";
  const full = many && picked.length >= (question.max ?? 6);
  const filled = own !== "" || (many && picked.length > 0);

  function choose(option: string) {
    // Buttons rather than radios: one tap answers and moves on.
    if (!many) return onAnswer({ values: [option] });
    setPicked(picked.includes(option) ? picked.filter((v) => v !== option) : [...picked, option]);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    onAnswer({ values: many ? picked : [], ...(own ? { text: own } : {}) });
  }

  return (
    <form onSubmit={submit}>
      {!open && (
        <ul className="mt-5 border-t border-night-line">
          {question.options.map((option) => {
            const on = picked.includes(option.value);
            return (
              <li key={option.value}>
                <button
                  type="button"
                  aria-pressed={on}
                  disabled={disabled || (full && !on)}
                  onClick={() => choose(option.value)}
                  className={`${row} ${on ? "font-semibold" : ""}`}
                >
                  {option.label}
                  <Tick on={on} />
                </button>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              aria-expanded={ownOpen}
              disabled={disabled}
              onClick={() => setOwnOpen(!ownOpen)}
              className={`${row} text-screen-soft ${ownOpen ? "border-transparent" : ""}`}
            >
              {discover.other}
            </button>
          </li>
        </ul>
      )}
      {(open || ownOpen) && (
        <textarea
          aria-label={open ? question.prompt : discover.otherLabel}
          value={text}
          autoFocus={!open}
          onChange={(event) => setText(event.target.value)}
          placeholder={open ? question.placeholder : discover.otherPlaceholder}
          maxLength={MAX_TEXT}
          rows={open ? 3 : 2}
          className={`display w-full resize-none border-b-2 border-night-line bg-transparent pb-2 text-[1.5rem] leading-[1.25] caret-sun placeholder:text-screen-soft/70 focus:border-sun focus:outline-none ${open ? "mt-6" : "mt-2"}`}
        />
      )}
      {filled || open || many ? (
        <button
          type="submit"
          disabled={disabled}
          className={button(filled ? "primary" : "quiet", "mt-6 w-full sm:w-auto")}
        >
          {filled ? m.continue : m.skip}
        </button>
      ) : (
        <button
          type="submit"
          disabled={disabled}
          className="mt-3 min-h-11 text-[0.9375rem] text-screen-soft underline underline-offset-4 hover:text-screen"
        >
          {m.skip}
        </button>
      )}
    </form>
  );
}
