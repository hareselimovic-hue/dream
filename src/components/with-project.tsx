"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useCurrentProject } from "@/modules/projects/store";
import type { DreamProject } from "@/modules/projects/types";
import { button } from "./button";
import { Wordmark } from "./wordmark";

type Finished = DreamProject & Required<Pick<DreamProject, "storyboard" | "blueprint">>;

function Nothing({ title, text, href, action }: Record<"title" | "text" | "href" | "action", string>) {
  return (
    <main className="shell flex min-h-svh flex-col">
      <div className="py-2">
        <Wordmark />
      </div>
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

/** Shows its children once there is a dream to work with. */
export function WithProject({ children }: { children: (project: DreamProject) => ReactNode }) {
  const current = useCurrentProject();
  if (current.status === "pending") return <main className="min-h-svh" aria-busy="true" />;
  if (current.status === "none") {
    return (
      <Nothing
        title="There’s no dream here yet."
        text="Start with one sentence about something you want."
        href="/start"
        action="Start with your dream"
      />
    );
  }
  return children(current.project);
}

/** As above, but only once the pictures and the plan exist. */
export function WithResults({ children }: { children: (project: Finished) => ReactNode }) {
  return (
    <WithProject>
      {(project) =>
        project.storyboard && project.blueprint ? (
          children(project as Finished)
        ) : (
          <Nothing
            title="This one isn’t finished."
            text="Answer the remaining questions to see the picture and the plan."
            href="/discover"
            action="Continue"
          />
        )
      }
    </WithProject>
  );
}
