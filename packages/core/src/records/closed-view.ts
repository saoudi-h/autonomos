import { parseIssueEntries, parseTaskEntries } from './registry-edit'

export interface ClosedEntry {
    id: string
    kind: 'task' | 'issue'
    title: string
    /** Completion date when the record carries one. */
    date?: string
    /** The full record text, unchanged. */
    text: string
    /** Filename when the record came from a format-4 file. */
    filename?: string
}

export interface ClosedFileInput {
    name: string
    text: string
}

const PROVENANCE = /^<!-- closed: (\d{4}-\d{2}-\d{2})(?: \| source: ([^\n>]*))? -->\s*/

/** Strip the machine-readable header so file and registry content compare equal. */
export function parseClosedFile(content: string): {
    text: string
    date?: string
    provenance?: string
} {
    const match = content.match(PROVENANCE)
    if (!match) return { text: content }
    return { text: content.slice(match[0].length), date: match[1], provenance: match[2] }
}

export function serializeClosedFile(text: string, date: string, provenance?: string): string {
    const source = provenance ? ` | source: ${provenance.replace(/-->/g, '')}` : ''
    return `<!-- closed: ${date}${source} -->\n${text.replace(/\s*$/, '')}\n`
}

/** Unique filename for a closure; a repeated ID on the same day gets -2, -3, ... */
export function closedFileName(date: string, id: string, taken: Iterable<string> = []): string {
    const used = new Set(taken)
    const base = `${date}-${id}`
    let name = `${base}.md`
    let suffix = 2
    while (used.has(name)) {
        name = `${base}-${suffix}.md`
        suffix++
    }
    return name
}

const COMPLETION_DATE = /\b(?:Completed|Abandoned):\s*(\d{4}-\d{2}-\d{2})/
const TASK_PREFIX = /^\s*- \[[ x/!]\] \*\*\[[^\]]+\]\*\*\s*/
const ISSUE_PREFIX = /^##\s+\[[^\]]+\]\s*/
const METADATA = /\s+`[^`]+`/g

function describe(text: string, kind: 'task' | 'issue'): { title: string; date?: string } {
    const first =
        text
            .split(/\r?\n/)
            .find(line => line.trim())
            ?.trim() ?? ''
    const prefix = kind === 'task' ? TASK_PREFIX : ISSUE_PREFIX
    const raw = first.replace(prefix, '').replace(METADATA, '').trim()
    return {
        title: raw.length > 80 ? `${raw.slice(0, 79)}…` : raw,
        date: text.match(COMPLETION_DATE)?.[1],
    }
}

/** Parse a closed registry into typed records. Missing or empty content yields none. */
export function parseClosedEntries(
    markdown: string | undefined,
    kind: 'task' | 'issue'
): ClosedEntry[] {
    if (!markdown?.trim()) return []
    const entries = kind === 'task' ? parseTaskEntries(markdown) : parseIssueEntries(markdown)
    return entries.map(entry => ({
        id: entry.id,
        kind,
        ...describe(entry.text, kind),
        text: entry.text,
    }))
}

/** Parse per-record files; the ID always comes from the record, never the filename. */
export function parseClosedFiles(files: ClosedFileInput[], kind: 'task' | 'issue'): ClosedEntry[] {
    return files.flatMap(file => {
        const parsed = parseClosedFile(file.text)
        return parseClosedEntries(parsed.text, kind).map(entry => ({
            ...entry,
            date: entry.date ?? parsed.date,
            filename: file.name,
        }))
    })
}

/** Identity of a closed record across layouts; link depth is not identity. */
export function closedRecordKey(entry: Pick<ClosedEntry, 'id' | 'text'>): string {
    return `${entry.id}\u0000${entry.text.replace(/(?:\.\.\/)+/g, '../').trim()}`
}

export function dedupeClosed(entries: ClosedEntry[]): ClosedEntry[] {
    const seen = new Set<string>()
    return entries.filter(entry => {
        const key = closedRecordKey(entry)
        if (seen.has(key)) return false
        seen.add(key)
        return true
    })
}

/** All closed records carrying an ID, including duplicates from different tasks. */
export function findClosedEntries(
    markdown: string | undefined,
    kind: 'task' | 'issue',
    id: string,
    files: ClosedFileInput[] = []
): ClosedEntry[] {
    return dedupeClosed([
        ...parseClosedFiles(files, kind),
        ...parseClosedEntries(markdown, kind),
    ]).filter(entry => entry.id === id)
}

export interface RecentClosed {
    tasks: ClosedEntry[]
    issues: ClosedEntry[]
}

/** Last `limit` records of each registry, newest first. Append order is chronological. */
export function recentClosed(
    taskMarkdown: string | undefined,
    issueMarkdown: string | undefined,
    limit: number,
    taskFiles: ClosedFileInput[] = [],
    issueFiles: ClosedFileInput[] = []
): RecentClosed {
    const last = (entries: ClosedEntry[]): ClosedEntry[] =>
        entries.slice(Math.max(0, entries.length - Math.max(0, limit))).reverse()
    const collect = (
        kind: 'task' | 'issue',
        markdown: string | undefined,
        files: ClosedFileInput[]
    ) => dedupeClosed([...parseClosedFiles(files, kind), ...parseClosedEntries(markdown, kind)])
    return {
        tasks: last(collect('task', taskMarkdown, taskFiles)),
        issues: last(collect('issue', issueMarkdown, issueFiles)),
    }
}
