# PROJECT ISSUES & PROPOSALS

## [ISSUE-04] Duplicate task IDs have no enforcement or sanctioned resolution path

- **Type:** problem
- **Status:** open
- **Evidence:** A consumer project (commerce, protocol 0.7.0-alpha) has three task
  IDs reused across unrelated completed tasks in its current `TASKS.md`: `OPS-01`
  (BuildKit cache, and a Chatwoot install), `PERF-09` (storefront rendering audit,
  and the product-route `instant-shell-url-data` warning), and `SEC-02` (Meilisearch
  sync key, and production secret rotation). Their worklogs reuse the same IDs in
  filenames. `readTaskRegistry` and `status` already return `duplicateIds` /
  `duplicateTaskIds` by default, yet nothing fails, warns in the workflows, or
  prompts resolution. The protocol's ID rule (Archived IDs remain reserved; search
  before assigning) is guidance only.
- **Impact:** References such as `[PERF-09]` in `ISSUES.md` and worklog links resolve
  to more than one task. Agents can attach evidence to the wrong task. The protocol
  forbids rewriting historical identifiers and archival is "move, not rewrite", so a
  consumer that wants to fix an existing duplicate has no documented non-destructive
  procedure and must invent one locally.
- **Desired outcome:** Duplicate IDs are caught where they are introduced (intake,
  task creation, or the pre-commit/`status` path) with a clear non-zero or blocking
  signal. Existing duplicates in a consumer project have a documented resolution that
  keeps historical evidence and filenames intact (for example, a disambiguating alias
  recorded in the registry, with the reassignment noted in the task body).
- **Constraints:** Keep the design Markdown-first and tool-neutral. Any new check must
  remain optional for projects without the CLI. No historical rewrite or automatic
  renaming of archived or completed work.
- **Related:** SPEC-003 (archived IDs remain reserved; `status --history` duplicate
  reporting); PROTO-14; `packages/core/src/parsers/task-registry.ts`;
  `packages/cli/src/commands/status.ts`; commerce `.autonomos/TASKS.md` (lines 29,
  112, 113, 133, 172, 223).
- **Tasks:** none

## [ISSUE-05] Current context and session records grow without bound in consumer projects

- **Type:** problem
- **Status:** accepted
- **Evidence:** Cross-project review on 2026-11-08 (22 consumer repositories).
  Postdot `TASKS.md` is 213 KB with 377 of 379 tasks completed, read in full by
  `/session` (≈60k tokens before work); it was archived on 2026-11-02 and regrew
  within a week. Commerce 84/90, infra 95/101 and solar-icons 131/147 tasks are
  completed. Task entries average 515 characters in Postdot (max 2,835) and repeat
  worklog evidence; issues accumulate dated "Progress" paragraphs (Postdot
  ISSUE-188 has ten). `ISSUES.md` reaches 206 KB (Postdot) and 140 KB (commerce),
  read in full by `/issue`. Infra's root `AGENT.md` is 51 KB with 121 "Lessons
  Learned" bullets loaded for every task. Postdot worklogs grew from 4.3 KB average
  (September) to 7.9 KB (November) with no matching rise in task size; a test-only
  S task (WEB-607) produced 2.5 KB of narrative. Infra and communications remain on
  protocol 0.4, solar-icons on 0.6. `autonomos update` replaces workflows only, so
  legacy records stay beside new rules and serve as the examples agents imitate.
- **Impact:** Bootstrap cost scales with project age instead of open work; output
  tokens are spent on narrative nobody reads; guidance relevant to a task is diluted
  by unrelated history; a new protocol version is undermined by legacy examples.
- **Desired outcome:** Startup context is bounded by construction, not by agent
  discipline. Closing work removes it from current registries mechanically. Session
  records keep only what outlives the session, proportionate to the work. Each
  artifact-format change ships a migration that quarantines legacy examples.
  Budget drift is visible through `autonomos status`.
- **Related:** ISSUE-03 / SPEC-003 (superseded in part by SPEC-004); ISSUE-04.
- **Tasks:** PROTO-15 (done), PROTO-16, PROTO-17 (done) — owner accepted the direction on 2026-11-08; SPEC-004.

## [ISSUE-06] Prose written for humans has no project-owned voice, so each model writes its own way

- **Type:** proposal
- **Status:** accepted
- **Evidence:** In a consumer project session (2026-12-04), an issue reply and two
  new issues needed four rounds of owner corrections before they were usable:
  thanking openers, an abrupt refusal, invented claims ("requests keep coming
  back"), step-by-step plans dictated to the implementer, wording that slighted
  the upstream authors, and private reasoning leaking into public text. None of
  these corrections is recorded where the next session or another harness will
  read it. The only related rule, `Tone: Technical, concise, fact-based` in
  `PROTOCOL.md` Metadata Rules, does not say what it applies to.
- **Impact:** Every harness and model brings its own style to docs, issues,
  replies, PR descriptions and posts. The owner re-teaches the same preferences
  each session, and the project has no recognisable voice.
- **Desired outcome:** One optional, project-owned `PERSONA.md` at the root holds
  short rules describing how the project writes for humans. Agents read it before
  writing any non-code text meant for people, public or private. It grows from
  owner feedback and stays small. Shape agreed with the owner, modelled on
  `DESIGN.md`:
  - `PROTOCOL.md`: a File Map row, a short boundary paragraph (one file per
    project, rules split into simple ideas, no examples by default, consolidate
    rather than append), and Metadata Rules clarified so `Tone` covers protocol
    records while prose for humans follows `PERSONA.md`.
  - `/crystallize` step 2: owner feedback on prose for humans routes to
    `PERSONA.md`. The agent creates it on first feedback and adds the read
    instruction to root `AGENT.md`, which also covers existing projects.
  - Root `AGENT.md` template: one line telling agents to read `PERSONA.md`
    before writing prose for humans.
  - `CONTEXT_BUDGETS`: an advisory cap around 3,000 to 4,000 bytes.
- **Constraints:** No new workflow and no user command. `init` does not create
  the file and ships no starter content. No `status` check that the reference
  exists. One project's voice never becomes a protocol rule.
- **Related:** ISSUE-02 and `/design` (same project-owned artifact pattern);
  ISSUE-07 (moving existing writing rules out of `AGENT.md`).
- **Tasks:** none

## [ISSUE-07] Protocol upgrades have no way to ship a one-time agentic migration

- **Type:** problem
- **Status:** open
- **Evidence:** `autonomos update` replaces managed artifacts only. `autonomos
  migrate` is tied to `artifactFormat` (1 → 2): a mechanical move of records,
  then next steps handed to `/reconcile`. A protocol version that introduces a
  new concept has nowhere to say what existing project artifacts must change.
  ISSUE-06 is the first case: root and local `AGENT.md` files may already hold
  writing rules that belong in `PERSONA.md`, and nothing will ever move them.
  ISSUE-05 records projects still on 0.4 and 0.6 whose legacy records sit beside
  newer rules.
- **Impact:** Every project drifts from the protocol it runs. Two artifacts end
  up owning the same responsibility, and agents imitate the outdated one.
- **Desired outcome:** A protocol version can declare migration steps that need
  judgement, and upgrading a project surfaces the steps that apply since its
  recorded version so an agent performs them once, inside a normal task. The
  project records which migrations ran. Exact "once" cannot be enforced because
  the work is agentic; the record makes reruns visible rather than impossible.
- **Constraints:** No new ceremony for the owner: upgrading stays one command
  plus a session. Mechanical parts stay in the CLI; judgement stays with the
  agent. Content-preserving, reviewable diffs, consistent with `migrate`.
- **Related:** ISSUE-05, ISSUE-06; `autonomos migrate`; `manifest.json`
  (`protocolVersion`, `artifactFormat`).
- **Tasks:** none
