import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import {
    AUTONOMOS_DIR,
    findProjectRoot,
    ISSUES_FILE,
    OPEN_ISSUES_DIR,
    OPEN_TASKS_DIR,
    parseClosedEntries,
    readOpenRecords,
    renderOpenView,
    TASKS_FILE,
    type ClosedEntry,
} from '@autonomos/core'

export interface OpenViewOptions {
    cwd?: string
    kind: 'task' | 'issue'
    limit?: number
}

/** Bounded view of open records from files, with legacy registries as fallback. */
export function openView(options: OpenViewOptions): string {
    const root = findProjectRoot(options.cwd ?? process.cwd()) ?? options.cwd ?? process.cwd()
    const isTask = options.kind === 'task'
    const dir = join(root, AUTONOMOS_DIR, isTask ? OPEN_TASKS_DIR : OPEN_ISSUES_DIR)
    const records: ClosedEntry[] = existsSync(dir)
        ? readOpenRecords(root, options.kind)
        : parseLegacy(root, options.kind)
    return renderOpenView(records, options.kind, options.limit ?? 20).trimEnd()
}

function parseLegacy(root: string, kind: 'task' | 'issue'): ClosedEntry[] {
    const path = join(root, AUTONOMOS_DIR, kind === 'task' ? TASKS_FILE : ISSUES_FILE)
    let content: string
    try {
        content = readFileSync(path, 'utf8')
    } catch {
        return []
    }
    return parseClosedEntries(content, kind)
}
