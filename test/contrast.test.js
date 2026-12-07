// §S7 "Contrast": the eight default pairs of §S2.7, computed from
// config/theme.yaml, each reach 4.5:1 (WCAG 2.2 relative luminance).
// "Plain" has no dark band: the hero and the footer print text on bg.
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrast, loadYaml } from '@nera-static/test-utils'
import { ROOT } from './variants.js'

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

describe('Contrast', () => {
    for (const [fg, bg] of PAIRS) {
        it(`${fg} on ${bg} reaches 4.5:1`, () => {
            expect(contrast(color[fg], color[bg])).toBeGreaterThanOrEqual(4.5)
        })
    }

    it('matches the ratios recorded for "Plain" in §S3.4', () => {
        const recorded = {
            'text/bg': 18.42,
            'text/surface': 16.89,
            'muted/bg': 5.66,
            'muted/surface': 5.18,
            'accent/bg': 21,
            'accent/surface': 19.25,
            'accent_text/accent': 21,
            'focus/bg': 18.42,
        }
        for (const [fg, bg] of PAIRS) {
            expect(contrast(color[fg], color[bg]), `${fg}/${bg}`).toBeCloseTo(recorded[`${fg}/${bg}`], 1)
        }
    })
})
