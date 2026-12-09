#!/usr/bin/env node
import { Command } from 'commander'
import pc from 'picocolors'
import { agentMigrationNotice } from './agent-migrations'
import { openView } from './commands/open-view'

import { newRecordId, PROTOCOL_VERSION } from '@autonomos/core'
import { agents } from './commands/agents'
import { closed } from './commands/closed'
import { init } from './commands/init'
import { close, migrate } from './commands/records'
import { status } from './commands/status'
import { update } from './commands/update'

// Synchronize with the package.json version at build time. The bundler
// inlines this JSON, so the resolved value is always current.
// (package.json import — inlined by the bundler)
import packageJson from '../package.json' with { type: 'json' }
const CLI_VERSION: string = packageJson.version

const program = new Command()

program
    .name('autonomos')
    .description(
        pc.cyan(`CLI for the Autonomos Agent Protocol

The Agent Protocol is a specification for AI agents to interact with codebases
in a structured, consistent way. It defines how agents should read context,
execute tasks, and persist knowledge.`) +
            `

Documentation: ${pc.underline('https://github.com/saoudi-h/autonomos')}`
    )
    .version(
        `${pc.bold('CLI:')} ${pc.green(CLI_VERSION)}\n${pc.bold('Protocol:')} ${pc.green(PROTOCOL_VERSION)}`,
        '-v, --version',
        'Show version information'
    )
    .helpOption('-h, --help', 'Show help information')
    .addHelpText(
        'after',
        `
${pc.bold('Examples:')}
  $ ${pc.cyan('autonomos init')}          Initialize the Agent Protocol in current directory
  $ ${pc.cyan('autonomos update')}        Update Protocol to the latest version
  $ ${pc.cyan('autonomos status')}        Show project status and task summary
  $ ${pc.cyan('autonomos agents')}        List all AGENT.md files in the project
  $ ${pc.cyan('autonomos close <ID>')}    Move a finished task or issue out of current context
  $ ${pc.cyan('autonomos closed <ID>')}   Show one closed record by ID
  $ ${pc.cyan('autonomos tasks')}          Show a compact view of open tasks
  $ ${pc.cyan('autonomos issues')}         Show a compact view of open issues
  $ ${pc.cyan('autonomos new-id <PREFIX>')} Generate a collision-free record ID
  $ ${pc.cyan('autonomos migrate')}       Upgrade project records to the current artifact format

Project knowledge workflows installed for supported harnesses include
${pc.cyan('/issue')} (triage), ${pc.cyan('/adopt')} (reviewable migration),
${pc.cyan('/reconcile')} (drift repair and archival), ${pc.cyan('/design')} (project-specific
direction), and ${pc.cyan('/crystallize')} (close-out).

${pc.bold('More info:')}
  Run '${pc.cyan('autonomos <command> --help')}' for detailed information about a command.
`
    )

program
    .command('init')
    .description('Initialize the Agent Protocol in the current directory')
    .addHelpText(
        'after',
        `
This command creates the following structure:
  ${pc.blue('.autonomos/')}
  ├── ${pc.white('manifest.json')}    # Protocol metadata and version
  ├── ${pc.white('PROTOCOL.md')}      # Immutable protocol specification
  ├── ${pc.white('TASKS.md')}         # Task registry
  └── ${pc.blue('worklogs/')}        # Session logs directory
  ${pc.white('AGENT.md')}             # Project context file (at root)
  ${pc.white('PERSONA.md')}           # Project voice (at root, starts with no rules)

Additionally, when one or more harnesses are selected, the protocol workflow
files (session / task / issue / adopt / reconcile / design / crystallize) are installed at the harness-specific
target directory, e.g. .clinerules/workflows/ for Cline, .claude/skills/ for
Claude Code, .agents/skills/ for the cross-tool standard (Cursor, Codex, etc.).
Optional project-owned archives, specs and decisions directories are created only when the
project first adopts them; \`DESIGN.md\` is never created automatically, and init
never creates empty directories for project-owned records.

${pc.bold('Harness selection:')}
  (default)     Interactive multi-select prompt at the start of init.
  --harness     Skip the prompt and install only for the given harness id(s).
                May be repeated, e.g. --harness cline --harness claude-code.
  --all         Skip the prompt and install for all known harnesses.
  --no-prompt   Same as not specifying a TTY; useful in CI/scripted contexts.

${pc.bold('Examples:')}
  $ ${pc.cyan('autonomos init')}
  $ ${pc.cyan('autonomos init --harness cline')}
  $ ${pc.cyan('autonomos init --harness cline --harness claude-code')}
  $ ${pc.cyan('autonomos init --all')}
  $ ${pc.cyan('autonomos init --dry-run')}
  $ ${pc.cyan('cd my-project && autonomos init')}

${pc.bold('Project root detection:')}
  By default, ${pc.cyan('init')} refuses to run from a subdirectory of a
  git/Autonomos project. Run it from the project root, or pass
  ${pc.cyan('--force')} (or set ${pc.cyan('AUTONOMOS_FORCE=1')}) to install
  in ${pc.cyan('cwd')} anyway. In a TTY, you'll be asked to confirm.
`
    )
    .option('-n, --dry-run', 'Preview what would be created without writing files')
    .option(
        '--harness <name...>',
        'Install workflows for the specified harness id(s); skip the prompt'
    )
    .option('--all', 'Install workflows for all known harnesses; skip the prompt')
    .option('--no-prompt', 'Skip the interactive harness prompt (use with --harness or --all)')
    .option('--no-install', 'Skip installing @autonomos/cli as devDependency; use npx instead')
    .option(
        '-f, --force',
        'Install in cwd even if a parent project root is detected (also via AUTONOMOS_FORCE=1)'
    )
    .action(
        async (opts: {
            dryRun?: boolean
            harness?: string[]
            all?: boolean
            prompt?: boolean
            install?: boolean
            force?: boolean
        }) => {
            try {
                const result = await init({
                    dryRun: opts.dryRun,
                    harnesses: opts.harness,
                    all: opts.all,
                    noPrompt: opts.prompt === false,
                    noInstall: opts.install === false,
                    force: opts.force,
                })

                if (!result.success) {
                    console.error(pc.red(`\n❌ ${result.message}`))
                    process.exit(1)
                }

                if (result.dryRun) {
                    console.log(pc.cyan(`\n🔍 ${result.message} (dry-run)`))
                } else {
                    console.log(pc.green(`\n✅ ${result.message}`))
                }

                if (result.created.length > 0) {
                    console.log(`\n${pc.bold(result.dryRun ? 'Would create:' : 'Created:')}`)
                    result.created.forEach(file =>
                        console.log(`  ${pc.blue('📄')} ${pc.white(file)}`)
                    )
                }

                if (result.harnessFiles && result.harnessFiles.length > 0) {
                    console.log(`\n${pc.bold('Harness workflow files:')}`)
                    result.harnessFiles.forEach(file =>
                        console.log(`  ${pc.cyan('⚙️ ')} ${pc.white(file)}`)
                    )
                }

                if (result.warnings.length > 0) {
                    console.log(pc.yellow('\nWarnings:'))
                    result.warnings.forEach(warn => console.log(`  ${pc.yellow('⚠️')}  ${warn}`))
                }
            } catch (err) {
                const message = err instanceof Error ? err.message : String(err)
                console.error(pc.red(`\n❌ ${message}`))
                process.exit(1)
            }
        }
    )

program
    .command('update')
    .description('Update the Protocol to the latest version')
    .addHelpText(
        'after',
        `
This command updates the managed protocol artifacts embedded in the CLI.
Your ${pc.white('AGENT.md')}, ${pc.white('TASKS.md')}, ${pc.white('ISSUES.md')},
worklogs, archives, specifications, decisions, and user documentation are preserved.
Installing an update never archives project records automatically.

It also:
  - Refreshes the @autonomos/cli devDependency in your package.json to the
    current CLI version (useful when an older init pinned an unresolvable
    version such as ^0.2.0).
  - When ${pc.white('--harness')} or ${pc.white('--all')} is passed, installs
    the workflow files for the given harness(es). This is the recommended
    way to add a new AI harness to an already-initialized project.

${pc.bold('Version comparison:')}
  - If your project has an older version: Updates to the new version
  - If your project has a newer version: Warns you to update the CLI
  - If versions match: No action needed (but the devDependency is still
    refreshed and any newly requested harnesses are still installed)

${pc.bold('Examples:')}
  $ ${pc.cyan('autonomos update')}
  $ ${pc.cyan('autonomos update --harness opencode')}
  $ ${pc.cyan('autonomos update --harness opencode --harness kilocode')}
  $ ${pc.cyan('autonomos update --all')}
`
    )
    .option(
        '--harness <name...>',
        'Install workflow files for the specified harness id(s) in addition to refreshing existing ones'
    )
    .option(
        '--all',
        'Install workflow files for every known harness in addition to refreshing existing ones'
    )
    .action((opts: { harness?: string[]; all?: boolean }) => {
        const result = update({ harnesses: opts.harness, all: opts.all })

        if (!result.success) {
            if (result.cliOutdated) {
                console.error(pc.yellow(`\n⚠️  ${result.message}`))
            } else {
                console.error(pc.red(`\n❌ ${result.message}`))
            }
            process.exit(1)
        }

        console.log(pc.green(`\n✅ ${result.message}`))
    })

program
    .command('status')
    .description('Show project status and task summary')
    .addHelpText(
        'after',
        `
Displays information about the current project:
  - Protocol version
  - Protocol artifact integrity for the installed version
  - CLI version used for initialization
  - Current task registry summary (todo, in-progress, done, blocked)
  - Context budgets: closed records left in current registries, oversized
    TASKS.md/ISSUES.md/AGENT.md/task entries/worklogs, outdated artifact format.
    Advisory unless --strict.
  - Recording: a change since HEAD (or --since <rev>) with no task edit,
    worklog or closure yet. Advisory.
  - Record loss: tasks or issues removed or shortened since HEAD (or --since
    <rev>) whose words the change adds nowhere else. Close records with
    \`autonomos close\`; move evidence to a worklog. Advisory unless --strict.
    A clean status checks structure only; it does not mean the work is done.
  - With --history: separate archived counts and task ID collisions
    Only archive/**/TASKS.md registries are counted; history is not read by default.
    Archived does not imply completed. Read diagnostics and partial counts are explicit.
  - With --recent N: the last N closed tasks and issues, one line each, newest first.
    Reads only the two closed registries; no archive file listing or full-file read.

${pc.bold('Examples:')}
  $ ${pc.cyan('autonomos status')}
  $ ${pc.cyan('autonomos status --history')}
  $ ${pc.cyan('autonomos status --recent 5')}   ${pc.dim('# compact closed-record view')}
  $ ${pc.cyan('autonomos status --strict')}
  $ ${pc.cyan('autonomos status --since main')}   ${pc.dim('# review a branch')}
`
    )
    .option('--history', 'Include archived task registries and check reserved task IDs')
    .option('--strict', 'Exit non-zero when context-budget or record-loss findings exist')
    .option('--since <rev>', 'Git revision to check record loss against (default: HEAD)')
    .option('--recent <n>', 'Show the last N closed records as one compact line each')
    .action((opts: { history?: boolean; strict?: boolean; since?: string; recent?: string }) => {
        const recent = opts.recent === undefined ? undefined : Number(opts.recent)
        if (recent !== undefined && (!Number.isInteger(recent) || recent < 1)) {
            console.error(pc.red('\n❌ --recent must be a positive integer'))
            process.exit(1)
        }
        const result = status({ history: opts.history, since: opts.since, recent })

        if (!result.success) {
            console.error(pc.red(`\n❌ ${result.message}`))
            process.exit(1)
        }

        console.log(
            `\n${pc.bold('📦 Protocol')} ${pc.green(`v${result.protocolVersion}`)} ${pc.dim(`(CLI v${result.cliVersion})`)}`
        )

        if (result.artifactIntegrity === 'valid') {
            console.log(`   ${pc.green('✓ Artifacts match the published protocol version')}`)
        } else if (result.artifactIntegrity === 'drifted') {
            console.log(`   ${pc.red('✗ Protocol artifact drift detected')}`)
            for (const file of result.driftedArtifacts ?? []) {
                console.log(`     ${pc.red('•')} ${file}`)
            }
            console.log(`   ${pc.dim('Run `autonomos update` to restore canonical artifacts.')}`)
        } else {
            console.log(
                `   ${pc.yellow('! Artifact integrity is unverifiable with this CLI version')}`
            )
        }

        if (result.taskSummary) {
            const s = result.taskSummary
            console.log(`\n${pc.bold('📋 Current tasks:')} ${pc.cyan(s.total)} total`)
            console.log(`   ${pc.white('⬜ Todo:')} ${pc.white(s.todo)}`)
            console.log(`   ${pc.blue('🔄 In Progress:')} ${pc.blue(s.inProgress)}`)
            console.log(`   ${pc.green('✅ Done:')} ${pc.green(s.done)}`)
            if (s.blocked > 0) {
                console.log(`   ${pc.red('🚫 Blocked:')} ${pc.red(s.blocked)}`)
            }
        }
        if (result.archivedTaskSummary) {
            const s = result.archivedTaskSummary
            console.log(
                `\n${pc.bold('Historical task records:')} ${s.total}${result.historyComplete ? '' : ' (incomplete scan)'}`
            )
            console.log(
                `   Todo: ${s.todo}; in progress: ${s.inProgress}; done: ${s.done}; blocked: ${s.blocked}`
            )
            console.log(
                pc.dim(
                    '   Historical status is not current work; archived does not mean completed.'
                )
            )
            if (result.closedFollowUps?.length)
                console.log(
                    `   Closed records still mentioning unfinished work (${result.closedFollowUps.length}): ${result.closedFollowUps.join(', ')}`
                )
        }
        if (result.recentClosed) {
            const view = result.recentClosed
            const shown = [...view.tasks, ...view.issues]
            const count = `${view.tasks.length} task(s), ${view.issues.length} issue(s)`
            console.log(
                `\n${pc.bold('📚 Recently closed:')} ${shown.length ? count : pc.dim('none')}`
            )
            for (const entry of shown) {
                const date = entry.date ? `${entry.date} ` : ''
                console.log(`   ${pc.dim(date)}${pc.white(entry.id)}  ${entry.title}`)
            }
        }
        const migrationNotice = agentMigrationNotice(result.pendingAgentMigrations ?? [])
        if (migrationNotice) console.log(`\n${pc.yellow(migrationNotice)}`)

        const findings = result.budgetFindings ?? []
        console.log(
            `\n${pc.bold('📏 Context budgets:')} ${findings.length ? pc.yellow(`${findings.length} finding(s)`) : pc.green('within budget')} ${pc.dim(`(artifact format ${result.artifactFormat})`)}`
        )
        for (const finding of findings) {
            console.log(`   ${pc.yellow('•')} ${pc.white(finding.path)}: ${finding.message}`)
            if (finding.items?.length) {
                const shown = finding.items.slice(0, 5).join(', ')
                const more = finding.items.length > 5 ? `, +${finding.items.length - 5} more` : ''
                console.log(`     ${pc.dim(shown + more)}`)
            }
        }
        if (findings.length && opts.strict) process.exitCode = 1
        const losses = result.recordLoss ?? []
        if (result.recordBaseError) {
            console.warn(pc.yellow(`! ${result.recordBaseError}`))
            process.exitCode = 1
        } else if (result.recordBase) {
            console.log(
                `\n${pc.bold('🧾 Record loss:')} ${losses.length ? pc.yellow(`${losses.length} finding(s)`) : pc.green('none')} ${pc.dim(`(since ${result.recordBase})`)}`
            )
            for (const loss of losses) {
                const what =
                    loss.change === 'removed'
                        ? `removed from ${loss.kind === 'task' ? 'TASKS.md' : 'ISSUES.md'}`
                        : 'shortened'
                console.log(
                    `   ${pc.yellow('•')} ${pc.white(loss.id)} ${what}: ${loss.lostWords} words not found in the change or the files it links to`
                )
            }
            if (losses.length) {
                console.log(
                    pc.dim(
                        '   Check each one: restore the text, close finished records with `autonomos close`, or move evidence to a worklog. Never delete content to satisfy a finding.'
                    )
                )
                if (opts.strict) process.exitCode = 1
            }
            if (result.unrecorded)
                console.log(
                    `\n${pc.bold('📝 Recording:')} ${pc.yellow(`changes since ${result.recordBase} have no task edit, worklog or closure yet.`)}\n   ${pc.dim('Register the task in TASKS.md, write its worklog (unless S), then `autonomos close <ID>`. A clean status does not mean the work is recorded.')}`
                )
        }
        for (const warning of result.warnings ?? []) console.warn(pc.yellow(`! ${warning}`))
        if (result.duplicateTaskIds?.length) {
            console.warn(pc.yellow(`! Duplicate task IDs: ${result.duplicateTaskIds.join(', ')}`))
        }
        if (result.warnings?.length || result.duplicateTaskIds?.length) process.exitCode = 1
    })

program
    .command('close')
    .description(
        'Move finished tasks or issues from current registries to .autonomos/archive/closed/'
    )
    .argument('<ids...>', 'Task or issue IDs')
    .option('--date <YYYY-MM-DD>', 'Completion date to record (default: today)')
    .option('--abandoned <reason>', 'Close unfinished tasks as abandoned, recording the reason')
    .option('-n, --dry-run', 'Report what would move without writing')
    .addHelpText(
        'after',
        `
A task must be marked [x] (a \`Completed:\` date is added when missing) unless
--abandoned is given. An issue must be resolved, declined, closed or superseded.
Entries are moved intact; relative links are repaired for the new location.

${pc.bold('Examples:')}
  $ ${pc.cyan('autonomos close PROTO-15')}
  $ ${pc.cyan('autonomos close PROTO-15 ISSUE-05')}
  $ ${pc.cyan('autonomos close SPIKE-02 --abandoned "superseded by PROTO-15"')}
`
    )
    .action((ids: string[], opts: { date?: string; abandoned?: string; dryRun?: boolean }) => {
        const result = close({ ids, ...opts })
        if (!result.success) {
            console.error(pc.red(`\n❌ ${result.message}`))
            process.exit(1)
        }
        console.log(pc.green(`✅ ${result.message}`))
    })

program
    .command('closed')
    .description('Show one closed task or issue by ID, without reading a whole registry')
    .argument('<id>', 'Task or issue ID')
    .addHelpText(
        'after',
        `
Reads only the two registries under .autonomos/archive/closed/. When several
records share an ID, all of them are shown so the match is never guessed.

${pc.bold('Examples:')}
  $ ${pc.cyan('autonomos closed PROTO-15')}
  $ ${pc.cyan('autonomos closed ISSUE-05')}
`
    )
    .action((id: string) => {
        const result = closed({ id })
        if (!result.success) {
            console.error(pc.red(`\n❌ ${result.message}`))
            process.exit(1)
        }
        for (const entry of result.entries) {
            const label = entry.kind === 'task' ? 'Task' : 'Issue'
            const date = entry.date ? pc.dim(` — closed ${entry.date}`) : ''
            console.log(`\n${pc.bold(`${label} ${entry.id}`)}${date}`)
            console.log(entry.text.trim())
        }
        if (result.entries.length > 1)
            console.log(pc.yellow(`\n! ${result.entries.length} records share this ID.`))
    })

for (const [command, kind, description] of [
    ['tasks', 'task', 'Show a compact view of open tasks'],
    ['issues', 'issue', 'Show a compact view of open issues'],
] as const) {
    program
        .command(command)
        .description(description)
        .option('--limit <n>', 'Maximum number of records to show (default: 20)')
        .action((opts: { limit?: string }) => {
            const limit = opts.limit === undefined ? undefined : Number(opts.limit)
            if (limit !== undefined && (!Number.isInteger(limit) || limit < 1)) {
                console.error(pc.red('\n❌ --limit must be a positive integer'))
                process.exit(1)
            }
            console.log(openView({ kind, limit }))
        })
}

program
    .command('new-id')
    .description('Generate a collision-free record ID for a new task or issue')
    .argument('<prefix>', 'ID prefix, for example PROTO or ISSUE')
    .addHelpText(
        'after',
        `
The prefix is uppercased and the suffix is random, so parallel branches and
worktrees can allocate IDs without coordinating. Check the registry before use
as usual; this only removes the "next number" race.

${pc.bold('Examples:')}
  $ ${pc.cyan('autonomos new-id PROTO')}
  $ ${pc.cyan('autonomos new-id ISSUE')}
`
    )
    .action((prefix: string) => {
        console.log(newRecordId(prefix))
    })

program
    .command('migrate')
    .description('Upgrade project records to the current artifact format')
    .option('-n, --dry-run', 'Report the plan without writing')
    .addHelpText(
        'after',
        `
Mechanical, content-preserving upgrade to the current artifact format (5):
Run it with the latest published CLI installed; an older CLI migrates
only to its own format.
  - completed tasks (including checked items without a **[ID]** tag) and
    closed issues move to .autonomos/archive/closed/
  - format 1 worklogs move to .autonomos/archive/worklogs-format-1/ so they
    stop serving as examples for new worklogs
  - Markdown references to moved files are repaired across the project
  - PERSONA.md is created when upgrading older records if it is absent
  - the archive index and manifest record the change
  - git-ignored worklogs stay ignored at their new location
Nothing is deleted or rewritten. Commit unrelated changes first (registering the
migration task is fine) so the diff stays reviewable. Closed records that still
mention unfinished work are listed: move each follow-up to an open record.
Rerun after merging into a checkout that holds git-ignored legacy worklogs.
Remaining findings (AGENT.md size, long open tasks) are part of the same upgrade:
resolve them with /reconcile in the same task. The command ends with next steps.

${pc.bold('Examples:')}
  $ ${pc.cyan('autonomos migrate --dry-run')}
  $ ${pc.cyan('autonomos migrate')}
`
    )
    .action((opts: { dryRun?: boolean }) => {
        const result = migrate({ dryRun: opts.dryRun })
        if (!result.success) {
            console.error(pc.red(`\n❌ ${result.message}`))
            process.exit(1)
        }
        console.log(pc.green(`\n✅ ${result.message}`))
        const kb = (n: number): string => `${(n / 1000).toFixed(1)} KB`
        if (result.bytes) {
            console.log(
                `   TASKS.md: ${kb(result.bytes.tasks[0])} → ${kb(result.bytes.tasks[1])} (${result.closedTasks.length} closed tasks moved)`
            )
            console.log(
                `   ISSUES.md: ${kb(result.bytes.issues[0])} → ${kb(result.bytes.issues[1])} (${result.closedIssues.length} closed issues moved)`
            )
        }
        console.log(`   Closed records converted to files: ${result.convertedClosedFiles}`)
        console.log(`   Open records converted to files: ${result.convertedOpenFiles}`)
        console.log(`   Worklogs quarantined: ${result.movedWorklogs}`)
        console.log(`   Files with repaired references: ${result.rewrittenFiles.length}`)
        for (const note of result.notes) console.log(`   ${pc.cyan('ℹ')} ${note}`)
        if (result.followUps.length) {
            // Print every ID; `status --history` lists them again later.
            const shown = result.followUps.join(', ')
            console.log(
                pc.yellow(
                    `\n⚠ ${result.followUps.length} closed record(s) still mention unfinished work (unchecked items, follow-ups): ${shown}`
                )
            )
            console.log(
                '   Make sure each follow-up lives in an open task or issue before relying on the archive.'
            )
        }
        if (result.findings.length) {
            console.log(pc.bold('\nRemaining findings (part of this upgrade):'))
            for (const finding of result.findings)
                console.log(`   ${pc.yellow('•')} ${finding.path}: ${finding.message}`)
        }
        if (result.nextSteps.length) {
            console.log(pc.bold('\nNext steps — the upgrade is not finished until they are done:'))
            result.nextSteps.forEach((step, i) => console.log(`   ${i + 1}. ${step}`))
        }
    })

program
    .command('agents')
    .description('List all AGENT.md files in the project, or the ancestor chain for a path')
    .argument(
        '[path]',
        'Optional file or folder. When provided, return the ordered list of ancestor AGENT.md files (root -> target) instead of the full tree.'
    )
    .option('-a, --all', 'In tree mode: search from project root instead of current directory')
    .addHelpText(
        'after',
        `
This command has two modes:

${pc.bold('Tree mode')} (default, or with ${pc.cyan('--all')}):
  Discover and display all ${pc.white('AGENT.md')} files in a tree structure.
  Used at session start to get the broader fractal picture of the project.

${pc.bold('Ancestors mode')} (with a positional ${pc.cyan('<path>')} argument):
  Return the ordered list of ${pc.white('AGENT.md')} files on the path from the
  target up to the project root. Root-first; non-existent ancestors are
  silently skipped. Used at task start to get the precise fractal context
  for the file or folder being worked on.

${pc.bold('Examples:')}
  $ ${pc.cyan('autonomos agents')}                                    # Tree, from current dir
  $ ${pc.cyan('autonomos agents --all')}                              # Tree, from project root
  $ ${pc.cyan('autonomos agents apps/web')}                           # Ancestors for apps/web
  $ ${pc.cyan('autonomos agents apps/web/components/ui/button.tsx')}  # Ancestors for a file
`
    )
    .action((path: string | undefined, opts: { all?: boolean }) => {
        const result = agents({ all: opts.all, target: path })

        if (!result.success) {
            console.error(
                pc.red(`
❌ ${result.message}`)
            )
            process.exit(1)
        }

        if (result.mode === 'ancestors') {
            console.log(
                pc.cyan(`
🔍 ${result.message}`)
            )
        } else {
            console.log('\n' + (result.tree ?? result.message))
            console.log(
                pc.dim(`
${result.message}`)
            )
        }
    })

program
    .command('version')
    .description('Show the current Protocol version')
    .action(() => {
        console.log(
            `${pc.bold('Agent Protocol')} ${pc.green(`v${PROTOCOL_VERSION}`)} ${pc.dim(`(CLI v${CLI_VERSION})`)}`
        )
    })

program.parse()
