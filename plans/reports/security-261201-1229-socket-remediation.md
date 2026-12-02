# LearnHarness security remediation evidence

Two existing Socket scans were retrieved with `socket scan view <id> --json`. The earlier scan came from the original review and the updated scan includes the `cross-spawn@7.1.2` resolution. The intermediate CLI export was retained separately and still contained `7.0.6`.

| Socket measure | Earlier scan | Intermediate export | Updated scan |
|---|---:|---:|---:|
| Package records | 1,356 | 1,351 | 1,351 |
| Advisory occurrences on package records | 20 | 10 | 9 |
| Distinct advisories | 16 | 9 | 8 |
| Critical distinct advisories | 1 | 1 | 0 |
| High distinct advisories | 4 | 0 | 0 |
| Moderate distinct advisories | 10 | 7 | 7 |
| Low distinct advisories | 1 | 1 | 1 |

Counts include Socket alert types containing `CVE`, including alerts with GHSA IDs only. Distinct counts deduplicate by Socket alert key. The intermediate Critical was `cross-spawn@7.0.6`; the earlier Critical was `shell-quote@1.9.0`. The source scans are private. The tables reproduce the relevant counts and resolutions for review.

| Package | Before | After | Distinct advisory IDs removed |
|---|---|---|---|
| `shell-quote` | [1.9.0](https://socket.dev/npm/package/shell-quote/overview/1.9.0) | [1.12.0](https://socket.dev/npm/package/shell-quote/overview/1.12.0) | GHSA-pqg4-j6r4-53mv |
| `cross-spawn` | [7.0.6](https://socket.dev/npm/package/cross-spawn/overview/7.0.6) | [7.1.2](https://socket.dev/npm/package/cross-spawn/overview/7.1.2) | GHSA-ghv9-86vm-4v8m, observed in the intermediate scan |
| `zod` | [3.25.76](https://socket.dev/npm/package/zod/overview/3.25.76) | [4.6.7](https://socket.dev/npm/package/zod/overview/4.6.7) | GHSA-mrhx-c7xc-m3w5 |
| `es-toolkit` | [1.51.0](https://socket.dev/npm/package/es-toolkit/overview/1.51.0) | [1.53.2](https://socket.dev/npm/package/es-toolkit/overview/1.53.2) | GHSA-2h47-xrv3-xpjm, GHSA-hmqc-2jxx-4392, GHSA-mc5p-3gj7-h877 |
| `brace-expansion` | [1.1.18](https://socket.dev/npm/package/brace-expansion/overview/1.1.18), [1.1.21](https://socket.dev/npm/package/brace-expansion/overview/1.1.21), [2.1.7](https://socket.dev/npm/package/brace-expansion/overview/2.1.7), [5.0.9](https://socket.dev/npm/package/brace-expansion/overview/5.0.9) | [1.1.22](https://socket.dev/npm/package/brace-expansion/overview/1.1.22), [2.1.8](https://socket.dev/npm/package/brace-expansion/overview/2.1.8), [5.0.13](https://socket.dev/npm/package/brace-expansion/overview/5.0.13) | GHSA-6j4f-fj2g-mc7p, GHSA-qhr7-859c-m2p7, GHSA-q2hr-2g5m-vwhr |

The repository audit independently recorded 10 Moderate npm audit package entries at the root, including 2 production entries. Each of the five plugin lockfiles returned 0. npm counts affected packages and their parents. Socket's distinct-advisory counts use a different unit. The remaining Socket advisories concern Hono, its Node adapter and minimatch.

The source review recorded the coding-questions runner removal at `b7101c6d`. The initial audit found an older generated local bundle. A subsequent production build replaced it, and the rebuilt bundle carried the `not-run` behavior with no legacy process import. [Original audit and verification scope](security-261201-1140-full-project.md)

The proposed changes span `b7101c6d`, `1f26c643` and `4a419b33` on top of upstream `95bb9171`. Validation includes 96 focused security/regression checks, a later set of 147 application tests and 29 plugin unit tests, and a successful local production build. The test sets overlap and should be cited separately.

## Open verification

Full platform CI and inspection of the distributed desktop artifact remain pending. Other findings from the original audit are outside the proposed changes. LearnHarness requests private reporting for vulnerabilities. [Security policy](https://github.com/amosblomqvist/learnharness/blob/main/SECURITY.md)
