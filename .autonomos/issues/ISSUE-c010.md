## [ISSUE-c010] No test gate runs before a release, and the E2E suite fails under `CI=true`

- **Type:** problem
- **Status:** open
- **Evidence:** `.github/workflows/release.yml` has the `Tests` step commented out, and
  the root `package.json` has no `test` script, so `pnpm test` exits 0 without running
  anything; the suites only run per package (`pnpm --filter @autonomos/core test`,
  `pnpm --filter @autonomos/cli test`). The published 0.10.0 therefore shipped without
  its tests being executed by the pipeline. Running them on a runner today would fail:
  `packages/cli/src/e2e-workflow.test.ts:80` asserts `status` output contains
  `Record loss: none`, but the CLI uses `picocolors`, which enables color when `CI` is
  present in the environment. With `CI=true` the output is
  `Record loss:` + ANSI + `none`, so the assertion misses. Reproduced on `main:ca47243`
  with `CI=true pnpm --filter @autonomos/cli test -- --run` (60 passed, 1 failed) and
  confirmed green with `env -u CI` (Core 150, CLI 61).
- **Impact:** A regression can reach npm and both tags are cut before anyone notices.
  The check that would catch it cannot pass on GitHub-hosted runners, so enabling it
  as-is would turn every release red.
- **Desired outcome:** A single root `test` script that runs every package suite, a
  release workflow that runs it before publishing or promoting a changeset version
  PR, and E2E assertions that are insensitive to color (strip ANSI codes or spawn with
  `NO_COLOR=1`/`FORCE_COLOR=0`) so the suite is identical locally and on a runner.
- **Constraints:** Keep the suite fast; no new external service, and no color behavior
  change for real users in a terminal.
- **Related:** TEST-02, TEST-03; `.github/workflows/release.yml`;
  `packages/cli/src/e2e-workflow.test.ts`; PROTO-1d59 (found during release
  verification).
- **Tasks:** none
