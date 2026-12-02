// §S7 "Distinct": business's body font stack is not blog's default, and
// business's page types differ from blog's (§S3.1 vs §S4.1).
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadYaml } from '@nera-static/test-utils'
import { BLOG_FONT_BODY, BLOG_PAGE_TYPES, PAGE_TYPES } from './contract.js'
import { ROOT } from './variants.js'

describe('Distinct', () => {
    it('uses a sans-serif body font, not blog\'s default stack', () => {
        const body = loadYaml(path.join(ROOT, 'config', 'theme.yaml')).tokens.font.body
        expect(body).toMatch(/(^|,\s*)sans-serif$/)
        expect(body).not.toBe(BLOG_FONT_BODY)
    })

    it('has a different set of page types than blog', () => {
        const shipped = fs.readdirSync(path.join(ROOT, 'views', 'pages')).map((f) => `pages/${f}`).sort()
        expect(shipped).toEqual([...PAGE_TYPES].sort())
        expect(shipped).not.toEqual([...BLOG_PAGE_TYPES].sort())
    })
})
