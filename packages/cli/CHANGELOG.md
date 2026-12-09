# @autonomos/cli

## 0.10.3

### Patch Changes

- [#39](https://github.com/saoudi-h/autonomos/pull/39) [`ebe4ee2`](https://github.com/saoudi-h/autonomos/commit/ebe4ee2ff2db69cd9f54523ae4343a5f91471d2d) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Fix format-5 `close` generating one `../` too many in relocated worklog links (links now resolve from the open-record file's own directory), and document in the protocol that the latest published CLI must be installed before `update`/`migrate`, since an older CLI refreshes artifacts to its own older protocol. Protocol `0.10.3-alpha`.

- Updated dependencies [[`ebe4ee2`](https://github.com/saoudi-h/autonomos/commit/ebe4ee2ff2db69cd9f54523ae4343a5f91471d2d)]:
    - @autonomos/core@0.10.3

## 0.10.2

### Patch Changes

- [#37](https://github.com/saoudi-h/autonomos/pull/37) [`3876d54`](https://github.com/saoudi-h/autonomos/commit/3876d54816a61ba40c95cc1a1ed58d65bd8ea971) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Fix `autonomos close` in artifact format 5 leaving the closed record's line behind in the legacy `TASKS.md`/`ISSUES.md` registry. The legacy copy is now removed with the record, so the closed record exists only under `archive/closed/` and strict status stays clean without hand cleanup.

- Updated dependencies [[`3876d54`](https://github.com/saoudi-h/autonomos/commit/3876d54816a61ba40c95cc1a1ed58d65bd8ea971)]:
    - @autonomos/core@0.10.2

## 0.10.1

### Patch Changes

- [#33](https://github.com/saoudi-h/autonomos/pull/33) [`ddfc790`](https://github.com/saoudi-h/autonomos/commit/ddfc790032a260ca3a3e0d21a992b0e73ee70049) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Fix `init` writing the legacy registry layout while declaring artifact format 5: the bootstrap task is now created as `.autonomos/tasks/INIT-01.md`. `status` reports open records that still live only in `TASKS.md`/`ISSUES.md` (run `autonomos migrate`), and the protocol File Map now describes the format-5 layout. Protocol `0.10.1-alpha`.

- Updated dependencies [[`ddfc790`](https://github.com/saoudi-h/autonomos/commit/ddfc790032a260ca3a3e0d21a992b0e73ee70049)]:
    - @autonomos/core@0.10.1

## 0.9.0

### Minor Changes

- [#29](https://github.com/saoudi-h/autonomos/pull/29) [`ceffad1`](https://github.com/saoudi-h/autonomos/commit/ceffad14c82fe285399aff508bb6856429c5bea4) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Ship protocol 0.9.0-alpha with a project-owned PERSONA.md, captured writing preferences, and resumable agent migrations for upgrading projects.

### Patch Changes

- Updated dependencies [[`ceffad1`](https://github.com/saoudi-h/autonomos/commit/ceffad14c82fe285399aff508bb6856429c5bea4)]:
    - @autonomos/core@0.9.0

## 0.8.5

### Patch Changes

- [#26](https://github.com/saoudi-h/autonomos/pull/26) [`116f7fb`](https://github.com/saoudi-h/autonomos/commit/116f7fb57d4bbbd187ee0bc6c0ff6c9d905f7776) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Context-budget findings are agent work: `migrate` next steps and the reconcile workflow no longer suggest escalating them to the owner; a finding the task cannot finish becomes an open task saying what remains.

    `status` also counts a `close` into an existing same-day group as recorded work (it adds no new heading).

- Updated dependencies [[`116f7fb`](https://github.com/saoudi-h/autonomos/commit/116f7fb57d4bbbd187ee0bc6c0ff6c9d905f7776)]:
    - @autonomos/core@0.8.5

## 0.8.4

### Patch Changes

- [#24](https://github.com/saoudi-h/autonomos/pull/24) [`59a7818`](https://github.com/saoudi-h/autonomos/commit/59a78181303f0a7b7407a2e726e49827d48ef944) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Record loss counts text kept in an archived record with the same ID or a worklog named for that ID, and no longer treats an untracked moved file as new text, so `status` gives the same verdict before and after commit. `migrate` prints every follow-up ID and `status --history` lists closed records that still mention unfinished work. Next steps say to mark the task `[x]` before `close` and to track findings that need an owner decision in an open task.

- Updated dependencies [[`59a7818`](https://github.com/saoudi-h/autonomos/commit/59a78181303f0a7b7407a2e726e49827d48ef944)]:
    - @autonomos/core@0.8.4

## 0.8.3

### Patch Changes

- [#22](https://github.com/saoudi-h/autonomos/pull/22) [`a7a9644`](https://github.com/saoudi-h/autonomos/commit/a7a9644e2f7ef77fa2de9d66014cde0a7a05081d) Thanks [@saoudi-h](https://github.com/saoudi-h)! - `migrate` ends with numbered next steps (follow-ups, remaining findings to resolve with `/reconcile` in the same task, recording the upgrade, `status --strict`). `status` notes a change since `HEAD` (or `--since <rev>`) that adds or moves no task, writes no worklog and closes nothing.

- Updated dependencies [[`a7a9644`](https://github.com/saoudi-h/autonomos/commit/a7a9644e2f7ef77fa2de9d66014cde0a7a05081d)]:
    - @autonomos/core@0.8.3

## 0.8.2

### Patch Changes

- [#20](https://github.com/saoudi-h/autonomos/pull/20) [`051d95a`](https://github.com/saoudi-h/autonomos/commit/051d95ad8d0efef5e0eaf25480c5ba9b01171426) Thanks [@saoudi-h](https://github.com/saoudi-h)! - `status` reports tasks and issues removed or shortened since `HEAD` (or `--since <rev>`) whose content lands neither in the change nor in the files they link to; `--strict` fails on them. Workflows say a clean status checks structure, not completion, and never to delete content to satisfy a finding. `migrate` recognizes reworded archive index lines, no longer prints "format 2 to 2", and shows the linked-worktree note only when upgrading.

- Updated dependencies [[`051d95a`](https://github.com/saoudi-h/autonomos/commit/051d95ad8d0efef5e0eaf25480c5ba9b01171426)]:
    - @autonomos/core@0.8.2

## 0.8.1

### Patch Changes

- [#17](https://github.com/saoudi-h/autonomos/pull/17) [`cee0646`](https://github.com/saoudi-h/autonomos/commit/cee0646d1db2b757ccab6bbdc5f53f4cb26820d1) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Close the gaps found when agents migrated real projects to format 2: `migrate` moves checked items without an ID tag, keeps git-ignored worklogs ignored, quarantines legacy worklogs merged in later from other checkouts and lists closed records that still mention unfinished work; `close` groups same-day closures under one `Closed <date>` heading instead of appending under the last migration batch; workflows tell agents to use the project's own CLI and to proceed on delegated plans.

- Updated dependencies [[`cee0646`](https://github.com/saoudi-h/autonomos/commit/cee0646d1db2b757ccab6bbdc5f53f4cb26820d1)]:
    - @autonomos/core@0.8.1

## 0.8.0

### Minor Changes

- [#15](https://github.com/saoudi-h/autonomos/pull/15) [`c584df4`](https://github.com/saoudi-h/autonomos/commit/c584df4bb36e91f81cf721fbce480dc4fa83044a) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Introduce Protocol v0.8.0-alpha and artifact format 2 (SPEC-004): startup context
  follows open work instead of project age.
    - `TASKS.md` and `ISSUES.md` keep open work only; `autonomos close <ID>` moves
      finished tasks (adding `Completed:`) and resolved/declined issues intact to
      `.autonomos/archive/closed/`, repairing links. `--abandoned` closes unfinished work.
    - `/crystallize` prescribes a fixed, bounded worklog shape (Outcome, Decisions,
      Validation, Open) and forbids modelling on existing worklogs; `AGENT.md` admission
      adds a cost criterion and size budgets; task entries are one line.
    - `autonomos status` reports context-budget findings (advisory, `--strict` fails);
      `/session` surfaces them and `/reconcile` resolves them.
    - `autonomos migrate [--dry-run]` upgrades format 1 → 2 without deleting content:
      closes finished records, moves legacy worklogs to `archive/worklogs-format-1/`,
      repairs Markdown references across the project and records `artifactFormat`.
      `update` points to it. Breaking: `generateWorklogContent` takes the new shape.

### Patch Changes

- Updated dependencies [[`c584df4`](https://github.com/saoudi-h/autonomos/commit/c584df4bb36e91f81cf721fbce480dc4fa83044a)]:
    - @autonomos/core@0.8.0

## 0.7.1

### Patch Changes

- [#13](https://github.com/saoudi-h/autonomos/pull/13) [`1b472db`](https://github.com/saoudi-h/autonomos/commit/1b472db932dc74420204cee0ba89e9b68b405962) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Align native slash command locations and agent skills directory bundles across AI harnesses.
    - Distinguish flat command targets (e.g. `.claude/commands/`, `.opencode/commands/`, `.codex/prompts/`, `.agents/workflows/`) from directory-based skills targets (`.agents/skills/protocol-*/SKILL.md`).
    - Add native prompt support for OpenAI Codex CLI in `.codex/prompts/`.
    - Update Google Antigravity target to `.agents/workflows/` and shared `.agents/skills/`.
    - Add automated migration in `autonomos update` to clean legacy flat files in `.agents/skills/` and migrate legacy `.agent/workflows/` without affecting custom tools or user project knowledge.

- Updated dependencies [[`1b472db`](https://github.com/saoudi-h/autonomos/commit/1b472db932dc74420204cee0ba89e9b68b405962)]:
    - @autonomos/core@0.7.1

## 0.7.0

### Minor Changes

- [`42e607f`](https://github.com/saoudi-h/autonomos/commit/42e607f0eb2218462b9e8507d7e4350874132354) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Introduce Protocol v0.7.0-alpha with evidence-aware archival in `/reconcile`,
  claim-level knowledge consolidation in `/crystallize`, scoped history discovery
  and current-context continuity. Keep archives project-owned and first-use only;
  installation/update never move historical records automatically.

    Add `readTaskRegistry` and metadata-independent task-ID references for current
    and archived registries. Add `status --history` with separate historical counts,
    collision diagnostics and explicit incomplete reads. Current reporting recognizes
    legacy metadata-free IDs and excludes fenced examples; the detailed task-parser
    API is unchanged. Prepare both packages together so the published CLI pins the
    matching Core artifact set.

### Patch Changes

- Updated dependencies [[`42e607f`](https://github.com/saoudi-h/autonomos/commit/42e607f0eb2218462b9e8507d7e4350874132354)]:
    - @autonomos/core@0.7.0

## 0.6.0

### Minor Changes

- [`f20d396`](https://github.com/saoudi-h/autonomos/commit/f20d3962df53f4262eac482ab14908c22a465b8a) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Add the optional `/design` protocol workflow for project-specific visual and interaction direction, critique, rendered evidence, and reviewable design-knowledge extraction.

### Patch Changes

- Updated dependencies [[`f20d396`](https://github.com/saoudi-h/autonomos/commit/f20d3962df53f4262eac482ab14908c22a465b8a)]:
    - @autonomos/core@0.6.0

## 0.5.0

### Minor Changes

- [#9](https://github.com/saoudi-h/autonomos/pull/9) [`ab95834`](https://github.com/saoudi-h/autonomos/commit/ab95834b8d3226758ec0cbd1a53e9601a6eaa691) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Add optional project-owned specifications and decision records with a reviewable adoption workflow.

### Patch Changes

- Updated dependencies [[`ab95834`](https://github.com/saoudi-h/autonomos/commit/ab95834b8d3226758ec0cbd1a53e9601a6eaa691)]:
    - @autonomos/core@0.5.0

## 0.4.1

### Patch Changes

- [`7ddc869`](https://github.com/saoudi-h/autonomos/commit/7ddc869174b2b5c7742a136b256138fbbdea004e) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Fix workflow discovery from the published npm package layout and preflight packaged
  workflow availability before mutating consumer projects during `autonomos update`.

## 0.4.0

### Minor Changes

- [`6fb0402`](https://github.com/saoudi-h/autonomos/commit/6fb04020b8b3b3579b054e319cca99738c80f26c) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Release Protocol v0.4 with intent-first sessions, explicit user-authority boundaries,
  durable-memory routing, optional issue intake, evidence-aware reconciliation, and
  versioned protocol artifact integrity checks.

### Patch Changes

- Updated dependencies [[`6fb0402`](https://github.com/saoudi-h/autonomos/commit/6fb04020b8b3b3579b054e319cca99738c80f26c)]:
    - @autonomos/core@0.4.0

## 0.3.5

### Patch Changes

- Synchronize installed workflow files and CLI metadata during updates, even
  when the protocol version is already current. Bump the Agent Protocol to
  v0.3.1-alpha.
- Updated dependencies []:
    - @autonomos/core@0.3.3

## 0.3.4

### Patch Changes

- Preserve the substantive answer to the user's original request before adding
  the crystallization handoff at the end of a session.
- Updated dependencies []:
    - @autonomos/core@0.3.2

## 0.3.3

### Patch Changes

- [`76a986d`](https://github.com/saoudi-h/autonomos/commit/76a986d73f3ce1a31ccff612d34d88c676080996) Thanks [@saoudi-h](https://github.com/saoudi-h)! - fix(cli): declare `bin` via tsdown's `exports` config, not by disabling exports

    The previous fix (0.3.2) disabled tsdown's `exports: true` to stop the
    build from rewriting the `bin` field. That threw the baby out with the
    bathwater: we also lost the auto-generated `exports` field.

    The proper fix is to keep `exports: true` and declare the `bin` mapping
    explicitly in the tsdown config. tsdown has a built-in `exports.bin`
    option (boolean / string / Record<string, string>) that auto-generates
    the `bin` field based on the package name or an explicit mapping.

    For `@autonomos/cli` the default would derive the command name from the
    package's scope (yielding `cli`), so we use the Record form to force
    the command to be `autonomos`:

    ```ts
    export default defineConfig({
        entry: ['./src/index.ts', './src/*/index.ts'],
        exports: {
            bin: { autonomos: './src/index.ts' },
        },
    })
    ```

    This way:
    - `exports` is auto-generated from the build output (as before).
    - `bin` is auto-generated from the explicit mapping, with the right
      command name. No more silent rewrite to `cli`.
    - All other fields (keywords, author, license, repository, etc.) are
      preserved by the `...pkg` spread inside tsdown.

## 0.3.2

### Patch Changes

- [`adf5f0b`](https://github.com/saoudi-h/autonomos/commit/adf5f0b201275e511c61ed5d7f9ffd31474b68ae) Thanks [@saoudi-h](https://github.com/saoudi-h)! - fix(cli): do not let tsdown's `exports: true` rewrite the `bin` field on build

    The `@tala-tools/tsdown` base config enables `exports: true`, which
    silently rewrites the `bin` field of this package's `package.json` on
    every build. Because the cli has a hand-crafted `exports` block (and no
    need for tsdown to auto-generate one), we override the base config to
    `exports: false` for this package only.

    Without this override, the published `0.3.1` shipped with
    `"bin": { "cli": "./dist/index.mjs" }` even though the source had
    `"bin": { "autonomos": "./dist/index.mjs" }`. The npm script that
    `autonomos init` writes (`"autonomos": "autonomos"`) then failed at
    runtime with `sh: autonomos: command not found`.

    A regression test (`tsdown-bin-regression.test.ts`) is added that runs
    the real build in a child process and asserts the `bin` field is
    preserved verbatim. If a future change re-enables `exports: true` for
    this package, the test fails loudly.

## 0.3.1

### Patch Changes

- [`ed21d83`](https://github.com/saoudi-h/autonomos/commit/ed21d83a0d428397e1d5e6a613c2848bc279023a) Thanks [@saoudi-h](https://github.com/saoudi-h)! - fix(cli): detect project root by walking up to `.git` / `.autonomos` instead of only checking cwd

    The `init`, `update`, and `agents` commands now share a `findProjectRoot` helper from `@autonomos/core`. When run from a subdirectory inside a git repo (e.g. a monorepo package), `init` now:
    - detects the actual project root,
    - refuses to install in the subdirectory with a clear error message pointing at the root,
    - accepts an explicit `AUTONOMOS_FORCE=1` escape hatch for non-interactive contexts that really do want to install where they stand.

    fix(cli): expose the `autonomos` binary

    The published `bin` field was named `cli`, so `pnpm autonomos` (the npm script written by `init`) failed with `sh: @autonomos/cli: No such file or directory`. The package now exposes a binary literally called `autonomos`, so the registered script works as intended.

    fix(cli): `update` now refreshes the `@autonomos/cli` devDependency version and supports adding harnesses

    When a project was initialized with an older CLI (e.g. `^0.2.0` from the previously published build, which has no matching version on the registry), running `autonomos update` now also bumps the devDependency to the current CLI version. `update` additionally accepts `--harness` / `--all` so users can install workflow files for a new harness (e.g. OpenCode) on an already-initialized project without re-running `init`.

- Updated dependencies [[`ed21d83`](https://github.com/saoudi-h/autonomos/commit/ed21d83a0d428397e1d5e6a613c2848bc279023a)]:
    - @autonomos/core@0.3.1

## 0.3.0

### Minor Changes

- [`55ddd2a`](https://github.com/saoudi-h/autonomos/commit/55ddd2a787b93c7275e6da2f734f33d8fbef34b0) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Refactor Agent Protocol to version 0.3.0-alpha.
    - Eliminate duplication in PROTOCOL.md template (making it a reference doc).
    - Shorten workflows (session, task, crystallize) to under 30 lines.
    - Improve the update command to automatically update workflow files in active harnesses.
    - Allow safe initialization of workflows in already-initialized projects.

### Patch Changes

- Updated dependencies [[`55ddd2a`](https://github.com/saoudi-h/autonomos/commit/55ddd2a787b93c7275e6da2f734f33d8fbef34b0)]:
    - @autonomos/core@0.3.0

## 0.0.3

### Patch Changes

- [`12ffbab`](https://github.com/saoudi-h/autonomos/commit/12ffbab3879fc4defa7a2e1b9fa7119e2f391a61) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Improve agent tree visualization with proper hierarchy

## 0.0.2

### Patch Changes

- [`524e236`](https://github.com/saoudi-h/autonomos/commit/524e2363082b9d91f0e540456b45d9dec41e3cbc) Thanks [@saoudi-h](https://github.com/saoudi-h)! - Improve package metadata and licensing

- Updated dependencies [[`524e236`](https://github.com/saoudi-h/autonomos/commit/524e2363082b9d91f0e540456b45d9dec41e3cbc)]:
    - @autonomos/core@0.0.2
