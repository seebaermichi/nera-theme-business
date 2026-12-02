// §S7 "Contrast": the eight default pairs of §S2.7, computed from
// config/theme.yaml, each reach 4.5:1 (WCAG 2.2 relative luminance). The
// hero and the footer are dark bands that swap text and bg, so the pairs
// they print text in are checked too.
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrast } from '@nera-static/test-utils'
import { ROOT, loadYaml } from './helpers/site.js'

// The defaults are written in the short form where one exists (`#fff`);
// the contrast helper reads `#rrggbb` only.
const long = (hex) => hex.replace(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i, '#$1$1$2$2$3$3')
const color = Object.fromEntries(Object.entries(loadYaml(path.join(ROOT, 'config', 'theme.yaml')).tokens.color)
    .map(([name, value]) => [name, long(value)]))

const PAIRS = [
    ['text', 'bg'],
    ['text', 'surface'],
    ['muted', 'bg'],
    ['muted', 'surface'],
    ['accent', 'bg'],
    ['accent', 'surface'],
    ['accent_text', 'accent'],
    ['focus', 'bg'],
]

// theme.css on the dark bands: bg for text, links, headings and the focus
// outline; border for the footer's copyright line and hours note.
const DARK_BAND_PAIRS = [
    ['bg', 'text'],
    ['border', 'text'],
]

describe('Contrast', () => {
    for (const [fg, bg] of [...PAIRS, ...DARK_BAND_PAIRS]) {
        it(`${fg} on ${bg} reaches 4.5:1`, () => {
            expect(contrast(color[fg], color[bg])).toBeGreaterThanOrEqual(4.5)
        })
    }

    it('matches the ratios recorded for "Crust" in §S3.4', () => {
        const recorded = {
            'text/bg': 13.17,
            'text/surface': 11.27,
            'muted/bg': 6.98,
            'muted/surface': 5.98,
            'accent/bg': 5.81,
            'accent/surface': 4.97,
            'accent_text/accent': 6.45,
            'focus/bg': 6.44,
        }
        for (const [fg, bg] of PAIRS) {
            expect(contrast(color[fg], color[bg]), `${fg}/${bg}`).toBeCloseTo(recorded[`${fg}/${bg}`], 1)
        }
    })
})
