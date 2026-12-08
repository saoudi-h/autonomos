import {
    existsSync,
    mkdirSync,
    readFileSync,
    readdirSync,
    unlinkSync,
    writeFileSync,
} from 'node:fs'
import { join } from 'node:path'

import { AUTONOMOS_DIR, OPEN_ISSUES_DIR, OPEN_TASKS_DIR } from '../constants'
import { parseClosedFiles, type ClosedEntry } from './closed-view'

export type OpenKind = 'task' | 'issue'

function openDir(root: string, kind: OpenKind): string {
    return join(root, AUTONOMOS_DIR, kind === 'task' ? OPEN_TASKS_DIR : OPEN_ISSUES_DIR)
}

/** Read one file per open record. Missing directory means no records. */
export function readOpenRecords(root: string, kind: OpenKind): ClosedEntry[] {
    try {
        const dir = openDir(root, kind)
        const files = readdirSync(dir)
            .filter(name => name.endsWith('.md'))
            .sort()
            .map(name => ({ name, text: readFileSync(join(dir, name), 'utf8') }))
        return parseClosedFiles(files, kind)
    } catch {
        return []
    }
}

/** Exclusive create: two agents cannot overwrite each other's new record. */
export function writeOpenRecord(root: string, kind: OpenKind, id: string, text: string): string {
    const dir = openDir(root, kind)
    mkdirSync(dir, { recursive: true })
    const path = join(dir, `${id}.md`)
    writeFileSync(path, `${text.trimEnd()}\n`, { flag: 'wx' })
    return path
}

export function deleteOpenRecord(root: string, kind: OpenKind, id: string): boolean {
    const path = join(openDir(root, kind), `${id}.md`)
    if (!existsSync(path)) return false
    unlinkSync(path)
    return true
}

/** Compact, bounded view; one line per record, no archive traversal. */
export function renderOpenView(records: ClosedEntry[], kind: OpenKind, limit = 20): string {
    const title = kind === 'task' ? 'Tasks' : 'Issues'
    const sorted = [...records].sort((a, b) => a.id.localeCompare(b.id))
    const strip = kind === 'task' ? /^[-*] \[[ x/!]\] \*\*\[[^\]]+\]\*\*\s*/ : /^##\s+\[[^\]]+\]\s*/
    const lines = sorted.slice(-limit).map(record => {
        const first =
            record.text
                .split(/\r?\n/)
                .find(line => line.trim())
                ?.trim() ?? ''
        return `${record.id}  ${first.replace(strip, '')}`
    })
    return `${title} (${sorted.length}):\n${lines.join('\n')}\n`
}
