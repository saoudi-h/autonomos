import { execFileSync } from 'node:child_process'
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

import {
    ARCHIVE_DIR,
    AUTONOMOS_DIR,
    checkContextBudgets,
    CLOSED_DIR,
    findRecordLoss,
    ISSUES_FILE,
    LEGACY_WORKLOGS_DIR,
    MANIFEST_FILE,
    manifestArtifactFormat,
    mentionsUnfinishedWork,
    OPEN_TASKS_DIR,
    parseClosedFiles,
    parseIssueEntries,
    parseManifest,
    parseTaskEntries,
    readOpenRecords,
    readTaskRegistry,
    recentClosed,
    TASKS_FILE,
    WORKLOGS_DIR,
    type BudgetFinding,
    type Manifest,
    type RecentClosed,
    type RecordLoss,
    type TaskReference,
} from '@autonomos/core'
import { pendingAgentMigrations } from '../agent-migrations'
import { verifyProtocolArtifacts, type ArtifactIntegrity } from '../protocol-artifacts'
import { readClosedLayout } from './closed'

interface StatusOptions {
    cwd?: string
    history?: boolean
    /** Show the last N closed records without listing archive files. */
    recent?: number
    /** Git revision to compare records with (default: HEAD, i.e. uncommitted changes). */
    since?: string
}

interface TaskSummary {
    total: number
    todo: number
    inProgress: number
    done: number
    blocked: number
}

export interface StatusResult {
    success: boolean
    message: string
    protocolVersion?: string
    cliVersion?: string
    initialized: boolean
    taskSummary?: TaskSummary
    archivedTaskSummary?: TaskSummary
    /** With history: closed records (archive/closed/) that still mention unfinished work. */
    closedFollowUps?: string[]
    /** With --recent: a bounded, compact view of the last closed records. */
    recentClosed?: RecentClosed
    historyComplete?: boolean
    duplicateTaskIds?: string[]
    warnings?: string[]
    artifactIntegrity?: ArtifactIntegrity
    driftedArtifacts?: string[]
    artifactFormat?: number
    pendingAgentMigrations?: string[]
    /** Advisory context-budget findings. */
    budgetFindings?: BudgetFinding[]
    /** Records removed or shortened without their content being kept elsewhere. */
    recordLoss?: RecordLoss[]
    /** The change since `recordBase` has no task edit, worklog or closure yet. */
    unrecorded?: boolean
    /** Revision the record comparison used, when it ran. */
    recordBase?: string
    /** Why the record comparison could not run with an explicit `since`. */
    recordBaseError?: string
}

function git(cwd: string, args: string[], input?: string): string | undefined {
    try {
        return execFileSync('git', args, {
            cwd,
            input,
            encoding: 'utf8',
            stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'ignore'],
            maxBuffer: 64 * 1024 * 1024,
        })
    } catch {
        return undefined
    }
}

/**
 * Compare current registries with a git revision. The added text is every line
 * the change adds (tracked diff plus untracked Markdown), where moved content lands.
 */
function checkRecordLoss(
    cwd: string,
    since: string
): { losses?: RecordLoss[]; unrecorded?: boolean; error?: string } {
    if (git(cwd, ['rev-parse', '--verify', '--quiet', `${since}^{commit}`]) === undefined)
        return { error: `Unknown git revision: ${since}` }
    const show = (file: string): string =>
        git(cwd, ['show', `${since}:./${AUTONOMOS_DIR}/${file}`]) ?? ''
    const read = (file: string): string => {
        const path = join(cwd, AUTONOMOS_DIR, file)
        return existsSync(path) ? readFileSync(path, 'utf8') : ''
    }
    // Added lines per file (paths relative to the project root).
    const addedByFile = new Map<string, string[]>()
    const add = (path: string, text: string): void => {
        addedByFile.set(path, [...(addedByFile.get(path) ?? []), text])
    }
    const diff =
        git(cwd, ['diff', '--no-color', '--no-ext-diff', '--relative', '-U0', since, '--', '.']) ??
        ''
    let file = ''
    for (const line of diff.split('\n')) {
        if (line.startsWith('+++ ')) file = line.slice(4).replace(/^b\//, '')
        else if (line.startsWith('diff --git ')) file = ''
        else if (line.startsWith('+') && file) add(file, line.slice(1))
    }
    const changed = (git(cwd, ['diff', '--name-only', '--relative', since, '--', '.']) ?? '')
        .split('\n')
        .filter(Boolean)
    const untracked = (git(cwd, ['ls-files', '--others', '--exclude-standard', '--', '.']) ?? '')
        .split('\n')
        .filter(Boolean)
    // An untracked copy of a deleted file is a move, not new text (git shows it as a
    // rename once committed); counting it would make the verdict change on commit.
    const deletedBlobs = new Set(
        (
            git(cwd, [
                'diff',
                '--raw',
                '--no-abbrev',
                '--no-renames',
                '--relative',
                since,
                '--',
                '.',
            ]) ?? ''
        )
            .split('\n')
            .map(line => line.match(/^:\S+ \S+ (\S+) \S+ D\t/)?.[1])
            .filter((sha): sha is string => Boolean(sha))
    )
    const markdown = untracked.filter(p => /\.mdx?$/.test(p))
    const hashes = markdown.length
        ? (git(cwd, ['hash-object', '--stdin-paths'], markdown.join('\n')) ?? '').split('\n')
        : []
    for (const [index, path] of markdown.entries()) {
        const hash = hashes[index] ?? ''
        if (deletedBlobs.has(hash)) continue
        try {
            for (const line of readFileSync(join(cwd, path), 'utf8').split('\n')) add(path, line)
        } catch {
            // Unreadable files cannot hold moved content.
        }
    }
    const before = { tasks: show(TASKS_FILE), issues: show(ISSUES_FILE) }
    const baseDate = (git(cwd, ['log', '-1', '--format=%cs', since]) ?? '').trim()
    const baseTasks = new Set(before.tasks.split('\n').map(taskKey).filter(Boolean))
    const dot = `${AUTONOMOS_DIR}/`
    const touched = [...changed, ...untracked]
    // Work is recorded once the change writes a worklog, edits a task line, or closes a record.
    const recorded =
        touched.some(
            p => /^\.autonomos\/worklogs\/.+\.mdx?$/.test(p) && existsSync(join(cwd, p))
        ) ||
        // A new task or status change counts; moved lines and repaired links do not.
        (addedByFile.get(`${dot}${TASKS_FILE}`) ?? []).some(l => {
            const key = taskKey(l)
            return key !== undefined && !baseTasks.has(key)
        }) ||
        (addedByFile.get(`${dot}${ARCHIVE_DIR}/${CLOSED_DIR}/${TASKS_FILE}`) ?? []).some(
            l =>
                /^## Closed \d{4}-\d{2}-\d{2}/.test(l) ||
                // `close` into an existing same-day group adds no heading; its stamp is
                // not older than the base (migrate never invents dates).
                (TASK_LINE.test(l) &&
                    (l.match(/`(?:Completed|Abandoned): (\d{4}-\d{2}-\d{2})`/)?.[1] ?? '') >=
                        baseDate &&
                    baseDate !== '')
        )
    const losses =
        before.tasks || before.issues
            ? findRecordLoss(
                  before,
                  { tasks: read(TASKS_FILE), issues: read(ISSUES_FILE) },
                  [...addedByFile.values()].flat().join('\n'),
                  (text, id) => {
                      const archived = archivedText(cwd, id)
                      return `${readLinkedMarkdown(cwd, `${text}\n${archived}`)}\n${archived}`
                  }
              )
            : []
    return { losses, unrecorded: touched.length > 0 && !recorded }
}

const TASK_LINE = /^\s*- \[([ x/!])\] \*\*\[([^\]]+)\]\*\*/

/** `status:ID` of a task line, e.g. `/:PROTO-18`. */
function taskKey(line: string): string | undefined {
    const match = line.match(TASK_LINE)
    return match ? `${match[1]}:${match[2]}` : undefined
}

function allClosedEntries(root: string) {
    const layout = readClosedLayout(root)
    return [
        ...parseClosedFiles(layout.tasksFiles, 'task'),
        ...parseClosedFiles(layout.issuesFiles, 'issue'),
        ...parseTaskEntries(layout.legacyTasks ?? ''),
        ...parseIssueEntries(layout.legacyIssues ?? ''),
    ]
}

function closedFollowUps(root: string): string[] {
    return allClosedEntries(root)
        .filter(e => mentionsUnfinishedWork(e.text))
        .map(e => e.id)
}

/** Archived (closed) records and worklogs for this ID: closing or deduplicating keeps content there. */
function archivedText(root: string, id: string): string {
    // Worklogs follow `YYYY-MM-DD-<ID>.md`, whether or not a record links them.
    const worklogs = [
        join(root, AUTONOMOS_DIR, WORKLOGS_DIR),
        join(root, AUTONOMOS_DIR, ARCHIVE_DIR, LEGACY_WORKLOGS_DIR),
    ].flatMap(folder => {
        try {
            return readdirSync(folder)
                .filter(name => name.endsWith(`-${id}.md`))
                .map(name => readFileSync(join(folder, name), 'utf8'))
        } catch {
            return []
        }
    })
    return allClosedEntries(root)
        .filter(e => e.id === id)
        .map(e => e.text)
        .concat(worklogs)
        .join('\n')
}

/** Contents of the project Markdown files a record links to (worklogs, specs). */
function readLinkedMarkdown(root: string, text: string): string {
    const dot = join(root, AUTONOMOS_DIR)
    const contents: string[] = []
    const seen = new Set<string>()
    for (const [link] of text.matchAll(/[\w./-]+\.mdx?\b/g)) {
        const name = link.replace(/^\.\//, '')
        const candidates = [resolve(root, name), resolve(dot, name)]
        // Format-1 worklogs moved to the legacy archive after the entry was written.
        const worklog = name.match(/(?:^|\/)worklogs\/(.+)$/)?.[1]
        if (worklog) candidates.push(join(dot, ARCHIVE_DIR, LEGACY_WORKLOGS_DIR, worklog))
        const path = candidates.find(c => !relative(root, c).startsWith('..') && existsSync(c))
        if (!path || seen.has(path)) continue
        seen.add(path)
        try {
            contents.push(readFileSync(path, 'utf8'))
        } catch {
            // A directory or unreadable file holds no record text.
        }
    }
    return contents.join('\n')
}

function recentClosedRecords(cwd: string, limit: number): RecentClosed {
    const layout = readClosedLayout(cwd)
    return recentClosed(
        layout.legacyTasks,
        layout.legacyIssues,
        limit,
        layout.tasksFiles,
        layout.issuesFiles
    )
}

/**
 * Get project status and task summary
 */
export function status(options: StatusOptions = {}): StatusResult {
    const cwd = options.cwd ?? process.cwd()

    // Check if initialized
    const autonomosDir = join(cwd, AUTONOMOS_DIR)
    const manifestPath = join(autonomosDir, MANIFEST_FILE)

    if (existsSync(autonomosDir) && !lstatSync(autonomosDir).isDirectory()) {
        return {
            success: false,
            message: 'Expected a regular .autonomos directory; symbolic links are not followed.',
            initialized: false,
        }
    }

    if (!existsSync(manifestPath)) {
        return {
            success: false,
            message: 'Project not initialized. Run `autonomos init` first.',
            initialized: false,
        }
    }

    // Read manifest
    let manifest: Manifest
    try {
        const manifestContent = readFileSync(manifestPath, 'utf-8')
        manifest = parseManifest(manifestContent)
    } catch {
        return {
            success: false,
            message: 'Could not read manifest.json',
            initialized: true,
        }
    }

    const artifactFormat = manifestArtifactFormat(manifest)
    // History stays opt-in: ordinary bootstrap must not traverse archives.
    let taskSummary: TaskSummary | undefined
    const registry = readTaskRegistry(cwd, { history: options.history })
    const summarize = (tasks: TaskReference[]): TaskSummary => ({
        total: tasks.length,
        todo: tasks.filter(t => t.status === 'TODO').length,
        inProgress: tasks.filter(t => t.status === 'IN_PROGRESS').length,
        done: tasks.filter(t => t.status === 'DONE').length,
        blocked: tasks.filter(t => t.status === 'BLOCKED').length,
    })
    const openDir = join(autonomosDir, OPEN_TASKS_DIR)
    if (artifactFormat >= 5 && existsSync(openDir)) {
        const openTasks = readOpenRecords(cwd, 'task')
        const statusOf = (text: string): TaskReference['status'] => {
            const char = text.match(/^\s*- \[([ x/!])\]/)?.[1] ?? ' '
            return char === 'x'
                ? 'DONE'
                : char === '/'
                  ? 'IN_PROGRESS'
                  : char === '!'
                    ? 'BLOCKED'
                    : 'TODO'
        }
        taskSummary = summarize(
            openTasks.map(record => ({
                id: record.id,
                status: statusOf(record.text),
                line: 1,
                path: relative(cwd, join(openDir, `${record.id}.md`)),
            }))
        )
    } else if (existsSync(join(autonomosDir, TASKS_FILE))) {
        taskSummary = summarize(registry.current)
    }

    const integrity = verifyProtocolArtifacts(cwd, manifest.protocolVersion)
    const base = options.since ?? 'HEAD'
    // Without git (or before the first commit), the default comparison is skipped.
    const loss =
        options.since || git(cwd, ['rev-parse', '--verify', '--quiet', 'HEAD^{commit}'])
            ? checkRecordLoss(cwd, base)
            : {}

    return {
        success: true,
        message: 'Project status retrieved',
        protocolVersion: manifest.protocolVersion,
        cliVersion: manifest.cliVersion,
        initialized: true,
        taskSummary,
        ...(options.history
            ? {
                  archivedTaskSummary: summarize(registry.archived),
                  closedFollowUps: closedFollowUps(cwd),
                  historyComplete: registry.complete,
              }
            : {}),
        ...(options.recent !== undefined
            ? { recentClosed: recentClosedRecords(cwd, options.recent) }
            : {}),
        duplicateTaskIds: registry.duplicateIds,
        warnings: registry.warnings,
        artifactIntegrity: integrity.state,
        driftedArtifacts: integrity.driftedFiles,
        artifactFormat,
        pendingAgentMigrations: pendingAgentMigrations(manifest),
        budgetFindings: checkContextBudgets(cwd, { artifactFormat }),
        ...(loss.losses
            ? { recordLoss: loss.losses, recordBase: base, unrecorded: loss.unrecorded }
            : {}),
        ...(loss.error ? { recordBaseError: loss.error } : {}),
    }
}
