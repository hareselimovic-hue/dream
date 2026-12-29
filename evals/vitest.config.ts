import { defineConfig } from "vitest/config";
import base from "../vitest.config";

/** Calls a real model, so it's never part of `npm test`. */
export default defineConfig({
  ...base,
  test: { include: ["evals/*.eval.ts"], testTimeout: 400_000, maxConcurrency: 4 },
});
