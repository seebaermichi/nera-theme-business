// `facts` (§S19.2) on the built fixture: the first four complete pairs as
// dl.facts, an incomplete entry left out without taking a place, no dl when
// nothing is left or there is no list, after the hero on home and after the
// page header on default and gallery pages.
import path from 'node:path'
import { describe, expect, it, inject } from 'vitest'
import { countTags, elementByClass, page, pages, stripTags } from '@nera-static/test-utils'

const pub = inject('builds').default.public

const mainOf = (file) => elementByClass(page(pub, file), 'main', 'site-main')
// Each div.facts__item as "label: value".
const PAIR = /<dt class="facts__label">([^<]*)<\/dt>\s*<dd class="facts__value">([^<]*)<\/dd>/g
const pairs = (html) => [...elementByClass(html, 'dl', 'facts').matchAll(PAIR)].map((m) => `${m[1]}: ${m[2]}`)

describe('facts (§S19.2)', () => {
    it('home: four pairs after the hero; the entry without value and the fifth complete pair are left out', () => {
        const main = mainOf('index.html')
        expect(pairs(main)).toEqual(['Baking since: 2014', 'Starter: Rye, 12 years old', 'Flour from: Brandenburg', 'Proving time: 36 hours'])
        expect(countTags(elementByClass(main, 'dl', 'facts'), 'div')).toBe(4)
        expect(main).toMatch(/<\/section>\s*<dl class="facts">[\s\S]*?<\/dl>\s*<div class="page__body">/)
        expect(stripTags(main)).not.toMatch(/Sold out by|Seats/)
        expect(pairs(mainOf('de/index.html'))).toEqual(['Wir backen seit: 2014', 'Sauerteig: Roggen, 12 Jahre alt', 'Mehl aus: Brandenburg', 'Teigruhe: 36 Stunden'])
    })

    it('default: the pairs after the page header, before the body', () => {
        const main = mainOf('about.html')
        expect(main).toMatch(/<\/header>\s*<dl class="facts">[\s\S]*?<\/dl>\s*<div class="page__body">/)
        expect(pairs(main)).toEqual(['Bakers: 6', 'Mills: Two, in Brandenburg'])
        expect(pairs(mainOf('de/ueber-uns.html'))).toEqual(['Bäckerinnen und Bäcker: 6', 'Mühlen: Zwei, in Brandenburg'])
    })

    it('gallery: a list whose every entry is incomplete renders no dl', () => {
        for (const file of ['projects/bakehouse.html', 'de/projekte/backstube.html']) {
            const main = mainOf(file)
            expect(main, file).not.toContain('facts')
            expect(main, file).toMatch(/<\/header>\s*<div class="page__body gallery">/)
        }
    })

    it('renders one dl.facts at most, and only on the pages with complete pairs', () => {
        const withFacts = pages(pub).filter(({ html }) => html.includes('<dl class="facts">')).map(({ file }) => file).sort()
        expect(withFacts).toEqual(['about.html', path.join('de', 'index.html'), path.join('de', 'ueber-uns.html'), 'index.html'])
        for (const { file, html } of pages(pub)) expect(html.split('<dl class="facts">').length, file).toBeLessThanOrEqual(2)
    })
})
