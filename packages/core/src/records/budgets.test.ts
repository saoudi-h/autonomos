import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { checkContextBudgets } from './budgets'

describe('checkContextBudgets open-record files (artifact format 5)', () => {
    let root: string

    afterEach(() => {
        if (root && existsSync(root)) rmSync(root, { recursive: true, force: true })
    })

    function project(tasks: string, issues = ''): void {
        root = mkdtempSync(join(tmpdir(), 'autonomos-budgets-'))
        const dot = join(root, '.autonomos')
        mkdirSync(dot, { recursive: true })
        writeFileSync(join(dot, 'TASKS.md'), tasks)
        if (issues) writeFileSync(join(dot, 'ISSUES.md'), issues)
    }

    const splitFindings = (format: number) =>
        checkContextBudgets(root, { artifactFormat: format }).filter(
            f => f.code === 'open-records-in-registry'
        )

    it('flags an open task that exists only in the legacy registry', () => {
        project('- [ ] **[NOFILE-01]** Registry only `Priority: 🔵` `Complexity: S`\n')

        const findings = splitFindings(5)

        expect(findings).toHaveLength(1)
        expect(findings[0]?.items).toEqual(['NOFILE-01'])
        expect(findings[0]?.message).toContain('autonomos migrate')
    })

    it('stays silent once the task has its own file', () => {
        project('- [ ] **[NOFILE-01]** Registry only `Priority: 🔵` `Complexity: S`\n')
        mkdirSync(join(root, '.autonomos', 'tasks'), { recursive: true })
        writeFileSync(
            join(root, '.autonomos', 'tasks', 'NOFILE-01.md'),
            '- [ ] **[NOFILE-01]** Registry only `Priority: 🔵` `Complexity: S`\n'
        )

        expect(splitFindings(5)).toEqual([])
    })

    it('does not flag completed registry entries or pre-format-5 projects', () => {
        project('- [x] **[DONE-01]** Finished `Priority: 🔵` `Complexity: S`\n')

        expect(splitFindings(5)).toEqual([])

        project('- [ ] **[NOFILE-01]** Registry only `Priority: 🔵` `Complexity: S`\n')
        expect(splitFindings(3)).toEqual([])
    })

    it('flags an open issue that exists only in the legacy registry', () => {
        project(
            '',
            '## [ISSUE-77] Registry only issue\n\n- **Type:** problem\n- **Status:** open\n'
        )

        const findings = splitFindings(5)

        expect(findings).toHaveLength(1)
        expect(findings[0]?.items).toEqual(['ISSUE-77'])
    })
})
