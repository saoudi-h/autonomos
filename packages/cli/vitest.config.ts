import { base } from '@repo/vitest'
import type { ViteUserConfig } from 'vitest/config'
import { defineConfig } from 'vitest/config'

const config: ViteUserConfig = defineConfig({
    ...base,
    test: {
        ...base.test,
        globalSetup: ['./src/test-global-setup.ts'],
    },
})

export default config
