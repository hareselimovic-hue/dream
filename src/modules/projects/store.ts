"use client";

import { useSyncExternalStore } from "react";
import type { GoalInput } from "@/modules/goal-intelligence/understand";
import type { Understood } from "@/modules/ai/engine";
import { withGroup } from "@/modules/questionnaire/interview";
import { clearPhoto } from "./photo";
import type { DreamProject } from "./types";

/**
 * Persistence: this browser only. Screens use the functions below and never
 * touch localStorage, so an account-based store can replace it later.
 */
const KEY = "dream.projects.v2";
const OLD_KEY = "dream.projects.v1";

interface State {
  projects: DreamProject[];
  currentId: string | null;
}

const EMPTY: State = { projects: [], currentId: null };
/** Returned while server-rendering and hydrating, so screens can wait. */
const PENDING: State = { projects: [], currentId: null };

let state: State | undefined;
const listeners = new Set<() => void>();

function load(): State {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return migrate();
    const parsed = JSON.parse(raw) as State;
    return Array.isArray(parsed.projects) ? parsed : EMPTY;
  } catch {
    return EMPTY;
  }
}

/**
 * Dreams from the first prototype keep their sentence. Their questions and
 * plans came from the templates we replaced, so those are asked again.
 */
function migrate(): State {
  const raw = window.localStorage.getItem(OLD_KEY);
  if (!raw) return EMPTY;
  const old = JSON.parse(raw) as { projects?: Partial<DreamProject>[] };
  const projects = (old.projects ?? [])
    .filter((p) => p.id && p.goal && !p.isExample)
    .map((p): DreamProject => ({
      id: p.id!, goal: p.goal!, title: p.title ?? p.goal!, locale: "en", isExample: false,
      createdAt: p.createdAt ?? new Date().toISOString(), updatedAt: new Date().toISOString(),
      questions: [], answers: {}, interviewDone: false, done: [], past: [],
    }));
  const next = { projects, currentId: null };
  window.localStorage.setItem(KEY, JSON.stringify(next));
  // Otherwise "delete" would leave a copy behind.
  window.localStorage.removeItem(OLD_KEY);
  return next;
}

function getState(): State {
  return (state ??= load());
}

function setState(next: State) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage is full or blocked. The dream still works until the tab closes.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    state = load();
    notify();
  };
  listeners.add(notify);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

export type CurrentProject =
  | { status: "pending" }
  | { status: "none" }
  | { status: "ready"; project: DreamProject };

export function useCurrentProject(): CurrentProject {
  const snapshot = useSyncExternalStore(subscribe, getState, () => PENDING);
  if (snapshot === PENDING) return { status: "pending" };
  const project = snapshot.projects.find((p) => p.id === snapshot.currentId);
  return project ? { status: "ready", project } : { status: "none" };
}

export function useProjects(): DreamProject[] {
  return useSyncExternalStore(subscribe, getState, () => PENDING).projects;
}

type NewDream = Omit<DreamProject, "id" | "createdAt" | "updatedAt" | "isExample" | "done" | "past">;

/** What we know right after understanding a goal, with the first questions. */
export function freshDream({ goal, locale, domain }: GoalInput, understood: Understood): NewDream {
  const { context, preview } = understood;
  return {
    goal, locale, domain, context, preview, title: context.title, story: undefined, plan: undefined,
    ...withGroup({ questions: [], answers: {}, interviewDone: false }, understood),
  };
}

export function createProject(dream: NewDream, isExample = false) {
  const now = new Date().toISOString();
  const project: DreamProject = {
    ...dream, isExample, done: [], past: [],
    id: crypto.randomUUID?.() ?? `dream-${Date.now()}`,
    createdAt: now,
    updatedAt: now,
  };
  const { projects } = getState();
  setState({
    // Only one example at a time, or the list fills up with copies.
    projects: [project, ...projects.filter((p) => !(isExample && p.isExample))],
    currentId: project.id,
  });
  return project;
}

export function updateProject(id: string, patch: Partial<DreamProject>) {
  const current = getState();
  setState({
    ...current,
    projects: current.projects.map((p) =>
      p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p,
    ),
  });
}

export function openProject(id: string) {
  setState({ ...getState(), currentId: id });
}

export function removeProject(id: string) {
  const { projects, currentId } = getState();
  clearPhoto(id);
  setState({
    projects: projects.filter((p) => p.id !== id),
    currentId: currentId === id ? null : currentId,
  });
}

/** Where to send someone who comes back to a dream. */
export function resumePath(project: DreamProject): string {
  if (!project.context) return "/start?edit=1";
  return project.plan && project.story ? "/my-plan" : "/discover";
}
