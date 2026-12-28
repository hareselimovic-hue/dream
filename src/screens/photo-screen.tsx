"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { button } from "@/components/button";
import { WithProject } from "@/components/with-project";
import { TopBar } from "@/components/top-bar";
import { useLocale } from "@/i18n/client";
import {
  ACCEPTED_TYPES,
  clearPhoto,
  PhotoError,
  preparePhoto,
  savePhoto,
  usePhoto,
} from "@/modules/projects/photo";
import type { DreamProject } from "@/modules/projects/types";

export function PhotoScreen() {
  return <WithProject>{(project) => <Photo key={project.id} project={project} />}</WithProject>;
}

function Photo({ project }: { project: DreamProject }) {
  const router = useRouter();
  const m = useLocale().m.photo;
  const input = useRef<HTMLInputElement>(null);
  const saved = usePhoto(project.id);
  const [draft, setDraft] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [problem, setProblem] = useState<"wrongType" | "tooBig" | "broken" | null>(null);
  const photo = draft ?? saved;
  const consented = agreed || (saved !== null && draft === null);

  async function choose(file: File | undefined) {
    if (!file) return;
    setProblem(null);
    try {
      setDraft(await preparePhoto(file));
      setAgreed(false);
    } catch (error) {
      setProblem(error instanceof PhotoError ? error.code : "broken");
    }
  }

  function remove() {
    clearPhoto(project.id);
    setDraft(null);
    setAgreed(false);
  }

  function withPhoto() {
    if (draft) savePhoto(project.id, draft);
    router.push("/creating");
  }

  function withoutPhoto() {
    remove();
    router.push("/creating");
  }

  return (
    <main className="shell flex min-h-svh flex-col">
      <TopBar>
        <Link href="/discover" className="flex min-h-11 items-center px-2 text-[0.9375rem] text-screen-soft hover:text-screen">
          {m.backToQuestions}
        </Link>
      </TopBar>

      <div className="my-auto grid w-full gap-8 py-8 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <h1 className="display text-[clamp(2.5rem,9vw,4.5rem)]">
            {m.title}
          </h1>
          <p className="mt-4 max-w-md text-screen-soft">
            {m.text}
          </p>
        </div>

        <div className="w-full max-w-md lg:justify-self-end">
          <input
            ref={input}
            id="photo"
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            className="sr-only"
            tabIndex={-1}
            aria-label={m.inputLabel}
            onChange={(event) => {
              void choose(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
          {photo ? (
            <>
              {/* A local data URL: next/image can't optimise it and shouldn't see it. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo}
                alt={m.alt}
                className="max-h-[42svh] w-full rounded-screen object-cover"
              />
              <div className="mt-2 flex gap-6 text-[0.9375rem]">
                <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => input.current?.click()}>
                  {m.another}
                </button>
                <button type="button" className="min-h-11 underline underline-offset-4" onClick={remove}>
                  {m.remove}
                </button>
              </div>
              <label className="mt-3 flex cursor-pointer gap-3">
                <input
                  type="checkbox"
                  checked={consented}
                  onChange={(event) => {
                    setAgreed(event.target.checked);
                    // Taking consent back also takes the stored copy back.
                    if (!event.target.checked && saved) {
                      setDraft(photo);
                      clearPhoto(project.id);
                    }
                  }}
                  className="mt-1 size-5 shrink-0 accent-sun"
                />
                <span>{m.consent}</span>
              </label>
            </>
          ) : (
            <button
              type="button"
              onClick={() => input.current?.click()}
              className="flex aspect-4/3 w-full flex-col items-center justify-center gap-2 rounded-screen border-2 border-dashed border-night-line px-6 text-center hover:border-sun"
            >
              <span className="text-lg font-semibold">{m.choose}</span>
              <span className="text-[0.9375rem] text-screen-soft">{m.formats}</span>
            </button>
          )}
          <p role="alert" className="mt-3 text-sun-bright empty:hidden">
            {problem && m[problem]}
          </p>
          <p className="mt-4 text-[0.9375rem] text-screen-soft">
            {m.privacy}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            {photo && (
              <button type="button" disabled={!consented} onClick={withPhoto} className={button()}>
                {m.with}
              </button>
            )}
            <button
              type="button"
              onClick={withoutPhoto}
              className={button(photo ? "quiet" : "primary")}
            >
              {m.without}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
