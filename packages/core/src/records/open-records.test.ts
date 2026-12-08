import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { deleteOpenRecord, readOpenRecords, renderOpenView, writeOpenRecord } from './open-records'

describe('open records', () => {
    let root: string

    afterEach(() => {
        if (root && existsSync(root)) rmSync(root, { recursive: true, force: true })
    })

    it('writes one file per record and refuses to overwrite an existing ID', () => {
        root = mkdtempSync(join(tmpdir(), 'autonomos-open-'))
        const path = writeOpenRecord(root, 'task', 'T-7f3a', '- [ ] **[T-7f3a]** New work\n')

        expect(existsSync(path)).toBe(true)
        expect(readFileSync(path, 'utf8')).toBe('- [ ] **[T-7f3a]** New work\n')
        expect(() => writeOpenRecord(root, 'task', 'T-7f3a', 'other')).toThrow()
        expect(readFileSync(path, 'utf8')).toContain('New work')
    })

    it('reads records of each kind from their own directory', () => {
        root = mkdtempSync(join(tmpdir(), 'autonomos-open-'))
        writeOpenRecord(
            root,
            'task',
            'T-7f3a',
            '- [/] **[T-7f3a]** Work `Priority: 🔵` `Complexity: S`\n'
        )
        writeOpenRecord(root, 'issue', 'I-2b1c', '## [I-2b1c] A question\n\n- Status: open\n')

        expect(readOpenRecords(root, 'task').map(e => e.id)).toEqual(['T-7f3a'])
        expect(readOpenRecords(root, 'issue')[0]).toMatchObject({
            id: 'I-2b1c',
            title: 'A question',
        })
    })

    it('renders a compact sorted view and deletes a record by ID', () => {
        root = mkdtempSync(join(tmpdir(), 'autonomos-open-'))
        writeOpenRecord(root, 'task', 'T-bbbb', '- [ ] **[T-bbbb]** Second\n')
        writeOpenRecord(root, 'task', 'T-aaaa', '- [ ] **[T-aaaa]** First\n')

        expect(renderOpenView(readOpenRecords(root, 'task'), 'task')).toBe(
            'Tasks (2):\nT-aaaa  First\nT-bbbb  Second\n'
        )
        expect(deleteOpenRecord(root, 'task', 'T-aaaa')).toBe(true)
        expect(deleteOpenRecord(root, 'task', 'T-aaaa')).toBe(false)
        expect(readOpenRecords(root, 'task').map(e => e.id)).toEqual(['T-bbbb'])
    })
})
