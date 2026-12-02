# fix(deps): address Socket dependency advisories

**Local draft for private maintainer review**

Proposed base is upstream `95bb9171`. Apply the dependency changes from `1f26c643` and `4a419b33` in that order.

## Changes

- Update `concurrently` and `puppeteer-core`, refresh `es-toolkit` and `brace-expansion`, and remove the old transitive Zod 3 resolution. Commit `1f26c643`.
- Resolve `cross-spawn` to `7.1.2` across the existing dependency ranges. Commit `4a419b33`.

Two direct declarations changed by package name. Including transitive resolutions, 17 distinct packages changed across the root and UI Showcase lockfiles.

## Evidence

Socket CLI results for the two scans on 2026-12-01, deduplicated by advisory key.

| Severity | Before | After |
|---|---:|---:|
| Critical | 1 | 0 |
| High | 4 | 0 |
| Moderate | 10 | 7 |
| Low | 1 | 1 |
| **Total** | **16** | **8** |

The counts come from the repository-level Socket CLI exports. The public Socket pages below show each package version.

| Package | Before | After |
|---|---|---|
| `shell-quote` | [1.9.0](https://socket.dev/npm/package/shell-quote/overview/1.9.0) | [1.12.0](https://socket.dev/npm/package/shell-quote/overview/1.12.0) |
| `cross-spawn` | [7.0.6](https://socket.dev/npm/package/cross-spawn/overview/7.0.6) | [7.1.2](https://socket.dev/npm/package/cross-spawn/overview/7.1.2) |
| `zod` | [3.25.76](https://socket.dev/npm/package/zod/overview/3.25.76) | [4.6.7](https://socket.dev/npm/package/zod/overview/4.6.7) |
| `es-toolkit` | [1.51.0](https://socket.dev/npm/package/es-toolkit/overview/1.51.0) | [1.53.2](https://socket.dev/npm/package/es-toolkit/overview/1.53.2) |
| `brace-expansion` | [1.1.18](https://socket.dev/npm/package/brace-expansion/overview/1.1.18), [1.1.21](https://socket.dev/npm/package/brace-expansion/overview/1.1.21), [2.1.7](https://socket.dev/npm/package/brace-expansion/overview/2.1.7), [5.0.9](https://socket.dev/npm/package/brace-expansion/overview/5.0.9) | [1.1.22](https://socket.dev/npm/package/brace-expansion/overview/1.1.22), [2.1.8](https://socket.dev/npm/package/brace-expansion/overview/2.1.8), [5.0.13](https://socket.dev/npm/package/brace-expansion/overview/5.0.13) |

The Puppeteer update removed transitive `zod@3.25.76`. The updated dependency tree retains `4.6.7`.

The intermediate scan flagged `cross-spawn@7.0.6` as Critical. The updated scan includes `7.1.2` and no longer lists that advisory.

## Validation

- [x] On the local checkout with the updated lockfiles, 147 focused application tests and 29 UI Showcase unit tests passed.
- [x] The local checkout built successfully with two Turbopack tracing warnings.
- [ ] Run full platform CI on the proposed branch, including Windows packaging checks.

[Private issue draft](issue-draft.md)
