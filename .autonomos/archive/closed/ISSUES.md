# Closed issues

> Append-only history moved out of `.autonomos/ISSUES.md`. Not startup context; search by ID.

## From ISSUES.md (moved 2026-11-08)

## [ISSUE-02] AI-assisted interfaces converge on recognizable template slop

- **Type:** proposal
- **Status:** resolved
- **Evidence:** The user reports that current AI-assisted interface generation can
  produce polished fragments while repeatedly converging on a small set of
  recognizable visual patterns. The result often ignores the product's actual
  content, lacks a coherent project-specific art direction, and requires costly
  human iteration to correct defects that the agent does not reliably notice.
- **Impact:** Autonomos has no reusable way to make an agent discover a distinct
  visual direction, connect design decisions to real product data, reject generic
  or AI-signaling patterns, and preserve the resulting design language for later
  tasks. Merely adding more generic design rules risks reproducing the same
  convergence problem at a higher level.
- **Desired outcome:** A Markdown-first, project-owned design operating system
  that begins with art-direction discovery, branches on product context, records
  decisions and examples, guides implementation and critique, and evaluates
  outputs for coherence, originality, usability, and fidelity to the source
  material. It should be possible to reuse generic principles without forcing a
  generic visual result.
- **Proposed direction:** Research existing design-oriented agent skills and
  workflows, including the supplied repositories, then extract a small
  meta-skill plus project-specific artifacts. Treat anti-template rules as
  heuristics and review gates rather than a universal visual style. Pilot the
  model before changing the core Autonomos protocol or making new artifacts
  mandatory for all projects.
- **Questions:** Which existing practices materially improve design outcomes?
  What questions and branching decisions are needed to derive a genuinely
  project-specific direction? Which rules belong in the reusable meta-skill,
  which belong in a project's art-direction record, and how can visual review
  become more reliable than subjective back-and-forth?
- **Tasks:** DESIGN-01, DESIGN-02, DESIGN-03, DESIGN-04
- **Resolution:** The H-06 through H-11 pilot produced an optional, concise
  `/design` workflow for Protocol v0.6.0-alpha. It grounds decisions in
  product content, keeps project identity in an optional `DESIGN.md`, routes
  scattered knowledge through a reviewable source → destination map, and
  requires rendered evidence without imposing a universal visual style.

## [ISSUE-01] Specifications have no first-class artifact boundary

- **Type:** proposal
- **Status:** resolved
- **Evidence:** While planning Herald V1, the project needed durable product scope,
  engineering operating rules, validation criteria, and architectural constraints
  that guide several future tasks. `AGENT.md` is intentionally concise guidance,
  `TASKS.md` tracks accepted interventions, `ISSUES.md` captures untriaged signals,
  and worklogs preserve historical evidence. Placing these specifications in
  `docs/` created a semantic conflict because that directory commonly represents
  user-facing product or developer documentation. A root context file avoids that
  directory conflict but still has no protocol-defined role, lifecycle, or discovery
  path.
- **Impact:** Consumer projects must invent a location and lifecycle for
  specifications. Agents may overload `AGENT.md`, hide normative product intent in
  worklogs, pollute user-facing documentation, or create incompatible project-local
  conventions. Successor agents cannot reliably discover which specification is
  current, accepted, or superseded.
- **Desired outcome:** Autonomos provides an optional, Markdown-first home for
  durable product and technical specifications that can guide multiple tasks while
  preserving the existing artifact boundaries. A specification can communicate its
  status, scope, acceptance criteria, relationships, and replacement history without
  requiring specialized infrastructure.
- **Proposed direction:** Introduce a project-owned `.autonomos/specs/` primitive,
  created only on first use. Keep each specification as plain Markdown with minimal
  fields such as status (`draft`, `accepted`, or `superseded`), scope, acceptance
  criteria, and links to related issues, decisions, and tasks. Define specifications
  as normative target state: `AGENT.md` remains concise operating guidance,
  `ISSUES.md` remains intake, `TASKS.md` remains accepted work, worklogs remain
  historical evidence, and `docs/` remains available for product and developer
  documentation. Initial protocol support should prefer routing and discovery rules
  over a parser or mandatory CLI automation.
- **Questions:** Determine whether one `SPECIFICATIONS.md` registry is simpler than
  a directory, whether a dedicated workflow is necessary, how accepted
  specifications produce or constrain tasks, and how specifications relate to ADRs
  without duplicating decision rationale.
- **Resolution:** Protocol v0.5.0-alpha adopts optional Markdown-first `specs/` and
  `decisions/` directories, keeps `init` and `update` non-destructive, and adds the
  explicit `/adopt` workflow for reviewable legacy-knowledge migration. No parser or
  automatic historical rewrite is included.
- **Tasks:** PROTO-13
- **Artifacts:** [SPEC-001](../../specs/SPEC-001-project-knowledge-artifacts.md), [ADR-001](../../decisions/ADR-001-project-knowledge-and-adoption.md)

## [ISSUE-03] Define archival lifecycle and bounded context for accumulated project artifacts

- **Type:** problem
- **Status:** resolved
- **Evidence:** A long-running consumer project (Postdot) measured its Autonomos
  directory at approximately 5.3 MB, with a 231 KB task registry dominated by
  completed work, about 4,400 issue lines, 634 worklogs and 88 decision records.
  Its ISSUE-182 and ISSUE-183 also report AGENT.md accumulating dated progress
  and journal entries. The protocol defines artifact creation and preservation,
  but no explicit archival lifecycle. `/reconcile` detects drift and preserves
  historical evidence; it does not define archival eligibility, bounded discovery
  or how oversized current-state registries should be organized.
- **Impact:** Routine bootstrap can load mostly obsolete history. Old constraints,
  expired directives and superseded experiments can compete with current code and
  distort an agent's decisions. Unstructured deletion risks losing provenance;
  indefinite retention in active context also causes harm. AGENT.md can become a
  journal instead of concise current operating guidance.
- **Desired outcome:** The protocol defines explicit, reviewable criteria for
  keeping, consolidating, superseding and archiving each artifact class. Current
  guidance/state stays small enough to inspect routinely, while history remains
  traceable and discoverable on demand without being loaded by default. Active
  directives and unresolved dependencies remain discoverable. Archival preserves
  identifiers, provenance and references, and can be reviewed and reversed.
- **Questions:** Evaluate a dedicated archival workflow and its relationship to
  `/reconcile` and `/crystallize`; eligibility and exceptions beyond age alone;
  lifecycle of dated owner directives; separation of normative guidance and
  historical evidence; bounded indexes, pagination or splitting of TASKS.md and
  ISSUES.md; broken-link and CLI discovery/status behavior; migration of existing
  projects; and whether recurring cleanup sessions need explicit triggers.
  Pagination, a new workflow and metadata are candidates, not selected designs.
- **Constraints:** Keep the design Markdown-first, tool-neutral and low-friction.
  No automatic bulk deletion or historical rewrite. Preserve immutable installed
  protocol artifacts in consumer projects; evolve doctrine and tooling here and
  distribute coordinated versions. Prefer criteria and a small workflow over
  mandatory infrastructure unless repository evidence justifies more.
- **Related:** Postdot ISSUE-182 and ISSUE-183; current `/reconcile`, `/crystallize`
  and `/adopt` workflows; SPEC-001 project knowledge artifact boundaries.
- **Tasks:** PROTO-14 — owner accepted the archival proposal on 2026-10-24; SPEC-003 records the contract. Implementation and coordinated release preparation are complete; remote publication is not part of this task.

- **Resolution (2026-10-24):** PROTO-14 implements accepted SPEC-003: Protocol v0.7.0-alpha doctrine, evidence-aware batch archival in `/reconcile`, stronger `/crystallize`, scoped history discovery and `status --history`. A coordinated minor changeset prepares both packages. Unit, distribution/preservation, static and packaged CLI checks pass. No consumer cleanup or remote publication was performed. [Evidence](../worklogs-format-1/2026-10-24-PROTO-14.md).

## Closed 2026-12-04

## [ISSUE-06] Prose written for humans has no project-owned voice, so each model writes its own way

- **Type:** proposal
- **Status:** resolved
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
- **Initial desired outcome (superseded):** One optional, project-owned `PERSONA.md` at the root holds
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
- **Accepted direction:** A required, heading-only root `PERSONA.md` grows from
  reusable owner feedback scoped to the intended audience or surface. It applies
  to prose for people, including explanatory comments. Internal records keep
  protocol conventions by default. Ship the migration from root and local
  `AGENT.md` with the feature (ISSUE-07).
- **Tasks:** PROTO-22
- **Resolution:** Protocol 0.9 installs the root writing persona and captures reusable writing preferences. [PROTO-22 worklog](../../worklogs/2026-12-04-PROTO-22.md).

## [ISSUE-07] Protocol upgrades have no way to ship a one-time agentic migration

- **Type:** problem
- **Status:** resolved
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
- **Tasks:** PROTO-22
- **Resolution:** Protocol 0.9 reports pending agent migrations until completion is recorded, starting with `adopt-persona`. [PROTO-22 worklog](../../worklogs/2026-12-04-PROTO-22.md).
