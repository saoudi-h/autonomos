import { spawnSync } from 'node:child_process'
import {
    copyFileSync,
    existsSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'

const CLI_DIR = join(__dirname, '..')
// One level deep so getWorkflowsDir() still resolves packages/core, and
// outside dist so a parallel rebuild cannot clean it mid-test.
const FIXTURE_DIR = join(CLI_DIR, '.cli-integration')
const CLI = join(FIXTURE_DIR, 'index.mjs')

beforeAll(() => {
    const build = spawnSync('pnpm', ['run', 'build'], { cwd: CLI_DIR, encoding: 'utf8' })
    expect(build.status).toBe(0)
    mkdirSync(FIXTURE_DIR, { recursive: true })
    copyFileSync(join(CLI_DIR, 'dist', 'index.mjs'), CLI)
})

afterAll(() => {
    rmSync(FIXTURE_DIR, { recursive: true, force: true })
})

describe('CLI binary integration', () => {
    let root: string
    const dot = (...parts: string[]): string => join(root, '.autonomos', ...parts)
    const run = (...args: string[]) =>
        spawnSync(process.execPath, [CLI, ...args], { cwd: root, encoding: 'utf8' })

    function initialize(): void {
        root = mkdtempSync(join(tmpdir(), 'autonomos-cli-integration-'))
    }

    afterEach(() => {
        if (root && existsSync(root)) rmSync(root, { recursive: true, force: true })
    })

    it('prints help with the read commands', () => {
        initialize()
        const result = run('--help')

        expect(result.status).toBe(0)
        expect(result.stdout).toContain('autonomos close <ID>')
        expect(result.stdout).toContain('autonomos closed <ID>')
        expect(result.stdout).toContain('autonomos status')
    })

    it('initializes a project and reports a valid status', () => {
        initialize()
        const init = run('init', '--harness', 'claude-code', '--no-prompt', '--no-install')

        expect(init.status, `init failed: ${init.stderr}\n${init.stdout}`).toBe(0)
        expect(existsSync(dot('manifest.json'))).toBe(true)
        expect(existsSync(join(root, 'AGENT.md'))).toBe(true)
        expect(JSON.parse(readFileSync(dot('manifest.json'), 'utf8')).artifactFormat).toBe(5)

        const status = run('status')
        expect(status.status).toBe(0)
        expect(status.stdout).toContain('Artifacts match the published protocol version')
        expect(status.stdout).toContain('artifact format 5')
    })

    it('closes a task, finds it by ID and shows it in the recent view', () => {
        initialize()
        expect(run('init', '--harness', 'claude-code', '--no-prompt', '--no-install').status).toBe(
            0
        )
        mkdirSync(dot('tasks'), { recursive: true })
        writeFileSync(
            dot('tasks', 'I-01.md'),
            '- [x] **[I-01]** Verify the CLI round trip `Priority: 🔵` `Complexity: S`\n'
        )

        const close = run('close', 'I-01', '--date', '2026-12-08')
        expect(close.status, `close failed: ${close.stderr}\n${close.stdout}`).toBe(0)

        const filename = '2026-12-08-I-01.md'
        expect(existsSync(dot('tasks', 'I-01.md'))).toBe(false)
        expect(existsSync(dot('archive', 'closed', 'tasks', filename))).toBe(true)
        expect(readFileSync(dot('archive', 'closed', 'tasks', filename), 'utf8')).toContain('I-01')

        const byId = run('closed', 'I-01')
        expect(byId.status).toBe(0)
        expect(byId.stdout).toContain('Verify the CLI round trip')

        const recent = run('status', '--recent', '1')
        expect(recent.status).toBe(0)
        expect(recent.stdout).toContain('Recently closed:')
        expect(recent.stdout).toContain('I-01')
    })

    it('rejects an invalid --recent value and a missing closed ID', () => {
        initialize()
        expect(run('init', '--harness', 'claude-code', '--no-prompt', '--no-install').status).toBe(
            0
        )

        const invalid = run('status', '--recent', 'zero')
        expect(invalid.status).toBe(1)
        expect(invalid.stderr).toContain('--recent must be a positive integer')

        const missing = run('closed', 'NOPE')
        expect(missing.status).toBe(1)
        expect(missing.stderr).toContain('NOPE is not in the closed registries')
    })

    it('shows compact views of open records', () => {
        initialize()
        mkdirSync(dot('tasks'), { recursive: true })
        mkdirSync(dot('issues'), { recursive: true })
        writeFileSync(dot('tasks', 'T-aaaa.md'), '- [ ] **[T-aaaa]** First work\n')
        writeFileSync(dot('issues', 'I-bbbb.md'), '## [I-bbbb] A question\n\n- Status: open\n')

        const tasks = run('tasks')
        expect(tasks.status).toBe(0)
        expect(tasks.stdout).toContain('T-aaaa  First work')
        const issues = run('issues')
        expect(issues.status).toBe(0)
        expect(issues.stdout).toContain('I-bbbb  A question')
    })

    it('generates distinct collision-free IDs', () => {
        initialize()
        const first = run('new-id', 'proto')
        const second = run('new-id', 'PROTO')

        expect(first.status).toBe(0)
        expect(first.stdout.trim()).toMatch(/^PROTO-[0-9a-f]{4}$/)
        expect(second.stdout.trim()).toMatch(/^PROTO-[0-9a-f]{4}$/)
        expect(first.stdout.trim()).not.toBe(second.stdout.trim())
    })

    it('runs migrate --dry-run without writing and lists AGENT.md files', () => {
        initialize()
        mkdirSync(dot('archive', 'closed'), { recursive: true })
        writeFileSync(
            dot('manifest.json'),
            JSON.stringify({
                protocolVersion: '0.9.0-alpha',
                cliVersion: '0.9.0',
                initializedAt: '2026-01-01T00:00:00.000Z',
                lastUpdated: '2026-01-01T00:00:00.000Z',
                artifactFormat: 3,
            })
        )
        writeFileSync(dot('TASKS.md'), '- [x] **[OLD-01]** Done `Priority: 🔵` `Complexity: S`\n')
        writeFileSync(join(root, 'AGENT.md'), '# Project\n')

        const before = readFileSync(dot('TASKS.md'), 'utf8')
        const dryRun = run('migrate', '--dry-run')
        expect(dryRun.status).toBe(0)
        expect(dryRun.stdout).toContain('format 3 to 5')
        expect(readFileSync(dot('TASKS.md'), 'utf8')).toBe(before)

        const agents = run('agents')
        expect(agents.status).toBe(0)
        expect(agents.stdout).toContain('AGENT.md')
    })
})
