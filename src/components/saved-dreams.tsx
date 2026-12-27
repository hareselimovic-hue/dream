"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { openProject, removeProject, resumePath, useProjects } from "@/modules/projects/store";

/** Appears on the landing page once this browser has dreams in it. */
export function SavedDreams() {
  const projects = useProjects();
  const router = useRouter();
  const [confirming, setConfirming] = useState<string | null>(null);
  if (projects.length === 0) return null;

  return (
    <section className="shell pt-16 sm:pt-24" aria-labelledby="saved">
      <h2 id="saved" className="display text-[2rem]">
        Pick up where you left off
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
                  ? "Example"
                  : project.blueprint
                    ? "Vision and Blueprint ready"
                    : "Questions not finished"}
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
                  Delete it
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(null)}
                  className="min-h-11 pl-3 text-screen-soft"
                >
                  Keep it
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(project.id)}
                aria-label={`Delete ${project.title}`}
                className="min-h-11 pl-3 text-screen-soft hover:text-screen"
              >
                Delete
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
