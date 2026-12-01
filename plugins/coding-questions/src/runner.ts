import type { CodingTestResult } from "./test-result.ts";

/** There is no isolated runner yet. Never fall back to executing on the host. */
export function testsNotRun(signal: AbortSignal): CodingTestResult {
  signal.throwIfAborted();
  return {
    status: "not-run",
    exitCode: null,
    stdout: "",
    stderr: "",
    stdoutTruncated: false,
    stderrTruncated: false,
    message: "No isolated test runner is available.",
  };
}
