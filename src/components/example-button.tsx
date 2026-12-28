"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLocale } from "@/i18n/client";
import { api } from "@/modules/projects/api";
import { EXAMPLE } from "@/modules/projects/example";
import { createProject } from "@/modules/projects/store";
import { button } from "./button";

export function ExampleButton() {
  const { locale, m } = useLocale();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "loading" | "failed">("idle");

  async function open() {
    setState("loading");
    try {
      const example = EXAMPLE[locale];
      const result = await api.rebuild(example);
      if (result.status !== "ok" || !result.story || !result.plan) throw new Error("incomplete example");
      const { context, preview, questions, interviewDone, story, plan } = result;
      createProject(
        { ...example, title: context.title, context, preview, questions, interviewDone, story, plan },
        true,
      );
      router.push("/my-dream");
    } catch {
      setState("failed");
    }
  }

  return (
    <div>
      <button type="button" onClick={open} disabled={state === "loading"} className={button("quiet", "w-full")}>
        {state === "loading" ? m.landing.exampleLoading : m.landing.example}
      </button>
      <p role="status" className="text-[0.9375rem] empty:hidden">
        {state === "failed" ? m.landing.exampleFailed : ""}
      </p>
    </div>
  );
}
