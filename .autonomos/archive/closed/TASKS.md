# Closed tasks

> Append-only history moved out of `.autonomos/TASKS.md`. Not startup context; search by ID.

## From TASKS.md › 🚀 Active Sprint › CLI Improvements (moved 2026-11-08)

- [x] **[CLI-01]** Add `--help` / `-h` flag with detailed usage info `Priority: 🔴` `Complexity: S`
- [x] **[CLI-02]** Implement `autonomos agents` command (list AGENT.md files) `Priority: 🟠` `Complexity: M`
    - Tree-like output showing AGENT.md hierarchy
    - `--all` flag: list from project root
    - `--local` flag (default): list from current directory
- [x] **[CLI-03]** Add `--dry-run` flag to `init` (preview without writing) `Priority: 🔵` `Complexity: S`
- [x] **[CLI-04]** Implement `autonomos status` command (show protocol version, tasks summary) `Priority: 🔵` `Complexity: M`
- [x] **[CLI-05]** Add colorized output with chalk/picocolors `Priority: ⚪` `Complexity: S`

## From TASKS.md › 🚀 Active Sprint › Design Intelligence (moved 2026-11-08)

- [x] **[DESIGN-01]** Research and prototype a project-specific design meta-skill `Priority: 🔴` `Complexity: XL`
    - Audit the supplied design skills and the Cursor plugins repository, then identify other authoritative or demonstrably useful practices.
    - Separate reusable design reasoning from project-owned art direction, content/data modeling, examples, prohibitions, and review criteria.
    - Produce a draft specification and a first skill prototype with a decision tree, required artifacts, anti-template heuristics, critique loop, and pilot exit criteria.
    - Keep the first release project-owned and Markdown-first; do not alter the shipped Autonomos protocol until a pilot demonstrates stable value.
- [x] **[DESIGN-03]** Turn `design-direction` into a practical calibration loop with project contracts, scenarios, correction promotion, and lightweight validation `Priority: 🔴` `Complexity: L`
- [x] **[DESIGN-02]** Pilot `design-direction` on three different interface surface types and measure correction cost, generic-pattern findings, rendered evidence, and continuation fidelity `Priority: 🔴` `Complexity: L` _See: .autonomos/archive/worklogs-format-1/2026-09-01-DESIGN-02.md_
- [x] **[DESIGN-04]** Promote the optional `/design` workflow into Protocol v0.6.0-alpha and coordinate consumer reference boundaries `Priority: 🔴` `Complexity: L` _See: .autonomos/archive/worklogs-format-1/2026-09-01-DESIGN-04.md_

## From TASKS.md › 🚀 Active Sprint › Core Enhancements (moved 2026-11-08)

- [x] **[CORE-01]** Add AGENT.md parser (extract sections, metadata) `Priority: 🟠` `Complexity: M`
- [x] **[CORE-02]** Create worklog template and generator function `Priority: 🔵` `Complexity: S`
- [x] **[CORE-03]** Add JSON Schema validation for manifest.json `Priority: ⚪` `Complexity: S`
- [x] **[META-01]** Improve NPM metadata and LICENSE inclusion `Priority: 🟠` `Complexity: S`

## From TASKS.md › 🚀 Active Sprint › Protocol Refinements (moved 2026-11-08)

- [x] **[RELEASE-04]** Coordinated patch release for native harness slash commands and skills layout `Priority: 🔴` `Complexity: M` `Completed: 2026-11-08` _See: .autonomos/archive/worklogs-format-1/2026-11-08-RELEASE-04-harness-alignment.md_
    - Align harness targets for Claude Code, Antigravity, Codex CLI, and OpenCode.
    - Implement automated migration in `autonomos update` for existing projects.
- [x] **[RELEASE-03]** Publish coordinated 0.7 Core/CLI packages through npm trusted publishing `Priority: 🔴` `Complexity: M` `Completed: 2026-10-24` _See: .autonomos/archive/worklogs-format-1/2026-10-24-RELEASE-03.md_
    - Owner authorizes publication and reports configuring OIDC after removing the npm Actions token.
    - Remove token-based workflow configuration, validate, publish via GitHub Actions, and verify registry versions, dependency pin and distributed protocol.
- [x] **[PROTO-14]** Implement archival and bounded current context with coordinated release preparation `Priority: 🔴` `Complexity: XL` `Completed: 2026-10-24` _See: .autonomos/archive/worklogs-format-1/2026-10-24-PROTO-14.md; ISSUE-03_
    - Implement the owner-accepted archival lifecycle, reconcile/crystallize/session behavior, optional batch layout, history-aware status and reserved identifiers.
    - Preserve project-owned archives on init/update; validate distribution, historical discovery, source preservation and current-context continuity.
    - Prepare coordinated Core/CLI release metadata without publishing or applying broad consumer cleanup.
- [x] **[RELEASE-01]** Validate and publish Protocol v0.4 with coordinated Core and CLI releases `Priority: 🔴` `Complexity: M` _See: .autonomos/archive/worklogs-format-1/2026-07-31-RELEASE-01-v0.4.md_
- [x] **[PROTO-06]** Audit protocol information architecture and register focused remediation tasks `Priority: 🟠` `Complexity: M` _See: .autonomos/archive/worklogs-format-1/2026-07-31-PROTO-06-information-architecture-audit.md_
    - Examine memory placement, artifact ownership, drift correction, and the distinction between reported problems and implementation tasks.
    - Produce scoped follow-up tasks without changing the shipped protocol behavior in the same session.
- [x] **[PROTO-07]** Define durable-memory admission, placement, and retirement rules `Priority: 🔴` `Complexity: M` _See: .autonomos/archive/worklogs-format-1/2026-07-31-PROTO-07-durable-memory.md_
    - **Observed problem:** `session.md`, `task.md`, and `crystallize.md` instruct agents to write every new learning to an `AGENT.md`, sometimes twice in the same session. They do not distinguish durable project guidance from incident evidence, transient measurements, completed actions, or component documentation.
    - **Impact:** root context files grow into chronological logs, duplicate worklogs, consume context on every session, and preserve obsolete facts as if they were current rules.
    - **Expected behavior:** define a small admission test for durable memory, require the narrowest applicable scope, prefer existing component documentation for operational knowledge, and treat worklogs as historical evidence. Crystallization must replace, consolidate, or retire obsolete guidance rather than append indefinitely.
    - **Constraint:** keep the workflow concise and neutral; do not require metadata on every memory entry or introduce a database.
- [x] **[PROTO-08]** Add an evidence-aware protocol reconciliation workflow `Priority: 🟠` `Complexity: L` _See: .autonomos/archive/worklogs-format-1/2026-07-31-PROTO-08-reconciliation.md_
    - **Need:** protocol artifacts accumulate duplicates, misplaced knowledge, stale paths, ambiguous wording, broken references, and contradictions after architecture or strategy changes.
    - **Expected behavior:** introduce an explicit maintenance workflow that audits current-state artifacts, distinguishes historical records from normative guidance, verifies claims against authoritative repository evidence, and checks referential consistency across context, reports, tasks, worklogs, and protocol metadata.
    - **Correction policy:** automatically correct only deterministic findings with sufficient evidence. Preserve history, explain every material correction, and report uncertain semantic conflicts to the user for joint resolution instead of guessing.
    - **Artifact boundary:** distinguish project-owned current state, historical records, and version-pinned protocol artifacts. A consumer agent must not edit installed protocol files; a mismatch against the published content for the declared version is deterministic drift that reconciliation may repair through the supported update path.
    - **Quality bar:** make the workflow idempotent, bounded, and safe by default; avoid turning it into a general-purpose governance engine. Consider a later `autonomos audit` command only if the workflow proves useful in practice.
- [x] **[PROTO-09]** Enforce immutable protocol artifacts per published version `Priority: 🟠` `Complexity: M` _See: .autonomos/archive/worklogs-format-1/2026-07-31-PROTO-09-artifact-integrity.md_
    - **Invariant:** for one protocol version, `PROTOCOL.md` and every distributed harness workflow have canonical content published by Autonomos. Agents using the protocol in consumer projects treat those files as read-only.
    - **Evolution path:** protocol development occurs in this repository. A content change creates a new protocol version and coordinated Core/CLI releases; `autonomos update` may then replace the managed copies in consumer projects with that canonical artifact set.
    - **Expected behavior:** define and test version/content parity, make ownership explicit in the documentation, and detect local edits or mixed-version workflow sets without treating supported CLI replacement as a violation of immutability.
    - **Out of scope:** Autonomos does not decide which project artifacts belong in Git. Worklog visibility and version-control policy remain project-owned concerns.
- [x] **[PROTO-10]** Separate problem and proposal intake from implementation tasks `Priority: 🟠` `Complexity: M` _See: .autonomos/archive/worklogs-format-1/2026-07-31-PROTO-10-issue-intake.md_
    - **Observed problem:** `TASKS.md` is simultaneously used to report a problem, choose a solution, track execution, and preserve rationale. Creating a task too early frames an untriaged issue as a predetermined implementation.
    - **Design question:** evaluate a lightweight issue/proposal artifact that records the observed or desired state independently from the chosen intervention. One issue may lead to zero, one, or several tasks; direct and obvious user requests must still be allowed to become tasks without ceremony.
    - **Expected behavior:** tasks describe an accepted course of action and completion criteria, while issues describe evidence, impact, and desired outcome without prescribing a solution. Define simple links and lifecycle rules before adding parser or CLI support.
    - **Constraint:** the artifact should remain optional and plain Markdown so small projects keep the current low-friction workflow.
- [x] **[PROTO-11]** Align session startup with user intent and scoped context loading `Priority: 🔴` `Complexity: M` _See: .autonomos/archive/worklogs-format-1/2026-07-31-PROTO-11-intent-first-session.md_
    - **Observed problem:** `/session` always selects the globally highest-priority unfinished task and reads every `AGENT.md`, even when the user supplied a different explicit request. `/task` already uses the more scalable ancestor chain but is not consistently composed with session startup.
    - **Impact:** an agent can mutate an unrelated task merely to satisfy the protocol, announce work it will not perform, and load irrelevant or contradictory context from distant packages.
    - **Expected behavior:** an explicit user request takes precedence and is matched to an existing task or captured through the intake model; backlog priority is used only when the user asks for the next task or provides no scoped objective. Load root context first, then the ancestor chain for the selected scope.
    - **Validation:** specify the session/task composition once and add regression scenarios for explicit requests, resumed tasks, new reports, and an empty backlog.
- [x] **[PROTO-12]** Respect interaction authority and represent partial outcomes honestly `Priority: 🔴` `Complexity: M` _See: .autonomos/archive/worklogs-format-1/2026-07-31-PROTO-12-user-authority.md_
    - **Observed problem:** mandatory startup and crystallization writes can conflict with a user who requested analysis or read-only work. Close-out currently requires `[x]` or `[!]`, although a legitimate session may leave a task in progress without being blocked.
    - **Impact:** following the protocol literally can broaden authorization, create artificial tasks, modify unrelated state, or report completion/blockage inaccurately.
    - **Expected behavior:** user authorization and requested interaction mode always bound protocol side effects. Permit read-only sessions without repository mutation, preserve `[/]` for honest partial progress, and reserve `[!]` for a concrete dependency that prevents progress.
    - **Validation:** cover answer-only requests, diagnostics without fixes, interrupted implementation, genuine blockage, and completed work.
- [x] **[PROTO-13]** Define and distribute optional project-owned specifications and decision records with safe adoption workflow `Priority: 🔴` `Complexity: XL` _See: .autonomos/ISSUES.md#issue-01_
    - Define the boundary between `specs/`, decision records (ADR), `AGENT.md`, `ISSUES.md`, `TASKS.md`, worklogs, and user-facing documentation.
    - Add a Markdown-first specification and decision-record contract with status, scope, provenance, acceptance criteria, and replacement links.
    - Extend protocol discovery and reconciliation with an explicit, reviewable adoption pass for existing projects; never rewrite historical worklogs, issues, or tasks.
    - Keep `init` and `update` non-destructive: optional project-owned directories are first-use only and never treated as managed protocol artifacts.
    - Validate workflows, distribution, idempotence, and migration safety before release.
- [x] **[PROTO-01]** Define AGENT.md frontmatter spec (YAML metadata) `Priority: 🟠` `Complexity: M`
- [x] **[PROTO-02]** Add "Quick Reference" section to PROTOCOL.md `Priority: 🔵` `Complexity: S`
- [x] **[PROTO-03]** Define standard sections for package-level AGENT.md `Priority: ⚪` `Complexity: S`
- [x] **[PROTO-04]** Protocol v0.3 refactoring: shorten workflows, remove duplication, fix paths `Priority: 🔴` `Complexity: L` _See: .autonomos/archive/worklogs-format-1/2026-06-13-PROTO-04-v03-refactoring.md_
- [x] **[PROTO-05]** Preserve the substantive user-facing result when crystallizing a session `Priority: 🟠` `Complexity: S`
    - **Observed failure:** the mandatory `RESPOND with exactly` three-line report in `crystallize.md` can replace the answer to the user's original request. The user receives only a task status, a worklog path, and AGENT.md status after the agent has completed investigation or implementation.
    - **Why this is poor UX:** worklogs are durable context for successor agents, not the primary handoff for the user who initiated the work. Depending on the client, the path may not be clickable, requiring manual navigation and several extra actions before the user can learn the outcome.
    - **Expected behavior:** the agent must first deliver a self-contained answer to the original request (outcome, evidence, relevant limitations and next action). Crystallization status may remain available as a concise supplementary handoff, but must not displace that answer.
    - **Scope:** revise the executable workflow wording and its tests/templates as needed; retain autonomous worklog and AGENT.md capture. Decide explicitly whether the status handoff is appended, emitted through a separate channel, or otherwise structured without creating contradictory terminal-response instructions.

## From TASKS.md › 🚀 Active Sprint › Testing & Quality (moved 2026-11-08)

- [x] **[TEST-01]** Add unit tests for TaskParser `Priority: 🟠` `Complexity: M`

## From TASKS.md › 🚀 Active Sprint › CLI Bugfixes (2026-06-18) (moved 2026-11-08)

- [x] **[BUG-03]** Fix published CLI workflow resolution and prevent partial protocol updates `Priority: 🔴` `Complexity: S` _See: .autonomos/archive/worklogs-format-1/2026-07-31-BUG-03-published-workflow-resolution.md_
    - `npx @autonomos/cli@0.4.0 update --all` cannot locate the sibling `@autonomos/core/dist/workflows` package directory.
    - The failed precondition is discovered after protocol, manifest, and package metadata mutations, leaving consumer projects in a mixed state.
- [x] **[BUG-01]** Fix `init` git detection from subdirectories + fix `bin` name + `update` devDependency refresh `Priority: 🔴` `Complexity: M` _See: .autonomos/archive/worklogs-format-1/2026-06-18-BUG-01-init-fixes.md_
    - `init` only checked `.git` in cwd → silently installed in monorepo subpackages
    - `bin: { cli: ... }` in cli package.json → `pnpm autonomos` failed
    - Older CLIs (v0.2.0) pinned `^0.2.0` in devDep which is not on the registry
- [x] **[BUG-02]** Publish patch releases for `@autonomos/cli` and `@autonomos/core` via changesets `Priority: 🔴` `Complexity: S` _Published: 0.3.1 on npm_

## From TASKS.md › 🚀 Active Sprint › Documentation (moved 2026-11-08)

- [x] **[DOC-01]** Create README.md for @autonomos/core `Priority: 🟠` `Complexity: S`
- [x] **[DOC-02]** Create README.md for @autonomos/cli `Priority: 🟠` `Complexity: S`
- [x] **[DOC-03]** Add CLI usage examples to root README.md `Priority: 🔵` `Complexity: S`

- [x] **[PROTO-15]** Bound current context, worklogs and AGENT.md; ship format-2 migration `Priority: 🔴` `Complexity: XL` `Completed: 2026-11-08` — ISSUE-05, SPEC-004, [worklog](../../worklogs/2026-11-08-PROTO-15.md).

## Closed 2026-11-08

- [x] **[PROTO-17]** Fix migration gaps found by PROTO-16 round 1 (0.8.1) `Priority: 🔴` `Complexity: M` `Completed: 2026-11-08` — ISSUE-05

## Closed 2026-11-09

- [x] **[PROTO-16]** Measure agent adherence to protocol 0.8 on real consumer migrations `Priority: 🔴` `Complexity: L` `Completed: 2026-11-09` — ISSUE-05; [results](../../worklogs/2026-11-09-PROTO-16.md)
- [x] **[PROTO-18]** Make content loss and skipped recording visible to weaker agents (0.8.2) `Priority: 🟠` `Complexity: M` `Completed: 2026-11-09` — ISSUE-05; see PROTO-16 worklog
- [x] **[PROTO-19]** Show remaining work and unrecorded changes in CLI output (0.8.3) `Priority: 🟠` `Complexity: S` `Completed: 2026-11-09` — ISSUE-05
- [x] **[PROTO-20]** Fix the round-4 tool gaps: same-ID kept content, moves, full follow-up list, next steps (0.8.4) `Priority: 🟠` `Complexity: S` `Completed: 2026-11-09` — ISSUE-05
- [x] **[PROTO-21]** Treat context-budget findings as agent work, never owner decisions (0.8.5) `Priority: 🔵` `Complexity: S` `Completed: 2026-11-09` — ISSUE-05

## Closed 2026-12-04

- [x] **[PROTO-22]** Ship project communication persona and resumable agent migrations `Priority: 🟠` `Complexity: L` `Completed: 2026-12-04` — ISSUE-06, ISSUE-07. [Worklog](../../worklogs/2026-12-04-PROTO-22.md).
- [x] **[PROTO-23]** Publish protocol 0.9 and validate persona adoption in consumer repositories `Priority: 🟠` `Complexity: L` `Completed: 2026-12-04` — PROTO-22. [Worklog](../../worklogs/2026-12-04-PROTO-23.md).
- [x] **[PROTO-24]** Roll out Autonomos 0.9 to clean consumer repositories `Priority: 🟠` `Complexity: L` `Completed: 2026-12-04`. [Worklog](../../worklogs/2026-12-04-PROTO-24.md).

## Closed 2026-12-07

- [x] **[PROTO-26]** Add compact CLI views over closed records: `status --history --recent N` and `closed <ID>`, backed by typed Core functions `Priority: 🔵` `Complexity: M` `Completed: 2026-12-07` — ISSUE-08.
