import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { readTaskRegistry, type Manifest } from '@autonomos/core'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { closed } from './closed'
import { close, migrate } from './records'
import { status } from './status'

const TASKS = `# PROJECT TASKS

## Current direction

Ship format 2.

## Active

- [x] **[T-1]** Done \`Priority: 🟠\` \`Complexity: S\` — [evidence](worklogs/2026-01-01-T-1.md)
    - detail
- [ ] **[T-2]** Open \`Priority: 🟠\` \`Complexity: M\`
- [/] **[T-3]** Going \`Priority: 🔵\` \`Complexity: S\`

## Old sprint — [spec](specs/SPEC-1.md)

- [x] **[T-4]** Older \`Priority: 🔵\` \`Complexity: S\` _See: .autonomos/worklogs/2026-01-02-T-4.md_
- [x] SITE-9 Untagged done item
    - [ ] follow-up left behind
`

const ISSUES = `# Issues

## [I-1] Open

- Status: open
- Tasks: T-2

## [I-2] Done

- **Status:** resolved
- Evidence: [log](worklogs/2026-01-01-T-1.md)
`

const hasRelocatedHeading = (text: string): boolean =>
    text.includes(
        '## From TASKS.md › Old sprint — [spec](../../specs/SPEC-1.md) (moved 2026-11-08)'
    )

describe('records commands', () => {
    let root: string
    const dot = (...parts: string[]): string => join(root, '.autonomos', ...parts)
    const read = (...parts: string[]): string => readFileSync(dot(...parts), 'utf8')

    beforeEach(() => {
        root = mkdtempSync(join(tmpdir(), 'autonomos-records-'))
        mkdirSync(dot('worklogs'), { recursive: true })
        mkdirSync(dot('decisions'), { recursive: true })
        mkdirSync(join(root, 'docs'), { recursive: true })
        const manifest: Manifest = {
            protocolVersion: '0.7.0-alpha',
            cliVersion: '0.0.0-test',
            initializedAt: '2026-01-01T00:00:00.000Z',
            lastUpdated: '2026-01-01T00:00:00.000Z',
        }
        writeFileSync(dot('manifest.json'), JSON.stringify(manifest))
        writeFileSync(dot('TASKS.md'), TASKS)
        writeFileSync(dot('ISSUES.md'), ISSUES)
        writeFileSync(
            dot('worklogs', '2026-01-01-T-1.md'),
            '# T-1\nSee [ADR](../decisions/ADR-1.md) and [next](2026-01-02-T-4.md).\n'
        )
        writeFileSync(dot('worklogs', '2026-01-02-T-4.md'), '# T-4\n')
        writeFileSync(dot('worklogs', 'results.json'), '{}')
        mkdirSync(dot('worklogs', 'audit'))
        writeFileSync(dot('worklogs', 'audit', 'part.md'), '[up](../2026-01-02-T-4.md)\n')
        writeFileSync(
            dot('decisions', 'ADR-1.md'),
            'Evidence: [w](../worklogs/2026-01-01-T-1.md)\n'
        )
        writeFileSync(
            join(root, 'docs', 'guide.md'),
            'Data in [results](../.autonomos/worklogs/results.json).\n'
        )
    })

    afterEach(() => rmSync(root, { recursive: true, force: true }))

    describe('close', () => {
        it('moves a completed task with a completion date and repaired links', () => {
            const result = close({ cwd: root, ids: ['T-1'], date: '2026-11-08' })
            expect(result.success).toBe(true)
            expect(read('TASKS.md')).not.toContain('[T-1]')
            const closed = read('archive', 'closed', 'TASKS.md')
            expect(closed).toContain('# Closed tasks')
            expect(closed).toContain(
                '- [x] **[T-1]** Done `Priority: 🟠` `Complexity: S` `Completed: 2026-11-08` — [evidence](../../worklogs/2026-01-01-T-1.md)\n    - detail'
            )
        })

        it('closes resolved issues and refuses open work', () => {
            expect(close({ cwd: root, ids: ['I-2'] }).closedIssues).toEqual(['I-2'])
            expect(read('archive', 'closed', 'ISSUES.md')).toContain(
                '[log](../../worklogs/2026-01-01-T-1.md)'
            )
            const refused = close({ cwd: root, ids: ['T-2', 'I-1', 'NOPE', 'I-2'] })
            expect(refused.success).toBe(false)
            expect(refused.message).toContain('T-2 is not marked [x]')
            expect(refused.message).toContain('I-1 has status "open"')
            expect(refused.message).toContain('NOPE is not in the current')
            expect(refused.message).toContain('I-2 is already closed')
            expect(read('TASKS.md')).toBe(TASKS)
        })

        it('closes unfinished work only as abandoned', () => {
            const result = close({
                cwd: root,
                ids: ['T-3'],
                abandoned: 'superseded',
                date: '2026-11-08',
            })
            expect(result.success).toBe(true)
            expect(read('archive', 'closed', 'TASKS.md')).toContain(
                '- [/] **[T-3]** Going `Priority: 🔵` `Complexity: S` `Abandoned: 2026-11-08` — superseded'
            )
        })

        it('groups closures of the same day under one heading', () => {
            close({ cwd: root, ids: ['T-1'], date: '2026-11-08' })
            writeFileSync(
                dot('TASKS.md'),
                read('TASKS.md').replace('- [ ] **[T-2]**', '- [x] **[T-2]**')
            )
            close({ cwd: root, ids: ['T-2'], date: '2026-11-08' })
            const closed = read('archive', 'closed', 'TASKS.md')
            expect(closed.match(/## Closed 2026-11-08/g)).toHaveLength(1)
            expect(closed).toMatch(/\[T-1\].*\n {4}- detail\n- \[x\] \*\*\[T-2\]\*\*/)
        })

        it('writes nothing in dry-run', () => {
            expect(close({ cwd: root, ids: ['T-1'], dryRun: true }).closedTasks).toEqual(['T-1'])
            expect(read('TASKS.md')).toBe(TASKS)
            expect(existsSync(dot('archive'))).toBe(false)
        })
    })

    describe('migrate', () => {
        it('dry-run reports the plan without writing', () => {
            const result = migrate({ cwd: root, dryRun: true, date: '2026-11-08' })
            expect(result.closedTasks).toEqual(['T-1', 'T-4', 'SITE-9'])
            expect(result.closedIssues).toEqual(['I-2'])
            expect(result.followUps).toEqual(['SITE-9'])
            expect(result.movedWorklogs).toBe(4)
            expect(read('TASKS.md')).toBe(TASKS)
            expect(existsSync(dot('worklogs', 'results.json'))).toBe(true)
        })

        it('moves closed records and worklogs, repairs references and keeps every ID', () => {
            const before = readTaskRegistry(root, { history: true })
            const result = migrate({ cwd: root, date: '2026-11-08' })
            expect(result.success).toBe(true)

            const tasks = read('TASKS.md')
            expect(tasks).toContain('Ship format 2.')
            expect(tasks).toContain('[T-2]')
            expect(tasks).toContain('[T-3]')
            expect(tasks).not.toContain('[T-1]')
            expect(tasks).not.toContain('## Old sprint')
            expect(hasRelocatedHeading(read('archive', 'closed', 'TASKS.md'))).toBe(true)

            const closed = read('archive', 'closed', 'TASKS.md')
            expect(closed).toContain('## From TASKS.md › Active (moved 2026-11-08)')
            expect(closed).toContain('[evidence](../worklogs-format-1/2026-01-01-T-1.md)')
            expect(closed).toContain(
                '_See: .autonomos/archive/worklogs-format-1/2026-01-02-T-4.md_'
            )
            expect(closed).not.toContain('Completed:')

            expect(read('ISSUES.md')).not.toContain('[I-2]')
            expect(read('archive', 'closed', 'ISSUES.md')).toContain(
                '[log](../worklogs-format-1/2026-01-01-T-1.md)'
            )

            expect(existsSync(dot('worklogs', '2026-01-01-T-1.md'))).toBe(false)
            expect(read('archive', 'worklogs-format-1', '2026-01-01-T-1.md')).toBe(
                '# T-1\nSee [ADR](../../decisions/ADR-1.md) and [next](2026-01-02-T-4.md).\n'
            )
            expect(read('archive', 'worklogs-format-1', 'results.json')).toBe('{}')
            expect(read('archive', 'worklogs-format-1', 'audit', 'part.md')).toBe(
                '[up](../2026-01-02-T-4.md)\n'
            )
            expect(existsSync(dot('worklogs', 'audit'))).toBe(false)
            expect(existsSync(dot('worklogs', '.gitkeep'))).toBe(true)
            expect(read('decisions', 'ADR-1.md')).toBe(
                'Evidence: [w](../archive/worklogs-format-1/2026-01-01-T-1.md)\n'
            )
            expect(readFileSync(join(root, 'docs', 'guide.md'), 'utf8')).toBe(
                'Data in [results](../.autonomos/archive/worklogs-format-1/results.json).\n'
            )
            expect(read('archive', 'README.md')).toContain('`worklogs-format-1/`')
            expect(JSON.parse(read('manifest.json')).artifactFormat).toBe(5)

            const after = readTaskRegistry(root, { history: true })
            const ids = (r: typeof before): string[] =>
                [...r.current, ...r.archived].map(t => t.id).sort()
            expect(ids(after)).toEqual(ids(before))
            expect(after.duplicateIds).toEqual([])
        })

        it('is idempotent and leaves new worklogs in place', () => {
            migrate({ cwd: root, date: '2026-11-08' })
            writeFileSync(dot('worklogs', '2026-11-09-T-2.md'), '# [T-2] x\n\nOutcome: y\n')
            const snapshot = read('archive', 'closed', 'TASKS.md')
            const second = migrate({ cwd: root, date: '2026-11-09' })
            expect(second.message).toContain('nothing to move')
            expect(second.notes).toEqual([])
            expect(second.nextSteps).toEqual([])
            expect(second.movedWorklogs).toBe(0)
            expect(read('archive', 'closed', 'TASKS.md')).toBe(snapshot)
            expect(existsSync(dot('worklogs', '2026-11-09-T-2.md'))).toBe(true)
        })

        it('converts an open task and issue that share one ID into separate files', () => {
            writeFileSync(
                dot('TASKS.md'),
                '- [ ] **[SAME-1]** Open task `Priority: 🔵` `Complexity: S`\n'
            )
            writeFileSync(dot('ISSUES.md'), '## [SAME-1] Open issue\n\n- **Type:** problem\n')

            const result = migrate({ cwd: root, date: '2026-11-08' })

            expect(result.success).toBe(true)
            expect(result.convertedOpenFiles).toBe(2)
            expect(read('tasks', 'SAME-1.md')).toContain('[SAME-1]** Open task')
            expect(read('issues', 'SAME-1.md')).toContain('[SAME-1] Open issue')
        })

        it('archives late closed records without re-indexing a reworded archive index', () => {
            migrate({ cwd: root, date: '2026-11-08' })
            writeFileSync(
                dot('archive', 'README.md'),
                read('archive', 'README.md').replaceAll(' — ', ': ')
            )
            writeFileSync(
                dot('TASKS.md'),
                `${read('TASKS.md')}- [x] **[T-9]** Late \`Priority: 🔵\`\n`
            )
            const again = migrate({ cwd: root, date: '2026-11-09' })
            expect(again.message).toBe('Archived records left in current context (format 5).')
            expect(again.closedTasks).toEqual(['T-9'])
            expect(again.nextSteps.join(' ')).toContain('autonomos close <ID>')
            expect(read('archive', 'README.md').match(/`closed\/`/g)).toHaveLength(1)
        })
    })

    describe('migrate with git', () => {
        const gitIn = (...args: string[]): string =>
            execFileSync('git', ['-c', 'commit.gpgsign=false', ...args], {
                cwd: root,
                encoding: 'utf8',
            })

        it('keeps ignored worklogs ignored and quarantines late arrivals', () => {
            gitIn('init', '-q')
            writeFileSync(join(root, '.gitignore'), '.autonomos/worklogs/*-private.md\n')
            writeFileSync(dot('worklogs', '2026-01-03-private.md'), '# secret\n')
            const first = migrate({ cwd: root, date: '2026-11-08' })
            expect(read('archive', 'worklogs-format-1', '.gitignore')).toContain(
                '/2026-01-03-private.md'
            )
            expect(first.notes.join(' ')).toContain('stay ignored')
            expect(
                gitIn('check-ignore', '.autonomos/archive/worklogs-format-1/2026-01-03-private.md')
            ).toContain('private')

            // An ignored legacy worklog arriving from another checkout after the upgrade.
            writeFileSync(dot('worklogs', '2026-01-05-private.md'), '# late\n')
            writeFileSync(dot('worklogs', '2026-11-09-T-2.md'), '# new\n')
            const second = migrate({ cwd: root, date: '2026-11-09' })
            expect(second.movedWorklogs).toBe(1)
            expect(existsSync(dot('archive', 'worklogs-format-1', '2026-01-05-private.md'))).toBe(
                true
            )
            expect(existsSync(dot('worklogs', '2026-11-09-T-2.md'))).toBe(true)
            expect(read('archive', 'worklogs-format-1', '.gitignore')).toContain(
                '/2026-01-05-private.md'
            )
        })
    })

    describe('status record loss', () => {
        const gitIn = (...args: string[]): string =>
            execFileSync('git', ['-c', 'commit.gpgsign=false', ...args], {
                cwd: root,
                encoding: 'utf8',
            })
        const commit = (message: string): void => {
            gitIn('add', '-A')
            gitIn('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', message)
        }

        it('flags records deleted to satisfy findings, not records closed with the CLI', () => {
            gitIn('init', '-q')
            writeFileSync(
                dot('TASKS.md'),
                TASKS.replace(
                    '- [ ] **[T-2]** Open',
                    '- [ ] **[T-2]** Open: compare direct file serving against the redirect chain'
                )
            )
            commit('base')
            expect(status({ cwd: root }).recordLoss).toEqual([])
            expect(status({ cwd: root }).unrecorded).toBe(false)

            close({ cwd: root, ids: ['T-1', 'I-2'], date: '2026-11-09' })
            expect(status({ cwd: root }).recordLoss).toEqual([])
            expect(status({ cwd: root }).unrecorded).toBe(false)
            commit('close')

            const tasks = read('TASKS.md').replace(/^- \[ \] \*\*\[T-2\]\*\*.*\n/m, '')
            writeFileSync(dot('TASKS.md'), tasks)
            const result = status({ cwd: root })
            expect(result.recordBase).toBe('HEAD')
            expect(result.recordLoss?.map(l => `${l.id}:${l.change}`)).toEqual(['T-2:removed'])
            expect(result.unrecorded).toBe(true)
            commit('drop T-2')
            expect(status({ cwd: root }).recordLoss).toEqual([])
            expect(status({ cwd: root, since: 'HEAD~1' }).recordLoss?.map(l => l.id)).toEqual([
                'T-2',
            ])
            expect(status({ cwd: root, since: 'nope' }).recordBaseError).toContain('nope')
        })

        it('keeps duplicates settled by an archived record, and judges moves the same before and after commit', () => {
            gitIn('init', '-q')
            const extra =
                '- [ ] **[T-1]** Duplicate: compare direct file serving against the redirect chain\n'
            writeFileSync(dot('TASKS.md'), `${TASKS}${extra}`)
            writeFileSync(
                dot('worklogs', '2026-01-01-T-1.md'),
                '# T-1\n\nThe task said compare direct file serving against the redirect chain.\n'
            )
            commit('base')
            migrate({ cwd: root, date: '2026-11-09' })
            // The open duplicate is dropped: its words live in the archived T-1's worklog.
            writeFileSync(dot('TASKS.md'), read('TASKS.md').replace(extra, ''))
            expect(status({ cwd: root }).recordLoss).toEqual([])
            commit('migrate')
            expect(status({ cwd: root, since: 'HEAD~1' }).recordLoss).toEqual([])

            // A moved worklog is not new text: deleting T-2's details is reported either way.
            const tasks = read('TASKS.md')
            writeFileSync(
                join(root, 'docs', 'queue.md'),
                '# Queue\n\nOpen: compare queue depth against worker saturation thresholds.\n'
            )
            writeFileSync(
                dot('TASKS.md'),
                tasks.replace(
                    '- [ ] **[T-2]** Open',
                    '- [ ] **[T-2]** Open: compare queue depth against worker saturation thresholds'
                )
            )
            commit('detail')
            const moved = join(root, 'docs', 'archive-queue.md')
            writeFileSync(moved, readFileSync(join(root, 'docs', 'queue.md'), 'utf8'))
            rmSync(join(root, 'docs', 'queue.md'))
            writeFileSync(dot('TASKS.md'), tasks)
            const before = status({ cwd: root }).recordLoss?.map(l => l.id)
            commit('drop')
            expect(status({ cwd: root, since: 'HEAD~1' }).recordLoss?.map(l => l.id)).toEqual(
                before
            )
            expect(before).toEqual(['T-2'])
        })

        it('lists closed records that still mention unfinished work with --history', () => {
            migrate({ cwd: root, date: '2026-11-09' })
            expect(status({ cwd: root, history: true }).closedFollowUps).toContain('SITE-9')
            expect(status({ cwd: root }).closedFollowUps).toBeUndefined()
        })

        it('reports unrecorded changes until a task, worklog or closure is written', () => {
            gitIn('init', '-q')
            commit('base')
            writeFileSync(join(root, 'docs', 'note.md'), '# note\n')
            expect(status({ cwd: root }).unrecorded).toBe(true)
            writeFileSync(dot('worklogs', '2026-11-09-T-2.md'), '# [T-2] x\n')
            expect(status({ cwd: root }).unrecorded).toBe(false)
        })

        it('counts a close into an existing same-day group as recorded', () => {
            gitIn('init', '-q')
            const today = new Date().toISOString().slice(0, 10)
            close({ cwd: root, ids: ['T-1'], date: today })
            commit('first close')
            writeFileSync(
                dot('TASKS.md'),
                read('TASKS.md').replace('- [x] **[T-4]**', '- [x] **[T-4]**')
            )
            close({ cwd: root, ids: ['T-4'], date: today })
            expect(read('archive', 'closed', 'TASKS.md').match(/## Closed/g)).toHaveLength(1)
            expect(status({ cwd: root }).unrecorded).toBe(false)
        })
    })

    describe('status budget findings', () => {
        it('reports format, closed records and oversized files, then clears after migration', () => {
            writeFileSync(join(root, 'AGENT.md'), 'x'.repeat(9_000))
            const before = status({ cwd: root }).budgetFindings?.map(f => f.code)
            expect(before).toEqual(
                expect.arrayContaining([
                    'format-outdated',
                    'closed-tasks-in-current',
                    'closed-issues-in-current',
                    'root-agent-size',
                ])
            )
            migrate({ cwd: root })
            const after = status({ cwd: root }).budgetFindings?.map(f => f.code)
            expect(after).toEqual(['root-agent-size'])
        })
    })
})

describe('artifact format 4', () => {
    let root: string
    const dot = (...parts: string[]): string => join(root, '.autonomos', ...parts)
    const gitIn = (...args: string[]): string =>
        execFileSync(
            'git',
            ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...args],
            {
                cwd: root,
                encoding: 'utf8',
                stdio: ['ignore', 'pipe', 'ignore'],
            }
        )

    function initialize(format: number): void {
        root = mkdtempSync(join(tmpdir(), 'autonomos-format4-'))
        mkdirSync(dot('archive', 'closed'), { recursive: true })
        writeFileSync(
            dot('manifest.json'),
            JSON.stringify({
                protocolVersion: '0.10.0-alpha',
                cliVersion: '0.0.0-test',
                initializedAt: '2026-01-01T00:00:00.000Z',
                lastUpdated: '2026-01-01T00:00:00.000Z',
                artifactFormat: format,
            })
        )
    }

    afterEach(() => {
        if (root && existsSync(root)) rmSync(root, { recursive: true, force: true })
    })

    it('writes one file per closed task and still finds it by ID', () => {
        initialize(4)
        writeFileSync(
            dot('TASKS.md'),
            '- [x] **[T-01]** One `Priority: 🔵` `Complexity: S`\n- [x] **[T-02]** Two `Priority: 🔵` `Complexity: S`\n'
        )

        const result = close({ cwd: root, ids: ['T-01', 'T-02'], date: '2026-12-07' })

        expect(result.success).toBe(true)
        expect(existsSync(dot('archive', 'closed', 'tasks', '2026-12-07-T-01.md'))).toBe(true)
        expect(existsSync(dot('archive', 'closed', 'tasks', '2026-12-07-T-02.md'))).toBe(true)
        expect(existsSync(dot('archive', 'closed', 'TASKS.md'))).toBe(false)
        expect(
            readFileSync(dot('archive', 'closed', 'tasks', '2026-12-07-T-01.md'), 'utf8')
        ).toContain('<!-- closed: 2026-12-07 | source: TASKS.md -->')
        expect(closed({ cwd: root, id: 'T-02' }).entries[0]?.id).toBe('T-02')
        expect(status({ cwd: root, recent: 1 }).recentClosed?.tasks[0]?.id).toBe('T-02')
    })

    it('gives a repeated ID on the same day a -2 suffix', () => {
        initialize(4)
        writeFileSync(
            dot('TASKS.md'),
            '- [x] **[DUP-01]** First `Priority: 🔵` `Complexity: S`\n- [x] **[DUP-01]** Second `Priority: 🔵` `Complexity: S`\n'
        )

        expect(close({ cwd: root, ids: ['DUP-01'], date: '2026-12-07' }).success).toBe(true)

        expect(existsSync(dot('archive', 'closed', 'tasks', '2026-12-07-DUP-01.md'))).toBe(true)
        expect(existsSync(dot('archive', 'closed', 'tasks', '2026-12-07-DUP-01-2.md'))).toBe(true)
        expect(closed({ cwd: root, id: 'DUP-01' }).entries).toHaveLength(2)
    })

    it('removes the legacy registry line when closing a format-5 record', () => {
        initialize(5)
        mkdirSync(dot('tasks'), { recursive: true })
        mkdirSync(dot('issues'), { recursive: true })
        writeFileSync(
            dot('tasks', 'T-01.md'),
            '- [x] **[T-01]** Done `Priority: 🔵` `Complexity: S`\n'
        )
        writeFileSync(
            dot('tasks', 'T-02.md'),
            '- [/] **[T-02]** Still open `Priority: 🔵` `Complexity: S`\n'
        )
        writeFileSync(dot('issues', 'I-01.md'), '## [I-01] Done issue\n\n- **Status:** resolved\n')
        // Legacy registry copies left behind by migrate, as in migrated projects.
        writeFileSync(
            dot('TASKS.md'),
            '- [/] **[T-01]** Done `Priority: 🔵` `Complexity: S`\n- [/] **[T-02]** Still open `Priority: 🔵` `Complexity: S`\n'
        )
        writeFileSync(dot('ISSUES.md'), '## [I-01] Done issue\n\n- **Status:** open\n')

        const result = close({ cwd: root, ids: ['T-01', 'I-01'], date: '2026-12-08' })

        expect(result.success).toBe(true)
        expect(existsSync(dot('tasks', 'T-01.md'))).toBe(false)
        expect(existsSync(dot('issues', 'I-01.md'))).toBe(false)
        expect(existsSync(dot('archive', 'closed', 'tasks', '2026-12-08-T-01.md'))).toBe(true)
        expect(existsSync(dot('archive', 'closed', 'issues', '2026-12-08-I-01.md'))).toBe(true)
        const legacyTasks = readFileSync(dot('TASKS.md'), 'utf8')
        expect(legacyTasks).not.toContain('[T-01]')
        expect(legacyTasks).toContain('[T-02]')
        expect(readFileSync(dot('ISSUES.md'), 'utf8')).not.toContain('[I-01]')
        const findings = status({ cwd: root }).budgetFindings?.map(f => f.code) ?? []
        expect(findings).not.toContain('open-records-in-registry')
    })

    it('relocates worklog links correctly when closing format-5 record files', () => {
        initialize(5)
        mkdirSync(dot('tasks'), { recursive: true })
        mkdirSync(dot('issues'), { recursive: true })
        writeFileSync(
            dot('tasks', 'T-01.md'),
            '- [x] **[T-01]** Done `Priority: 🔵` `Complexity: S` — [results](../worklogs/2026-12-08-T-01.md)\n'
        )
        writeFileSync(
            dot('issues', 'I-01.md'),
            '## [I-01] Done issue\n\n- **Status:** resolved\n- Evidence: [log](../worklogs/2026-12-08-I-01.md)\n'
        )

        const result = close({ cwd: root, ids: ['T-01', 'I-01'], date: '2026-12-08' })

        expect(result.success).toBe(true)
        const closedTask = readFileSync(
            dot('archive', 'closed', 'tasks', '2026-12-08-T-01.md'),
            'utf8'
        )
        expect(closedTask).toContain('[results](../../../worklogs/2026-12-08-T-01.md)')
        expect(closedTask).not.toContain('../../../../worklogs')
        const closedIssue = readFileSync(
            dot('archive', 'closed', 'issues', '2026-12-08-I-01.md'),
            'utf8'
        )
        expect(closedIssue).toContain('[log](../../../worklogs/2026-12-08-I-01.md)')
        expect(closedIssue).not.toContain('../../../../worklogs')
    })

    it('converts legacy closed registries to files and is rerunnable', () => {
        initialize(3)
        writeFileSync(
            dot('archive', 'closed', 'TASKS.md'),
            '# Closed tasks\n\n## Closed 2026-11-08\n\n- [x] **[OLD-01]** Old `Completed: 2026-11-08`\n'
        )
        writeFileSync(
            dot('TASKS.md'),
            '- [ ] **[OPEN-01]** Still open `Priority: 🔵` `Complexity: S`\n'
        )

        const first = migrate({ cwd: root, date: '2026-12-07' })
        expect(first.convertedClosedFiles).toBe(1)
        expect(existsSync(dot('archive', 'closed', 'tasks', '2026-11-08-OLD-01.md'))).toBe(true)
        expect(existsSync(dot('archive', 'closed', 'TASKS.md'))).toBe(true)
        expect(JSON.parse(readFileSync(dot('manifest.json'), 'utf8')).artifactFormat).toBe(5)

        const second = migrate({ cwd: root, date: '2026-12-08' })
        expect(second.convertedClosedFiles).toBe(0)
        expect(second.message).toContain('nothing to move')
    })

    it('merges two worktrees that close different tasks without a conflict', () => {
        initialize(4)
        // Keep the deletions apart: adjacent lines in TASKS.md belong to ISSUE-09.
        writeFileSync(
            dot('TASKS.md'),
            '## A\n\n- [x] **[A-01]** A `Priority: 🔵` `Complexity: S`\n\n## C\n\n- [ ] **[C-01]** Keep `Priority: 🔵` `Complexity: S`\n\n## B\n\n- [x] **[B-01]** B `Priority: 🔵` `Complexity: S`\n'
        )
        gitIn('init', '-q')
        gitIn('add', '-A')
        gitIn('commit', '-qm', 'base')

        gitIn('checkout', '-qb', 'agent-a')
        expect(close({ cwd: root, ids: ['A-01'], date: '2026-12-07' }).success).toBe(true)
        gitIn('add', '-A')
        gitIn('commit', '-qm', 'a')

        gitIn('checkout', '-q', '-')
        gitIn('checkout', '-qb', 'agent-b')
        expect(close({ cwd: root, ids: ['B-01'], date: '2026-12-07' }).success).toBe(true)
        gitIn('add', '-A')
        gitIn('commit', '-qm', 'b')

        expect(gitIn('merge', 'agent-a', '--no-commit')).toBeDefined()
        expect(
            execFileSync('git', ['diff', '--name-only', '--diff-filter=U'], {
                cwd: root,
                encoding: 'utf8',
            })
        ).toBe('')
    })
})
