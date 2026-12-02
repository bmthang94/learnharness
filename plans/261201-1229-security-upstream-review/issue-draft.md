# Dependency security findings in LearnHarness 0.7.0

## Affected snapshot

LearnHarness 0.7.0 at upstream commit `95bb9171` resolves dependency versions flagged by Socket.

## Dependency findings

The December 1, 2026 Socket CLI scan recorded **16 distinct advisories** across 20 package-level occurrences. Socket classified 1 as Critical, 4 as High, 10 as Moderate and 1 as Low.

| Package version in the upstream lockfile | Finding |
|---|---|
| [shell-quote 1.9.0](https://socket.dev/npm/package/shell-quote/overview/1.9.0) | One Critical command-injection advisory, CVE-2026-102422. |
| [zod 3.25.76](https://socket.dev/npm/package/zod/overview/3.25.76) | One High advisory for memory exhaustion during validation. |
| [es-toolkit 1.51.0](https://socket.dev/npm/package/es-toolkit/overview/1.51.0) | Three advisories affecting compatibility helpers. Socket classified one as High and two as Moderate. |
| [brace-expansion 1.1.18](https://socket.dev/npm/package/brace-expansion/overview/1.1.18), [5.0.9](https://socket.dev/npm/package/brace-expansion/overview/5.0.9) | Three distinct denial-of-service advisories across these versions. Socket classified two as High and one as Moderate. |
| [cross-spawn 7.0.6](https://socket.dev/npm/package/cross-spawn/overview/7.0.6) | The upstream lockfile contains this version. An intermediate Socket scan separately flagged it for CVE-2026-137199, a Critical advisory affecting Windows. |

Hono, its Node adapter and minimatch account for the other eight advisories in the baseline scan. The severity ratings describe the affected packages. Reachability in LearnHarness remains unverified.

## Proposed resolution

Update the affected dependency resolutions and verify the resulting lockfiles through the existing platform CI. [Proposed PR](pr-draft.md)
