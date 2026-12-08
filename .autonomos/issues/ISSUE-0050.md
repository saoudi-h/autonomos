## [ISSUE-0050] `init` records artifact format 5 but writes the legacy registry layout

- **Type:** problem
- **Status:** open
- **Evidence:** A project initialized by the published `@autonomos/cli@0.10.0`
  gets `artifactFormat: 5` in `.autonomos/manifest.json`, but the bootstrap task
  `INIT-01` is written into `.autonomos/TASKS.md` and `.autonomos/tasks/` is never
  created. `autonomos status` then prints `Context budgets: within budget (artifact
  format 5)` and `status --strict` exits 0. `autonomos migrate --dry-run` reports one
  outstanding conversion (`Open records converted to files: 1`) on that brand-new
  project. The format-5 check in `packages/cli/src/commands/status.ts:337` is guarded
  by `existsSync(.autonomos/tasks)`, so it never runs. The budget check
  (`packages/core/src/records/budgets.ts:95`) only warns when the recorded format is
  below 5, so it stays silent. `packages/cli/src/e2e-workflow.test.ts` codifies the
  split as `init` then `migrate`.
- **Impact:** A freshly initialized project contradicts the protocol it just
  installed: `PROTOCOL.md` states that open work lives in `.autonomos/tasks/<ID>.md`
  (artifact format 5), while the bootstrap record sits in the registry. An agent that
  follows the protocol looks for a record file that does not exist. Nothing in
  `status` reveals the mismatch, so the legacy registry keeps accumulating records
  until someone runs `migrate` for an unrelated reason.
- **Desired outcome:** `init` produces the layout its manifest declares: the
  bootstrap task becomes `.autonomos/tasks/INIT-01.md`, and any registry left behind
  is an empty legacy view. Alternatively the manifest records the layout actually
  written. Either way `status --strict` must not certify a format-5 project whose
  open records still live in a registry.
- **Constraints:** Keep the change content-preserving for existing projects;
  `migrate` must keep absorbing registries. No new mandatory artifact for consumers,
  and `TASKS.md` must remain readable where projects already rely on it.
- **Related:** ISSUE-05; PROTO-29 (format 5); `packages/core/src/templates/protocol.ts`
  (File Map line 38 and the "execution state in `TASKS.md`" rule at line 77 still
  describe the format-4 layout); `packages/cli/src/commands/init.ts:346`;
  `packages/core/src/templates/manifest.ts:14`.
- **Tasks:** none
