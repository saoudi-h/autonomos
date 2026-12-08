import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

/**
 * Build the CLI once, before any test file runs.
 *
 * Several suites exercise the built binary. Building inside each suite raced:
 * parallel workers cleaned the same `dist/` while another suite was copying
 * from it, which failed intermittently on CI. One build here removes the race;
 * suites only copy the finished artifact.
 */
export default function globalSetup(): void {
    const cliDir = join(__dirname, '..')
    const build = spawnSync('pnpm', ['run', 'build'], { cwd: cliDir, encoding: 'utf8' })
    if (build.status !== 0) {
        throw new Error(
            `CLI build failed (exit ${build.status}):\n${build.stdout}\n${build.stderr}`
        )
    }
}
