// The home pages with the fixture-only plugins (§S19.1, §S22): plugin-stacks
// fills the stack-group seam through the fixture's override, two stacks per
// language in `stack_order`; plugin-one-page merges a section into each home
// page's div.page__body. Without the plugins (noplugins) the sources render
// nothing, and both builds stay clean (build.test.js, validate.test.js).
import path from 'node:path'
import { describe, expect, inject, it } from 'vitest'
import { countTags, elementByClass, frontmatter, listFiles, page, stripTags } from '@nera-static/test-utils'
import { SITE } from './variants.js'

const builds = inject('builds')
const pagesDir = path.join(SITE, 'pages')

const mainOf = (build, file) => elementByClass(page(build.public, file), 'main', 'site-main')
// The text of every element with `className`, in document order.
const textsByClass = (html, tag, className) =>
    [...html.matchAll(new RegExp(`<${tag} class="${className}">([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => stripTags(m[1]).trim())
// The fixture's source pages under `dir`, with their frontmatter.
const sources = (dir) => listFiles(path.join(pagesDir, dir), ['.md']).map((file) => frontmatter(path.join(pagesDir, dir, file)))

const HOMES = [
    { file: 'index.html', lang: 'en', stacks: 'stacks', sections: 'sections', anchor: 'this-week', heading: 'This week' },
    { file: 'de/index.html', lang: 'de', stacks: 'de/stacks', sections: 'de/sections', anchor: 'diese-woche', heading: 'Diese Woche' },
]

describe('plugin-stacks in the stack-group seam (§S19.3)', () => {
    it('the fixture writes the stacks out of order: build order is not stack_order', () => {
        for (const { stacks, lang } of HOMES) {
            const metas = sources(stacks)
            expect(metas.map((meta) => meta.stack_order), lang).toEqual([2, 1])
            for (const meta of metas) {
                expect(meta, lang).toMatchObject({ type: 'stack', stack_group: 'home', lang })
                expect(meta.layout, lang).toBeUndefined()
            }
        }
    })

    for (const { file, lang, stacks } of HOMES) {
        it(`${file}: two article.stack-group__item of its language, in stack_order, after the cards`, () => {
            const main = mainOf(builds.default, file)
            const group = elementByClass(main, 'div', 'stack-group')
            expect(countTags(group, 'article')).toBe(2)
            expect(group.match(/<article class="stack-group__item">/g)).toHaveLength(2)
            const titles = [...sources(stacks)].sort((a, b) => a.stack_order - b.stack_order).map((meta) => meta.title)
            expect(textsByClass(group, 'p', 'stack-group__title'), lang).toEqual(titles)
            // each item: the stack's content in the body, then its title
            const item = /<article class="stack-group__item">\s*<div class="stack-group__body">\s*<blockquote>[\s\S]*?/
            expect(group).toMatch(new RegExp(`^\\s*${item.source}<\\/div>\\s*<p class="stack-group__title">`))
            expect(main).toMatch(/<\/ul>\s*<div class="stack-group">/)
        })
    }

    it('the stack titles are p, not headings: no heading inside the group', () => {
        for (const { file } of HOMES) {
            const group = elementByClass(mainOf(builds.default, file), 'div', 'stack-group')
            expect(group, file).not.toMatch(/<h[1-6][\s>]/)
        }
    })

    it('the stack pages render no page of their own, with or without the plugin', () => {
        for (const build of [builds.default, builds.noplugins]) {
            const files = listFiles(build.public, ['.html'])
            expect(files.some((file) => /(^|[\\/])(stacks|sections)[\\/]/.test(file)), build.name).toBe(false)
        }
    })

    it('without plugin-stacks nothing of the stacks reaches the home pages', () => {
        for (const { file, stacks } of HOMES) {
            const main = mainOf(builds.noplugins, file)
            expect(main, file).not.toContain('stack-group')
            for (const meta of sources(stacks)) expect(main, file).not.toContain(meta.title)
        }
    })
})

describe('plugin-one-page on the home pages (§S19.5)', () => {
    for (const { file, sections, anchor, heading } of HOMES) {
        it(`${file}: the merged source is a section inside div.page__body, after the page's own content`, () => {
            const [meta] = sources(sections)
            expect(meta.layout).toBeUndefined()
            expect(meta.add_to_page).toBe(`/${file}`)

            const body = elementByClass(mainOf(builds.default, file), 'div', 'page__body')
            // the page's own Markdown, then the bare section, last in the body
            expect(body).toMatch(/^\s*<h2>[^<]+<\/h2>\s*<p>[\s\S]*<\/p>\s*<section>/)
            const section = `<section>\\s*<a id="${anchor}"></a>\\s*<h2>${heading}</h2>\\s*<p>[^<]+</p>\\s*</section>`
            expect(body).toMatch(new RegExp(`${section}\\s*$`))
            expect(countTags(body, 'section')).toBe(1)
        })
    }

    it('without plugin-one-page the home pages hold no section in div.page__body', () => {
        for (const { file, anchor, heading } of HOMES) {
            const body = elementByClass(mainOf(builds.noplugins, file), 'div', 'page__body')
            expect(body, file).not.toContain('<section')
            expect(body, file).not.toContain(anchor)
            expect(body, file).not.toContain(heading)
        }
    })
})
