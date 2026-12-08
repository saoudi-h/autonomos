import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import {
    ARCHIVE_DIR,
    AUTONOMOS_DIR,
    CLOSED_DIR,
    CLOSED_ISSUES_DIR,
    CLOSED_TASKS_DIR,
    findClosedEntries,
    findProjectRoot,
    ISSUES_FILE,
    TASKS_FILE,
    type ClosedEntry,
    type ClosedFileInput,
} from '@autonomos/core'

export interface ClosedLayout {
    tasksFiles: ClosedFileInput[]
    issuesFiles: ClosedFileInput[]
    legacyTasks?: string
    legacyIssues?: string
}

/** All closed-record locations: format-4 files and the legacy registries. */
export function readClosedLayout(cwd: string): ClosedLayout {
    const root = findProjectRoot(cwd) ?? cwd
    const dir = join(root, AUTONOMOS_DIR, ARCHIVE_DIR, CLOSED_DIR)
    const read = (file: string): string | undefined => {
        const path = join(dir, file)
        return existsSync(path) ? readFileSync(path, 'utf8') : undefined
    }
    const files = (subdir: string): ClosedFileInput[] => {
        try {
            return readdirSync(join(dir, subdir))
                .filter(name => name.endsWith('.md'))
                .sort()
                .map(name => ({ name, text: readFileSync(join(dir, subdir, name), 'utf8') }))
        } catch {
            return []
        }
    }
    return {
        tasksFiles: files(CLOSED_TASKS_DIR),
        issuesFiles: files(CLOSED_ISSUES_DIR),
        legacyTasks: read(TASKS_FILE),
        legacyIssues: read(ISSUES_FILE),
    }
}

export interface ClosedOptions {
    cwd?: string
    id: string
}

export interface ClosedResult {
    success: boolean
    message?: string
    entries: ClosedEntry[]
}

/** Show one closed record by ID, from files or the legacy registries. */
export function closed(options: ClosedOptions): ClosedResult {
    const layout = readClosedLayout(options.cwd ?? process.cwd())
    const entries = [
        ...findClosedEntries(layout.legacyTasks, 'task', options.id, layout.tasksFiles),
        ...findClosedEntries(layout.legacyIssues, 'issue', options.id, layout.issuesFiles),
    ]
    return entries.length
        ? { success: true, entries }
        : {
              success: false,
              message: `${options.id} is not in the closed registries.`,
              entries,
          }
}
