"use client";

import { useSyncExternalStore } from "react";

/**
 * Personal photos. They stay in this tab's sessionStorage: never uploaded,
 * and gone when the tab closes. There is deliberately no network code here.
 */
const key = (projectId: string) => `dream.photo.${projectId}`;
const MAX_SIDE = 1080;
export const MAX_FILE_BYTES = 15 * 1024 * 1024;
export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const listeners = new Set<() => void>();
/** Used when sessionStorage is full or blocked. */
const memory = new Map<string, string>();

/** The code is a key in the "photo" part of the dictionaries. */
export class PhotoError extends Error {
  constructor(readonly code: "wrongType" | "tooBig" | "broken") {
    super(code);
  }
}

/** Shrinks the photo and re-encodes it, which also strips location metadata. */
export async function preparePhoto(file: File): Promise<string> {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new PhotoError("wrongType");
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new PhotoError("tooBig");
  }
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new PhotoError("broken");
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

export function savePhoto(projectId: string, dataUrl: string) {
  memory.set(projectId, dataUrl);
  try {
    window.sessionStorage.setItem(key(projectId), dataUrl);
  } catch {
    // Kept in memory for this visit.
  }
  listeners.forEach((notify) => notify());
}

export function clearPhoto(projectId: string) {
  memory.delete(projectId);
  try {
    window.sessionStorage.removeItem(key(projectId));
  } catch {
    // Nothing was stored.
  }
  listeners.forEach((notify) => notify());
}

function readPhoto(projectId: string): string | null {
  const cached = memory.get(projectId);
  if (cached) return cached;
  try {
    const stored = window.sessionStorage.getItem(key(projectId));
    if (stored) memory.set(projectId, stored);
    return stored;
  } catch {
    return null;
  }
}

/** A saved photo always has consent: the photo screen saves only after it. */
export function usePhoto(projectId: string): string | null {
  return useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    () => readPhoto(projectId),
    () => null,
  );
}
