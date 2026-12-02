import { describe, it } from 'vitest'
import { expectCleanBuild } from '@nera-static/test-utils'
import { mirrorFixture } from '@nera-static/test-utils/theme'
import { ROOT } from './variants.js'

// The fixture's own config/validate.yaml is the strict one: every output
// rule at error, with the German legal pages named (validate.test.js holds
// it to that).
describe('the fixture site on this theme', () => {
    it('builds, checks and validates clean', async () => {
        const { site } = mirrorFixture({ root: ROOT, name: 'strict' })
        await expectCleanBuild(site, { root: ROOT })
    })
})
