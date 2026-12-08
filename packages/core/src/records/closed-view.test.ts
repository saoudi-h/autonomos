import { describe, expect, it } from 'vitest'

import {
    closedFileName,
    dedupeClosed,
    findClosedEntries,
    parseClosedEntries,
    parseClosedFile,
    parseClosedFiles,
    recentClosed,
    serializeClosedFile,
} from './closed-view'

const TASKS = `# Closed tasks

## Closed 2026-12-04

- [x] **[T-01]** First thing \`Priority: 🔵\` \`Complexity: S\` \`Completed: 2026-12-04\`
    - detail
- [x] **[T-02]** Second thing \`Priority: 🔵\` \`Complexity: M\`
`

const ISSUES = `# Closed issues

## Closed 2026-12-03

## [I-1] Resolved one

- **Status:** resolved

## [I-2] Declined one

- **Status:** declined
`

describe('closed records view', () => {
    it('parses closed tasks with title, date and unchanged text', () => {
        const entries = parseClosedEntries(TASKS, 'task')

        expect(entries).toHaveLength(2)
        expect(entries[0]).toMatchObject({
            id: 'T-01',
            kind: 'task',
            title: 'First thing',
            date: '2026-12-04',
        })
        expect(entries[0]?.text).toContain('- detail')
        expect(entries[1]?.date).toBeUndefined()
    })

    it('parses closed issues from their headings', () => {
        const entries = parseClosedEntries(ISSUES, 'issue')

        expect(entries.map(e => e.id)).toEqual(['I-1', 'I-2'])
        expect(entries[0]?.title).toBe('Resolved one')
        expect(entries[0]?.text).toContain('**Status:** resolved')
    })

    it('returns every record when an ID is reused', () => {
        const repeated = `${TASKS}\n- [x] **[T-01]** Older thing \`Completed: 2026-11-01\`\n`

        expect(findClosedEntries(repeated, 'task', 'T-01').map(e => e.title)).toEqual([
            'First thing',
            'Older thing',
        ])
        expect(findClosedEntries(TASKS, 'task', 'MISSING')).toEqual([])
    })

    it('returns the last records first and tolerates missing registries', () => {
        expect(recentClosed(TASKS, ISSUES, 1)).toMatchObject({
            tasks: [{ id: 'T-02' }],
            issues: [{ id: 'I-2' }],
        })
        expect(recentClosed(TASKS, ISSUES, 0)).toEqual({ tasks: [], issues: [] })
        expect(recentClosed(undefined, undefined, 5)).toEqual({ tasks: [], issues: [] })
    })

    it('allocates a unique filename and keeps the ID inside the record', () => {
        expect(closedFileName('2026-12-07', 'PROTO-26')).toBe('2026-12-07-PROTO-26.md')
        expect(closedFileName('2026-12-07', 'PROTO-26', ['2026-12-07-PROTO-26.md'])).toBe(
            '2026-12-07-PROTO-26-2.md'
        )

        const file = {
            name: '2026-12-07-PROTO-26-2.md',
            text: serializeClosedFile(
                '- [x] **[PROTO-26]** A task `Completed: 2026-12-07`\n',
                '2026-12-07',
                'TASKS.md'
            ),
        }
        expect(parseClosedFile(file.text)).toMatchObject({
            date: '2026-12-07',
            provenance: 'TASKS.md',
        })
        expect(parseClosedFiles([file], 'task')[0]).toMatchObject({
            id: 'PROTO-26',
            filename: file.name,
        })
    })

    it('reads both layouts without counting the same record twice', () => {
        const file = {
            name: '2026-12-07-T-01.md',
            text: serializeClosedFile(
                '- [x] **[T-01]** First thing `Priority: 🔵` `Complexity: S` `Completed: 2026-12-04`\n    - detail\n',
                '2026-12-04'
            ),
        }

        expect(findClosedEntries(TASKS, 'task', 'T-01', [file])).toHaveLength(1)
        expect(
            dedupeClosed([
                ...parseClosedEntries(TASKS, 'task'),
                ...parseClosedFiles([file], 'task'),
            ])
        ).toHaveLength(2)
        expect(recentClosed(TASKS, ISSUES, 1, [file])).toMatchObject({ tasks: [{ id: 'T-02' }] })
    })
})
