import type { Manifest } from '@autonomos/core'

const migrations = [{ id: 'adopt-persona', version: '0.9.0-alpha' }]

export function pendingAgentMigrations(manifest: Manifest): string[] {
    const { migrationBaseVersion, protocolVersion, completedMigrations } = manifest
    if (!migrationBaseVersion) return []
    return migrations
        .filter(
            ({ id, version }) =>
                compareVersions(migrationBaseVersion, version) < 0 &&
                compareVersions(version, protocolVersion) <= 0 &&
                !completedMigrations?.includes(id)
        )
        .map(({ id }) => id)
}

export function agentMigrationNotice(ids: string[]): string {
    return ids.length
        ? `Agent migrations pending: ${ids.join(', ')}. Continue in a project session using Agent Migrations in .autonomos/PROTOCOL.md.`
        : ''
}

/**
 * Compare two SemVer versions
 * Returns: -1 if a < b, 0 if a === b, 1 if a > b
 */
export function compareVersions(a: string, b: string): number {
    const parse = (version: string) => {
        const [numeric = '', prerelease] = version.split('-', 2)
        return { parts: numeric.split('.').map(Number), prerelease }
    }
    const aVersion = parse(a)
    const bVersion = parse(b)

    for (let i = 0; i < 3; i++) {
        const aNum = aVersion.parts[i] ?? 0
        const bNum = bVersion.parts[i] ?? 0
        if (aNum < bNum) return -1
        if (aNum > bNum) return 1
    }

    if (aVersion.prerelease === bVersion.prerelease) return 0
    if (aVersion.prerelease === undefined) return 1
    if (bVersion.prerelease === undefined) return -1

    return aVersion.prerelease.localeCompare(bVersion.prerelease)
}
