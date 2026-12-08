## [ISSUE-09] Open task registries remain a shared append point for parallel agents

- **Type:** problem
- **Status:** accepted
- **Accepted:** Owner decisions on 2026-12-08: one file per open record under `tasks/` and `issues/`, a CLI-generated current view, prefix plus random ID suffix, and protocol 0.11.0-alpha with coordinated releases.
- **Evidence:** The same git mechanism as ISSUE-08 applies to `TASKS.md` and `ISSUES.md`: creating a record appends into the same section in every branch, and two adjacent line deletions conflict (local reproduction, 2026-12-07). Parallel branches also allocate "the next ID" independently, a plausible source of the duplicates recorded in ISSUE-04.
- **Impact:** Swarms are blocked before any work is closed, and evidence can attach to the wrong ID.
- **Desired outcome:** Open records live in their own files with a derived view, and IDs need no coordination across branches. Success is a two-worktree git merge that stays clean on create, close and ID allocation.
- **Constraints:** Keep the design Markdown-first and tool-neutral; usable without the CLI; no historical rewrite.
- **Related:** ISSUE-08; ISSUE-04; SPEC-004.
- **Tasks:** PROTO-28, PROTO-29
