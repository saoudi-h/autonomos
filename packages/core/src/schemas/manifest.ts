import { z } from 'zod'

/**
 * Manifest Schema for .autonomos/manifest.json
 */
export const ManifestSchema = z.object({
    protocolVersion: z.string().describe('Version of the Agent Protocol specification'),
    cliVersion: z.string().describe('Version of the CLI that last updated this project'),
    initializedAt: z.string().datetime().describe('ISO timestamp of project initialization'),
    lastUpdated: z.string().datetime().describe('ISO timestamp of last protocol update'),
    migrationBaseVersion: z.string().optional(),
    completedMigrations: z.array(z.string()).optional(),
    artifactFormat: z
        .number()
        .int()
        .positive()
        .optional()
        .describe('Layout version of project-owned records; absent means 1'),
})

export type Manifest = z.infer<typeof ManifestSchema>
