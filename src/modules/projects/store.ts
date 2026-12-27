"use client";

import { useSyncExternalStore } from "react";
import type { DreamBrief } from "@/modules/roadmap/types";
import { clearPhoto } from "./photo";
import type { DreamProject } from "./types";

/**
 * Phase 1 persistence: this browser only. Screens use the functions below and
 * never touch localStorage, so Phase 2 can swap in Supabase behind them.
 */
const KEY = "dream.projects.v1";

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
    const parsed = raw ? (JSON.parse(raw) as State) : EMPTY;
    return Array.isArray(parsed.projects) ? parsed : EMPTY;
  } catch {
    return EMPTY;
  }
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

export function createProject(brief: DreamBrief, extra: Partial<DreamProject> = {}) {
  const now = new Date().toISOString();
  const project: DreamProject = {
    ...brief,
    id: crypto.randomUUID?.() ?? `dream-${Date.now()}`,
    createdAt: now,
    updatedAt: now,
    isExample: false,
    doneSteps: [],
    ...extra,
  };
  const { projects } = getState();
  setState({
    // Only one example at a time, or the list fills up with copies.
    projects: [project, ...projects.filter((p) => !(project.isExample && p.isExample))],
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
  return project.blueprint && project.storyboard ? "/blueprint" : "/discover";
}
