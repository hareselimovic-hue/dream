"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { EXAMPLE_BRIEF } from "@/modules/projects/example";
import { generateDream } from "@/modules/projects/generate";
import { createProject } from "@/modules/projects/store";
import { button } from "./button";

export function ExampleButton() {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "loading" | "failed">("idle");

  async function open() {
    setState("loading");
    try {
      const results = await generateDream(EXAMPLE_BRIEF);
      createProject(EXAMPLE_BRIEF, { ...results, isExample: true });
      router.push("/vision");
    } catch {
      setState("failed");
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={open}
        disabled={state === "loading"}
        className={button("quiet", "w-full")}
      >
        {state === "loading" ? "Opening the example" : "See an example"}
      </button>
      <p role="status" className="text-[0.9375rem] empty:hidden">
        {state === "failed" ? "The example didn’t open. Try again." : ""}
      </p>
    </div>
  );
}
