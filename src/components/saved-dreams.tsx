"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { fill } from "@/i18n/fill";
import { useLocale } from "@/i18n/client";
import { openProject, removeProject, resumePath, useProjects } from "@/modules/projects/store";
import { progressOf } from "@/modules/roadmap/progress";

/** Appears on the landing page once this browser has dreams in it. */
export function SavedDreams() {
  const { saved } = useLocale().m;
  const projects = useProjects();
  const router = useRouter();
  const [confirming, setConfirming] = useState<string | null>(null);
  if (projects.length === 0) return null;

  return (
    <section className="shell pt-16 sm:pt-24" aria-labelledby="saved">
      <h2 id="saved" className="display text-[2rem]">
        {saved.title}
      </h2>
      <ul className="mt-5 border-t border-night-line">
        {projects.map((project) => (
          <li
            key={project.id}
            className="flex flex-wrap items-center justify-between gap-x-6 border-b border-night-line py-2"
          >
            <button
              type="button"
              onClick={() => {
                openProject(project.id);
                router.push(resumePath(project));
              }}
              className="min-h-14 flex-1 basis-56 py-2 text-left text-lg hover:text-sun"
            >
              {project.title}
              <span className="block text-[0.9375rem] text-screen-soft">
                {project.isExample
                  ? saved.example
                  : project.plan
                    ? fill(saved.ready, {
                        done: progressOf(project.plan, project.done).reached,
                        total: project.plan.milestones.length,
                      })
                    : saved.unfinished}
              </span>
            </button>
            {confirming === project.id ? (
              <span className="flex">
                <button
                  type="button"
                  autoFocus
                  onClick={() => removeProject(project.id)}
                  className="min-h-11 px-3 font-semibold text-sun"
                >
                  {saved.confirm}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(null)}
                  className="min-h-11 pl-3 text-screen-soft"
                >
                  {saved.keep}
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(project.id)}
                aria-label={fill(saved.removeNamed, { title: project.title })}
                className="min-h-11 pl-3 text-screen-soft hover:text-screen"
              >
                {saved.remove}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
