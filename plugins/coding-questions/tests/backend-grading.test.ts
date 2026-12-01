import assert from "node:assert/strict";
import childProcess from "node:child_process";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { syncBuiltinESMExports } from "node:module";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import type { PluginBackendContext, PluginQuestionGradingContext, PluginQuestionTypeDefinition, JsonValue } from "learnharness-plugin-api";
import { activate } from "../src/backend.ts";
import type { CodingQuestionPayload } from "../src/contract.ts";
import { readTestResult } from "../src/test-result.ts";

type SavedPayload = Omit<CodingQuestionPayload, "modelSolution"> & { modelSolution?: string };

function freeze<T>(value: T): T {
  if (value && typeof value === "object") {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
}

const notRun = { status: "not-run", exitCode: null, stdout: "", stderr: "", stdoutTruncated: false, stderrTruncated: false, message: "No isolated test runner is available." };
const legacyTests = { program: process.execPath, args: ["-"], code: "throw new Error('fixture must not execute');" };

test("public registered grader never executes, records the neutral not-run observation and honors the host signal", async (t) => {
  const dataDirectory = await mkdtemp(path.join(os.tmpdir(), "coding-backend-test-"));
  t.after(() => rm(dataDirectory, { recursive: true, force: true }));
  let grade!: (context: PluginQuestionGradingContext<SavedPayload, string>) => JsonValue | Promise<JsonValue>;
  let disposed = 0;
  const cleanup = activate({
    dataDirectory,
    registerQuestionType(value: PluginQuestionTypeDefinition) { assert.equal(typeof value.gradeAnswer, "function"); grade = value.gradeAnswer!; return () => { disposed++; }; },
    registerProblemType() { return () => { disposed++; }; },
    registerInstructions() { return () => { disposed++; }; },
  } as unknown as PluginBackendContext);
  const spawn = t.mock.method(childProcess, "spawn", () => { assert.fail("Coding submissions must not spawn a process"); });
  syncBuiltinESMExports();
  t.after(() => { t.mock.restoreAll(); syncBuiltinESMExports(); assert.equal(spawn.mock.callCount(), 0); });
  const controller = new AbortController();
  // Existing pending snapshots without a model solution must still grade.
  const payload: SavedPayload = { language: "JavaScript", tests: legacyTests };
  const context: PluginQuestionGradingContext<SavedPayload, string> = {
    chatId: "fixture", questionId: "question-backend", variant: "teach", contractVersion: 1,
    input: freeze({ type: "predict", nodeId: "fixture-node", question: "Implement square", payload }),
    answer: "  function square(x) { return x * x; }  \n\n", signal: controller.signal,
  };
  const withLegacyRecipe = readTestResult(await grade(context));
  assert.deepEqual(withLegacyRecipe, notRun);
  assert.equal(context.answer, "  function square(x) { return x * x; }  \n\n");

  const withoutRecipe = readTestResult(await grade({ ...context, input: { ...context.input, payload: { language: "JavaScript" } } }));
  assert.deepEqual(withoutRecipe, notRun);

  const withSolution = readTestResult(await grade({ ...context, input: { ...context.input, payload: { ...payload, modelSolution: "```js\nthrow new Error('Model solution must never run');\n```" } } }));
  assert.deepEqual(withSolution, notRun);

  const revised = readTestResult(await grade({ ...context, answer: "function square(x) { return x; }" }));
  assert.deepEqual(revised, notRun);

  assert.deepEqual(await readdir(dataDirectory), []);

  controller.abort();
  await assert.rejects(Promise.resolve().then(() => grade(context)), { name: "AbortError" });
  cleanup();
  assert.equal(disposed, 4);
});
