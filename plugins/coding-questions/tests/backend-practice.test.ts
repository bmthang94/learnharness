import assert from "node:assert/strict";
import childProcess from "node:child_process";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import type { PluginBackendContext, PluginProblemProcessingContext, PluginProblemTypeDefinition, JsonValue } from "learnharness-plugin-api";
import { activate } from "../src/backend.ts";
import type { CodingPayload } from "../src/contract.ts";
import { readTestResult } from "../src/test-result.ts";

const notRun = { status: "not-run", exitCode: null, stdout: "", stderr: "", stdoutTruncated: false, stderrTruncated: false, message: "No isolated test runner is available." };

test("practice processor never executes, observes repeated submissions neutrally, keeps thinking/solution separate, and cooperates with cancellation", async (t) => {
  const dataDirectory = await mkdtemp(path.join(os.tmpdir(), "coding-practice-test-"));
  t.after(() => rm(dataDirectory, { recursive: true, force: true }));
  let processSubmission!: (context: PluginProblemProcessingContext<CodingPayload, string>) => JsonValue | Promise<JsonValue>;
  let disposed = 0;
  const cleanup = activate({
    dataDirectory,
    registerQuestionType() { return () => { disposed++; }; },
    registerProblemType(value: PluginProblemTypeDefinition) { processSubmission = value.processSubmission!; return () => { disposed++; }; },
    registerInstructions() { return () => { disposed++; }; },
  } as unknown as PluginBackendContext);
  t.after(() => { if (!disposed) cleanup(); });
  const spawn = t.mock.method(childProcess, "spawn", () => { assert.fail("Coding submissions must not spawn a process"); });
  syncBuiltinESMExports();
  t.after(() => { t.mock.restoreAll(); syncBuiltinESMExports(); assert.equal(spawn.mock.callCount(), 0); });
  const payload: CodingPayload = {
    language: "JavaScript", starterCode: "function square(x) {}",
    tests: { program: process.execPath, args: ["-"], code: "throw new Error('fixture must not execute');" },
  };
  const input = Object.freeze({ statement: "Implement square", mode: "composition" as const, modelSolution: "```js\nthrow Error('PRIVATE_SOLUTION must never run');\n```", payload });
  const controller = new AbortController();
  const context: PluginProblemProcessingContext<CodingPayload, string> = {
    chatId: "fixture", problemId: "practice-same-problem", contractVersion: 1, input,
    submission: "  function square(x) { return x; }  \n\n", thinking: "PRIVATE_THINKING", signal: controller.signal,
  };
  const first = readTestResult(await processSubmission(context));
  assert.deepEqual(first, notRun);
  const revised = "  function square(x) { return x * x; }  \n\n";
  const repeated = readTestResult(await processSubmission({ ...context, submission: revised }));
  assert.deepEqual(repeated, notRun);
  const withoutRecipe = readTestResult(await processSubmission({ ...context, input: { ...input, payload: { language: "JavaScript", starterCode: "function square(x) {}" } } }));
  assert.deepEqual(withoutRecipe, notRun);
  assert.equal(context.thinking, "PRIVATE_THINKING");
  assert.equal(context.submission, "  function square(x) { return x; }  \n\n");
  assert.equal("assessment" in repeated!, false);
  assert.equal("correct" in repeated!, false);
  assert.deepEqual(await readdir(dataDirectory), []);
  controller.abort();
  await assert.rejects(Promise.resolve().then(() => processSubmission(context)), { name: "AbortError" });
  cleanup();
  assert.equal(disposed, 4);
});
