import { describe, expect, it } from 'vitest'

import { newRecordId } from './record-ids'

describe('newRecordId', () => {
    it('keeps a clean prefix and adds a four-hex suffix', () => {
        expect(newRecordId('proto')).toMatch(/^PROTO-[0-9a-f]{4}$/)
    })

    it('falls back to REC for an empty or non-alphanumeric prefix', () => {
        expect(newRecordId('  ')).toMatch(/^REC-[0-9a-f]{4}$/)
        expect(newRecordId('!!')).toMatch(/^REC-[0-9a-f]{4}$/)
    })

    it('does not return the same ID twice in a small sample', () => {
        const ids = new Set(Array.from({ length: 10 }, () => newRecordId('T')))
        expect(ids.size).toBe(10)
    })
})
