import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { PERSONA_FILE, PERSONA_TEMPLATE } from '@autonomos/core'

/** Bootstrap project-owned guidance without replacing any existing path. */
export function createPersonaIfAbsent(root: string): boolean {
    try {
        writeFileSync(join(root, PERSONA_FILE), PERSONA_TEMPLATE, { flag: 'wx' })
        return true
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'EEXIST') return false
        throw error
    }
}
