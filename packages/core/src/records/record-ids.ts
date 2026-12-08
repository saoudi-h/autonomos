import { randomBytes } from 'node:crypto'

/**
 * A record ID that needs no coordination between branches or worktrees.
 * The random suffix makes two agents allocating at the same time collide only
 * with probability 1 in 2^16 per prefix; callers re-check the registry anyway.
 */
export function newRecordId(prefix: string): string {
    const clean = prefix
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9-]/g, '')
    return `${clean || 'REC'}-${randomBytes(2).toString('hex')}`
}
