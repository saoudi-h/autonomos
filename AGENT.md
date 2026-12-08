---
name: 'Autonomos'
type: 'project'
status: 'active'
stack: ['Node.js', 'TypeScript', 'TurboRepo', 'pnpm', 'Commander.js', 'Vitest', 'tsdown']
protocol: '0.10.0-alpha'
---

# AGENT CONTEXT: Autonomos

## 🧠 Context & Objectives

Autonomos is a project dedicated to defining and implementing a robust, structured protocol for AI Agents to interact with codebases. The goal is to maximize agent autonomy while maintaining system integrity and long-term project context.

## ⚙️ Workflow & Preferences

- **Commits:** Conventional Commits (feat, fix, docs, refactor, chore, style, test, ci, build). Always specify package scope (e.g., \`feat(cli): ...\`).
- **Linting:** Strict linting and type-checking must pass before every commit.
- **Language:** Use US English in code.
- **Project voice:** Read root `PERSONA.md` before writing prose for people.
- **Protocol design:** Keep the contract tool-neutral, low-friction, and usable without specialized infrastructure. New mandatory artifacts or metadata require evidence that the simpler Markdown workflow is insufficient.
- **Package releases:** Use the Changesets flow in `.github/workflows/release.yml` and npm trusted publishing (OIDC) on GitHub-hosted runners. Keep Core/CLI coordinated and the published CLI's Core dependency exact; do not restore long-lived npm tokens or publish from an agent workstation.

## 🏗 Stack & Architecture

- **Manager:** pnpm (Workspace)
- **Repo:** TurboRepo
- **Build:** [tsdown](https://github.com/saoudi-h/tala-tools/tree/main/packages/tsdown) (via [`@tala-tools`](https://github.com/saoudi-h/tala-tools))
- **CLI:** Commander.js

## 📁 Key Directories

| Path            | Description                              |
| --------------- | ---------------------------------------- |
| `packages/core` | Core SDK and Protocol definitions        |
| `packages/cli`  | CLI tool implementation                  |
| `.autonomos/`   | Protocol configuration and task registry |

## ⚠️ Known Constraints

- Project is in early alpha; the protocol version lives in `packages/core/src/constants.ts` (`PROTOCOL_VERSION`), the record layout in `ARTIFACT_FORMAT`.
- CLI commands require the protocol structure to be initialized via `autonomos init`.
- Installed protocol artifacts are read-only to agents using Autonomos in a consumer project. For a given protocol version, `PROTOCOL.md` and the harness workflows must exactly match the published artifacts; they evolve only from this repository through a new version and `autonomos update`. Project-owned `specs/`, `decisions/`, and `DESIGN.md` remain optional and are preserved by the CLI.
- Semantic adoption is explicit and reviewable through `/adopt`; it may organize legacy knowledge only after user confirmation and never rewrites historical worklogs, issues, or tasks.
- Workflow `.md` files must stay ≤35 lines (enforced by tests) to fit in LLM working memory.
- **Adopt the protocol from the first turn of any session.** When a user asks to use the protocol, follow `/session` then `/task` before touching code. The protocol is the contract; bypassing it is a bug.
- **Changing what consumers write** (record shape, locations, budgets) requires a new `ARTIFACT_FORMAT` and a content-preserving path in `autonomos migrate`; otherwise legacy records keep serving as examples.
- **Workflow releases:** the published CLI pins an exact `@autonomos/core` version. Any protocol or workflow change therefore requires a new protocol version and coordinated releases of both packages so `init` and `update` distribute one immutable artifact set.
