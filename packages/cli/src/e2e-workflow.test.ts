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

import { PROTOCOL_FILE, PROTOCOL_VERSION } from '@autonomos/core'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'

const CLI_DIR = join(__dirname, '..')
const FIXTURE_DIR = join(CLI_DIR, '.e2e-workflow')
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

describe('E2E init → update → status', () => {
    let root: string
    const dot = (...parts: string[]): string => join(root, '.autonomos', ...parts)
    const run = (...args: string[]) =>
        spawnSync(process.execPath, [CLI, ...args], { cwd: root, encoding: 'utf8' })

    beforeEach(() => {
        root = mkdtempSync(join(tmpdir(), 'autonomos-e2e-'))
    })

    afterEach(() => {
        if (root && existsSync(root)) rmSync(root, { recursive: true, force: true })
    })

    it('initializes, detects drift, restores artifacts and reports a clean status', () => {
        const init = run('init', '--harness', 'claude-code', '--no-prompt', '--no-install')
        expect(init.status).toBe(0)
        expect(existsSync(dot('manifest.json'))).toBe(true)
        expect(existsSync(dot(PROTOCOL_FILE))).toBe(true)

        const git = (...args: string[]) =>
            spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], {
                cwd: root,
                encoding: 'utf8',
            })
        expect(git('init', '-q').status).toBe(0)
        expect(git('add', '-A').status).toBe(0)
        expect(git('commit', '-qm', 'init').status).toBe(0)

        const first = run('status')
        expect(first.status).toBe(0)
        expect(first.stdout).toContain(`v${PROTOCOL_VERSION}`)
        expect(first.stdout).toContain('Artifacts match the published protocol version')

        writeFileSync(dot(PROTOCOL_FILE), 'locally edited\n')
        const drifted = run('status')
        expect(drifted.status).toBe(0)
        expect(drifted.stdout).toContain('Protocol artifact drift detected')
        expect(drifted.stdout).toContain(PROTOCOL_FILE)

        const update = run('update')
        expect(update.status, `update failed: ${update.stderr}\n${update.stdout}`).toBe(0)
        expect(readFileSync(dot(PROTOCOL_FILE), 'utf8')).not.toContain('locally edited')

        const restored = run('status', '--strict')
        expect(restored.status).toBe(0)
        expect(restored.stdout).toContain('Artifacts match the published protocol version')
        expect(restored.stdout).toContain('artifact format 5')
        expect(restored.stdout).toContain('Record loss: none')
    })

    it('upgrades an older protocol version without touching project-owned records', () => {
        expect(run('init', '--harness', 'claude-code', '--no-prompt', '--no-install').status).toBe(
            0
        )
        writeFileSync(
            dot('TASKS.md'),
            '- [ ] **[E-01]** Open task `Priority: 🔵` `Complexity: S`\n'
        )
        const manifest = JSON.parse(readFileSync(dot('manifest.json'), 'utf8')) as Record<
            string,
            unknown
        >
        manifest.protocolVersion = '0.9.0-alpha'
        writeFileSync(dot('manifest.json'), JSON.stringify(manifest, null, 4))

        const before = run('status')
        expect(before.stdout).toContain('v0.9.0-alpha')

        const update = run('update')
        expect(update.status).toBe(0)
        expect(update.stdout).toContain('0.9.0-alpha')
        expect(update.stdout).toContain(PROTOCOL_VERSION)
        expect(JSON.parse(readFileSync(dot('manifest.json'), 'utf8')).protocolVersion).toBe(
            PROTOCOL_VERSION
        )
        expect(readFileSync(dot('TASKS.md'), 'utf8')).toContain('[E-01]')

        const final = run('status', '--strict')
        expect(final.status).toBe(0)
        expect(final.stdout).toContain('Artifacts match the published protocol version')
    })

    it('splits initialized records into files, then becomes idempotent', () => {
        expect(run('init', '--harness', 'claude-code', '--no-prompt', '--no-install').status).toBe(
            0
        )

        const dryRun = run('migrate', '--dry-run')
        expect(dryRun.status).toBe(0)
        expect(dryRun.stdout).toContain('Open records converted to files:')

        const migrate = run('migrate')
        expect(migrate.status).toBe(0)
        expect(migrate.stdout).toContain('Open records converted to files:')
        expect(JSON.parse(readFileSync(dot('manifest.json'), 'utf8')).artifactFormat).toBe(5)

        const again = run('migrate')
        expect(again.status).toBe(0)
        expect(again.stdout).toContain('nothing to move')
    })
})
