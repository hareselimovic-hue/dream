import { spawn } from "node:child_process";
import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { claudeCodeTextProvider } from "@/modules/ai/claude-code";
import { fixLetters, fixLettersIn } from "@/modules/ai/letters";

// The program itself is never started here.
vi.mock("node:child_process", () => ({ spawn: vi.fn() }));

const usage = { input_tokens: 5, cache_creation_input_tokens: 2, cache_read_input_tokens: 3, output_tokens: 7 };
const request = { task: "plan" as const, schema: z.object({ word: z.string() }), system: "s", input: "goal", signal: new AbortController().signal };

function programPrints(text: string) {
  vi.mocked(spawn).mockImplementation((() => {
    const child = Object.assign(new EventEmitter(), { stdin: new PassThrough(), stdout: new PassThrough() });
    child.stdout.on("end", () => child.emit("close", 0));
    child.stdout.end(text);
    return child;
  }) as never);
}

beforeEach(() => {
  vi.stubEnv("VERCEL", "");
  vi.stubEnv("CI", "");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.mocked(spawn).mockReset();
});

describe("Claude Code on your own computer", () => {
  it("refuses to run on a host", () => {
    vi.stubEnv("VERCEL", "1");
    expect(() => claudeCodeTextProvider("m")).toThrow(/only on your own computer/);
  });

  it("never passes an API key on, gives no tools, and reads the answer", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
    vi.stubEnv("ANTHROPIC_AUTH_TOKEN", "test-token");
    programPrints(JSON.stringify({ is_error: false, structured_output: { word: "da" }, usage }));
    expect(await claudeCodeTextProvider("m").write(request)).toEqual({ value: { word: "da" }, tokensIn: 10, tokensOut: 7 });
    const [, args, options] = vi.mocked(spawn).mock.calls[0];
    expect(options.env).not.toHaveProperty("ANTHROPIC_API_KEY");
    expect(options.env).not.toHaveProperty("ANTHROPIC_AUTH_TOKEN");
    expect(args[args.indexOf("--tools") + 1]).toBe("");
    expect(args).not.toContain("goal");
  });

  it.each([["an error", JSON.stringify({ is_error: true, usage })], ["nonsense", "limit reached"], ["nothing", ""]])(
    "rejects when the program prints %s", async (_, text) => {
      programPrints(text);
      await expect(claudeCodeTextProvider("m").write(request)).rejects.toThrow();
    });
});

describe("letters from related languages", () => {
  it("fixes single wrong letters", () => {
    expect(fixLetters("Prolazиš kroz cilj i možeś dalje")).toBe("Prolaziš kroz cilj i možeš dalje");
    expect(fixLettersIn({ a: ["možeś", 3, null] }, "")).toEqual({ a: ["možeš", 3, null] });
  });

  it("leaves foreign words alone when they belong there", () => {
    expect(fixLetters("Nauči „спасибо“ i „Può ripetere?“")).toBe("Nauči „спасибо“ i „Può ripetere?“");
    expect(fixLetters("Skąd jesteś?", "Želim naučiti poljski")).toBe("Skąd jesteś?");
  });
});
