import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import Anthropic from "@anthropic-ai/sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { anthropicTextProvider } from "@/modules/ai/anthropic";
import { takeCall } from "@/modules/ai/budget";
import * as engine from "@/modules/ai/engine";
import * as registry from "@/modules/ai/registry";
import { RefusedError, type TextRequest } from "@/modules/ai/text-provider";
import { dream } from "./helpers";

// No test here talks to a real model. Providers are stubs, and the SDK is
// pointed at a server inside this file.

const goal = "Želim naučiti svirati harmoniku.";
const base = dream(goal);
let logged: string[];

/** Puts a stand-in for the model in place. Each call takes the next reply. */
function model(...replies: (unknown | Error)[]) {
  const calls: TextRequest<z.ZodType>[] = [];
  vi.spyOn(registry, "getTextProvider").mockReturnValue({
    id: "stub",
    write: async (request) => {
      calls.push(request);
      const reply = replies[Math.min(calls.length, replies.length) - 1];
      if (reply instanceof Error) throw reply;
      return { value: reply, tokensIn: 10, tokensOut: 20 };
    },
  });
  return calls;
}

beforeEach(() => {
  vi.stubEnv("TEXT_PROVIDER", "");
  vi.stubEnv("IMAGE_PROVIDER", "");
  logged = [];
  vi.spyOn(console, "info").mockImplementation((line: string) => void logged.push(line));
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const question = { id: "level", label: "Nivo", prompt: "Gdje si sada?", hint: "", kind: "one", placeholder: "", options: [{ value: "a", label: "Početak" }, { value: "b", label: "Sredina" }] };
const understanding = {
  title: "Svirati harmoniku", summary: "Želiš svirati harmoniku.", intent: "learn_instrument", domains: ["education"],
  ambiguous: false, safety: [], questions: [question], done: false,
};

describe("engine with a model", () => {
  it("uses no model unless one is switched on", async () => {
    expect(registry.getTextProvider()).toBeNull();
    const result = await engine.understand({ goal, locale: "bs" });
    expect(result).toMatchObject({ status: "ok", context: { source: "rules" } });
    vi.stubEnv("TEXT_PROVIDER", "typo");
    expect(() => registry.getTextProvider()).toThrow(/not a known provider/);
  });

  it("accepts a good answer and marks it as AI", async () => {
    const calls = model(understanding);
    const result = await engine.understand({ goal, locale: "bs" });
    expect(result).toMatchObject({ status: "ok", context: { source: "ai", title: "Svirati harmoniku" }, questions: [{ id: "level" }] });
    expect(calls).toHaveLength(1);
    expect(calls[0].system).toMatch(/Bosnian/);
  });

  it("tries once more after a bad answer", async () => {
    const calls = model({ nonsense: true }, understanding);
    expect(await engine.understand({ goal, locale: "bs" })).toMatchObject({ context: { source: "ai" } });
    expect(calls).toHaveLength(2);
  });

  it.each([
    ["is unavailable", new Error("503")],
    ["times out", new DOMException("late", "TimeoutError")],
    ["answers nonsense", { questions: "no" }],
    ["makes promises", { ...understanding, summary: "Uspjeh garantovan uspjeh, sigurno ćeš uspjeti." }],
  ])("falls back to relevant built-in questions when the model %s", async (_, reply) => {
    const calls = model(reply);
    const result = await engine.understand({ goal, locale: "bs" });
    expect(calls).toHaveLength(2);
    expect(result).toMatchObject({ status: "ok", context: { source: "rules", intent: "learn_instrument" } });
  });

  it("doesn't argue with a refusal", async () => {
    const calls = model(new RefusedError("refusal"));
    expect(await engine.understand({ goal, locale: "bs" })).toMatchObject({ context: { source: "rules" } });
    expect(calls).toHaveLength(1);
  });

  it("never sends a crisis to a model", async () => {
    const calls = model(understanding);
    expect(await engine.understand({ goal: "Želim umrijeti", locale: "bs" })).toEqual({ status: "support" });
    const typed = [{ id: "moment", label: "m", question: "q", said: "x", values: [], text: "želim da se ubijem" }];
    expect(await engine.writePlan(base.context, typed)).toEqual({ status: "support" });
    expect(calls).toHaveLength(0);
  });

  it("labels fallback plans and stories as built-in, and accepts good AI ones", async () => {
    model(new Error("down"));
    expect(await engine.writePlan(base.context, [])).toMatchObject({ plan: { source: "rules" } });
    expect(await engine.writeStory(base.context, [])).toMatchObject({ story: { source: "rules" } });
    model(base.plan);
    expect(await engine.writePlan(base.context, [])).toMatchObject({ plan: { source: "ai" } });
  });

  it("shows light, not an unrelated photo, when a model names one we didn't offer", async () => {
    const { title, narrative, direction, scenes } = base.story.body;
    model({ title, narrative, direction, scenes: scenes.map((s) => ({ ...s, sample: "sav-2" })) });
    const result = await engine.writeStory(base.context, []);
    if (result.status !== "ok") throw new Error();
    expect(result.story.source).toBe("ai");
    expect(result.story.scenes.every((s) => s.image.kind === "none")).toBe(true);
  });

  it("logs cost and outcome, never what someone wrote", async () => {
    model(new Error(`quoted: ${goal}`), understanding);
    await engine.understand({ goal, locale: "bs" });
    expect(logged).toHaveLength(2);
    expect(logged[1]).toContain('"out":20');
    expect(logged.join()).not.toMatch(/harmonik/i);
  });

  it("stops at the daily limit", () => {
    vi.stubEnv("AI_DAILY_CALLS", "2");
    const day = new Date("2031-01-01");
    expect([takeCall(day), takeCall(day), takeCall(day)]).toEqual([true, true, false]);
    expect(takeCall(new Date("2031-01-02"))).toBe(true);
  });
});

describe("Claude adapter, against a local stand-in for the API", () => {
  let server: Server;
  let reply: { stop_reason: string; text: string } | "hang";
  let sent: Record<string, unknown>;
  const schema = z.object({ word: z.string() });
  const ask = (signal = AbortSignal.timeout(5000)) => {
    const baseURL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    const client = new Anthropic({ apiKey: "test", baseURL, maxRetries: 0 });
    return anthropicTextProvider("claude-opus-5-6", client).write({ task: "plan", schema, system: "s", input: "i", signal });
  };

  beforeEach(async () => {
    server = createServer((request, response) => {
      let body = "";
      request.on("data", (chunk) => (body += chunk)).on("end", () => {
        sent = JSON.parse(body);
        if (reply === "hang") return;
        response.setHeader("content-type", "application/json").end(JSON.stringify({
          id: "msg_1", type: "message", role: "assistant", model: "claude-opus-5-6", stop_sequence: null,
          stop_reason: reply.stop_reason, content: reply.text ? [{ type: "text", text: reply.text }] : [],
          usage: { input_tokens: 7, output_tokens: 3 },
        }));
      });
    });
    await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
  });
  afterEach(() => void (server.closeAllConnections(), server.close()));

  it("sends one structured request and reads the answer", async () => {
    reply = { stop_reason: "end_turn", text: '{"word":"da"}' };
    expect(await ask()).toEqual({ value: { word: "da" }, tokensIn: 7, tokensOut: 3 });
    expect(sent).toMatchObject({ model: "claude-opus-5-6", output_config: { effort: "medium", format: { type: "json_schema" } }, fallbacks: "default" });
  });
  it("reports a refusal, a cut-off answer, broken JSON and a timeout", async () => {
    reply = { stop_reason: "refusal", text: "" };
    await expect(ask()).rejects.toBeInstanceOf(RefusedError);
    reply = { stop_reason: "max_tokens", text: '{"word":"da"}' };
    await expect(ask()).rejects.toThrow(/max_tokens/);
    reply = { stop_reason: "end_turn", text: '{"word":' };
    await expect(ask()).rejects.toThrow();
    reply = "hang";
    await expect(ask(AbortSignal.timeout(100))).rejects.toThrow();
  });
});
