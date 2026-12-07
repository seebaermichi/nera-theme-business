// "No unlisted plugin coupling" from the shared suite: every class selector
// in theme.css is a public class or a listed plugin class, plugin-navigation
// is styled only under .site-header__nav, social-media-links only under
// .site-footer, and the contact form's hidden parts are left alone. With it
// what the theme demands of motion and focus in its stylesheet.
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { couplingSuite } from '@nera-static/test-utils/theme'
import { PLUGIN_CLASSES, PUBLIC_CLASSES, UNSTYLED_PLUGIN_CLASSES } from './contract.js'
import { ROOT } from './variants.js'

couplingSuite({
    root: ROOT,
    classes: PUBLIC_CLASSES,
    plugins: PLUGIN_CLASSES,
    minClasses: 60,
    scopes: { 'nav': '.site-header__nav', 'social-media-links': '.site-footer' },
    unstyled: UNSTYLED_PLUGIN_CLASSES,
})

const css = fs.readFileSync(path.join(ROOT, 'assets', 'css', 'theme.css'), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '')

// `css` without the body of every `@media (prefers-reduced-motion: no-preference)`.
const outsideNoPreference = () => {
    let out = css
    for (;;) {
        const start = out.search(/@media\s*\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)\s*\{/)
        if (start === -1) return out
        let depth = 0
        let end = out.indexOf('{', start)
        for (; end < out.length; end++) {
            if (out[end] === '{') depth++
            else if (out[end] === '}' && --depth === 0) break
        }
        out = out.slice(0, start) + out.slice(end + 1)
    }
}

describe('Motion', () => {
    it('has no animation and no smooth scrolling', () => {
        expect(css).not.toMatch(/(^|[\s;{])animation(-name)?\s*:/m)
        expect(css).not.toMatch(/scroll-behavior\s*:\s*smooth/)
    })

    it('has transitions only inside @media (prefers-reduced-motion: no-preference)', () => {
        expect(css).toMatch(/@media\s*\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)/)
        expect(css).toMatch(/transition\s*:/)
        expect(outsideNoPreference()).not.toMatch(/transition(-[\w-]+)?\s*:/)
    })

    it('gives :focus-visible a 3px outline in the focus token', () => {
        expect(css).toMatch(/(^|\n):focus-visible\s*\{\s*outline:\s*3px solid var\(--theme-color-focus, #1c5f74\);/)
    })

    it('draws the card focus ring inside the card, which clips its overflow', () => {
        expect(css).toMatch(/\n\.card\s*\{[^}]*overflow:\s*hidden;/)
        const ring = /\n\.card__link:focus-visible::after\s*\{([^}]*)\}/.exec(css)
        expect(ring).not.toBeNull()
        expect(ring[1]).toMatch(/outline:\s*3px solid var\(--theme-color-focus, #1c5f74\);/)
        expect(Number(/outline-offset:\s*(-?[\d.]+)px/.exec(ring[1])?.[1])).toBeLessThanOrEqual(-3)
    })
})

describe('Cards title', () => {
    // .site-main > * centres every block of main in the content column; a
    // fit-content heading among them would centre too. The cards title starts
    // at the column's inner left edge instead and stays within the column.
    const rule = /\n\.cards__title\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    const inMain = /\n\.site-main > \.cards__title\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    const column = /\n\.site-main > \*\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    const WIDTH = 'var(--theme-size-width, 72rem)'
    const SPACE = 'var(--theme-size-space, 1.5rem)'

    it('is as wide as its text, so its rule under it is too', () => {
        expect(rule).toMatch(/width:\s*fit-content;/)
        expect(rule).toMatch(/border-bottom:\s*3px solid/)
    })

    it('starts at the left edge of the content column, not centred', () => {
        expect(column).toContain(`max-width: ${WIDTH};`)
        expect(column).toContain(`padding-inline: ${SPACE};`)
        expect(inMain).toMatch(/padding-inline:\s*0;/)
        expect(inMain).toContain(`margin-inline: calc(max(0px, (100% - ${WIDTH}) / 2) + ${SPACE}) auto;`)
    })

    it('is never wider than the content column', () => {
        expect(inMain).toContain(`max-width: calc(min(100%, ${WIDTH}) - 2 * ${SPACE});`)
    })
})
