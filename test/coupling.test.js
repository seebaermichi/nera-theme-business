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
        expect(css).toMatch(/(^|\n):focus-visible\s*\{\s*outline:\s*3px solid var\(--theme-color-focus, #141414\);/)
    })

    it('draws the card focus ring inside the card, which clips its overflow', () => {
        expect(css).toMatch(/\n\.card\s*\{[^}]*overflow:\s*hidden;/)
        const ring = /\n\.card__link:focus-visible::after\s*\{([^}]*)\}/.exec(css)
        expect(ring).not.toBeNull()
        expect(ring[1]).toMatch(/outline:\s*3px solid var\(--theme-color-focus, #141414\);/)
        expect(Number(/outline-offset:\s*(-?[\d.]+)px/.exec(ring[1])?.[1])).toBeLessThanOrEqual(-3)
    })
})

describe('Cards title', () => {
    // "Plain" has no rule under the cards title, so it needs no fit-content
    // width and no placement of its own: as a block of main it starts at the
    // left edge of the content column like every other block.
    const rule = /\n\.cards__title\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''

    it('is a plain block, not as wide as its text', () => {
        expect(rule).not.toMatch(/width:/)
        expect(rule).not.toMatch(/border-bottom:/)
    })

    it('has no placement of its own in main', () => {
        expect(css).not.toMatch(/\n\.site-main > \.cards__title\s*\{/)
    })
})

describe('Hero with a picture', () => {
    // From 48em .hero__inner is a two-column grid when the hero-media seam is
    // filled. Its four children must be placed: headline, lead and buttons
    // stack in column 1, the picture spans their rows in column 2 (Crust
    // 2.1.0 left them to auto-placement, which put the lead beside the title).
    const WITH_MEDIA = '.hero__inner:has(> .hero__media:not(:empty))'
    const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const rule = (selector) => new RegExp(`${escape(selector)}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? ''

    it('puts every child in column 1', () => {
        expect(rule(`${WITH_MEDIA} > *`)).toMatch(/grid-column:\s*1;/)
    })

    it('lets the picture span the three text rows in column 2', () => {
        const media = rule(`${WITH_MEDIA} > .hero__media`)
        expect(media).toMatch(/grid-column:\s*2;/)
        expect(media).toMatch(/grid-row:\s*1 \/ span 3;/)
    })
})
