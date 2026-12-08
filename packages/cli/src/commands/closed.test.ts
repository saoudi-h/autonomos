import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { closed } from './closed'

const TASKS = `# Closed tasks

- [x] **[T-01]** First \`Completed: 2026-12-01\`
- [x] **[T-02]** Second \`Completed: 2026-12-02\`
`

const ISSUES = `## [I-1] Resolved one

- **Status:** resolved
`

describe('closed command', () => {
    let root: string
    const dot = (...parts: string[]): string => join(root, '.autonomos', ...parts)

    beforeEach(() => {
        root = mkdtempSync(join(tmpdir(), 'autonomos-closed-'))
        mkdirSync(dot('archive', 'closed'), { recursive: true })
        writeFileSync(dot('archive', 'closed', 'TASKS.md'), TASKS)
        writeFileSync(dot('archive', 'closed', 'ISSUES.md'), ISSUES)
    })

    afterEach(() => {
        if (existsSync(root)) rmSync(root, { recursive: true, force: true })
    })

    it('shows a closed task by ID with its full record', () => {
        const result = closed({ cwd: root, id: 'T-02' })

        expect(result.success).toBe(true)
        expect(result.entries).toHaveLength(1)
        expect(result.entries[0]).toMatchObject({
            id: 'T-02',
            kind: 'task',
            title: 'Second',
            date: '2026-12-02',
        })
        expect(result.entries[0]?.text).toContain('**[T-02]** Second')
    })

    it('shows a closed issue by ID', () => {
        const result = closed({ cwd: root, id: 'I-1' })

        expect(result.success).toBe(true)
        expect(result.entries[0]).toMatchObject({ kind: 'issue', title: 'Resolved one' })
    })

    it('reports a missing ID without guessing a match', () => {
        const result = closed({ cwd: root, id: 'MISSING' })

        expect(result.success).toBe(false)
        expect(result.message).toContain('MISSING')
        expect(result.entries).toEqual([])
    })

    it('shows every record when an ID is reused', () => {
        writeFileSync(
            dot('archive', 'closed', 'TASKS.md'),
            `${TASKS}\n- [x] **[T-01]** Older \`Completed: 2026-11-01\`\n`
        )

        const result = closed({ cwd: root, id: 'T-01' })

        expect(result.success).toBe(true)
        expect(result.entries.map(e => e.title)).toEqual(['First', 'Older'])
    })
})
