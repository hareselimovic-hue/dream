import "server-only";

import { spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { EFFORT } from "./anthropic";
import type { TextProvider } from "./text-provider";

/** CLAUDE_CODE_PATH, or the program inside the VS Code extension, or `claude` on the PATH. */
function findClaude(): string {
  if (process.env.CLAUDE_CODE_PATH) return process.env.CLAUDE_CODE_PATH;
  const extensions = join(homedir(), ".vscode", "extensions");
  const versions = existsSync(extensions)
    ? readdirSync(extensions).filter((name) => name.startsWith("anthropic.claude-code-"))
    : [];
  const newestFirst = versions.sort((a, b) => b.localeCompare(a, "en", { numeric: true }));
  const program = process.platform === "win32" ? "claude.exe" : "claude";
  return newestFirst.map((v) => join(extensions, v, "resources", "native-binary", program)).find(existsSync) ?? "claude";
}

const reply = z.object({
  is_error: z.boolean(),
  structured_output: z.unknown(),
  usage: z.object({
    input_tokens: z.number(),
    cache_creation_input_tokens: z.number().default(0),
    cache_read_input_tokens: z.number().default(0),
    output_tokens: z.number(),
  }),
});

/**
 * Claude through Claude Code on the developer's own computer, signed in with
 * their own subscription. For trying things out alone. A subscription may not
 * serve other people, so this refuses to run on a host.
 */
export function claudeCodeTextProvider(model: string): TextProvider {
  if (process.env.VERCEL || process.env.CI) throw new Error("TEXT_PROVIDER=claude-code works only on your own computer");
  return {
    id: "claude-code",
    write: ({ task, schema, system, input, signal }) =>
      new Promise((resolve, reject) => {
        const { $schema: _, ...shape } = z.toJSONSchema(schema);
        const env = { ...process.env };
        // With a key present, Claude Code would bill the API instead.
        delete env.ANTHROPIC_API_KEY;
        delete env.ANTHROPIC_AUTH_TOKEN;
        const child = spawn(
          /* turbopackIgnore: true */ findClaude(),
          [
            "-p", "--output-format", "json", "--model", model, "--effort", EFFORT[task],
            // Text only: no tools, no project files, no settings, nothing saved.
            "--tools", "", "--strict-mcp-config", "--setting-sources", "", "--no-session-persistence",
            "--system-prompt", system, "--json-schema", JSON.stringify(shape),
          ],
          { cwd: tmpdir(), env, signal, windowsHide: true, stdio: ["pipe", "pipe", "ignore"] },
        );
        let out = "";
        child.stdout.setEncoding("utf8").on("data", (chunk: string) => (out += chunk));
        child.on("error", reject);
        child.on("close", () => {
          try {
            const { is_error, structured_output, usage } = reply.parse(JSON.parse(out));
            if (is_error || !structured_output) throw new Error("no usable answer");
            resolve({
              value: structured_output,
              tokensIn: usage.input_tokens + usage.cache_creation_input_tokens + usage.cache_read_input_tokens,
              tokensOut: usage.output_tokens,
            });
          } catch (error) {
            reject(error);
          }
        });
        child.stdin.on("error", () => {});
        child.stdin.end(input);
      }),
  };
}
