# Changelog

All notable changes to `@nera-static/theme-business` are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and the theme follows [semantic versioning](https://semver.org/) over its contract (see the README).

## [3.2.0] - 2027-01-01

### Changed

-   The peer range of the optional `@nera-static/plugin-images` is `^1.1.1` (was `^1.0.2`), the first version without `cheerio`, whose current release depends on a vulnerable `domutils`. It requires Node.js 22.12 or later, like the theme. No change to views, styles, classes or `config/theme.yaml`.

## [3.1.0] - 2026-12-27

### Changed

-   The peer range of the optional `@nera-static/plugin-contact-form` is `^2.1.0` (was `^2.0.0`), so the theme is tested with the version whose `subject_field` lets a form field supply the email's subject. No change to views, styles, classes or tokens. `npm update` moves the theme and the plugin together; to use `subject_field`, publish the form's template again with `npx nera-contact-form --force`.

## [3.0.1] - 2026-12-08

### Changed

-   README: a live-demo badge under the title and a "Live demo" line before the documentation link, both pointing to [nera.js.org/themes/business/plain/](https://nera.js.org/themes/business/plain/): the demo nera.js.org builds from `@nera-static/starter-business` with `--variant plain`. No change to views, styles or tokens.

## [3.0.0] - 2026-12-07

The default look is "Plain" and replaces "Crust". Only the stylesheet and the token defaults change: views, seams, public classes, token names, `config/theme.yaml` keys and `t()` keys are the same as in 2.1.0, so nothing in the contract breaks. A changed token default alone is a minor release; this one changes the whole look a site gets without setting a token, so it is a major (see Migration).

### Changed

-   The default look is "Plain", the counterpart of theme-blog's: black on white, one system sans-serif for text and headings, no colour, hairlines instead of bands and boxes. The header has no top rule, its active item is underlined in black. The home hero is no dark band: headline, lead and buttons stand on the page beside the picture, a hairline closes it. Facts, cards and the stack group sit under a black hairline instead of in a filled panel (child-page cards with a picture have none); `h2.cards__title` has no rule under it. The footer is white under a hairline instead of a dark band. Buttons are black, the second one outlined; links are underlined; fields have a grey border. The `:focus-visible` outline is the `focus` colour everywhere, since there is no dark band to invert it on.
-   Token defaults: `color.bg` `#fff` (was `#fbf2e3`), `color.surface` `#f5f5f4` (was `#f1e0c3`), `color.text` `#141414` (was `#3b2314`), `color.muted` `#676767` (was `#6e4b2e`), `color.accent` `#000` (was `#a1400f`), `color.border` `#e4e4e2` (was `#dcc6a3`), `color.focus` `#141414` (was `#1c5f74`), `font.heading` the system sans-serif stack of `font.body` (was `'Fraunces', 'Iowan Old Style', …, Georgia, serif`), `size.width` `64rem` (was `72rem`), `size.radius` `0.375rem` (was `0.5rem`). `color.accent_text`, `font.body`, `font.mono`, `size.base`, `size.measure` and `size.space` are unchanged. Every default pair reaches at least 5.1:1 (`text` on `bg` 18.4, `muted` on `surface` 5.2; the README lists all eight).

### Fixed

-   The home hero with a picture, from a 48em wide window: the four children of `div.hero__inner` are placed, the headline, the lead and the buttons in the first column and the picture across their rows in the second. In 2.1.0 the lead landed beside the headline and the picture beside the buttons.

### Migration from v2.x

A site that sets its own colours and fonts in `config/theme.yaml` keeps them; it gets Plain's hairlines and layout, and the new `size.width` and `size.radius` unless it sets those too.

To keep Crust's colours and its serif headings, set Crust's token defaults of 2.1.0 in your site's `config/theme.yaml`:

```yaml
tokens:
    color:
        bg: '#fbf2e3'
        surface: '#f1e0c3'
        text: '#3b2314'
        muted: '#6e4b2e'
        accent: '#a1400f'
        accent_text: '#fff'
        border: '#dcc6a3'
        focus: '#1c5f74'
    font:
        heading: "'Fraunces', 'Iowan Old Style', 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif"
```

That brings back the palette and the fonts, not Crust's layout: the hero and the footer stay light, facts, cards and the stack group keep Plain's hairlines, and there is no rust top rule. Crust's full look, with its dark bands and boxes, stays on 2.x: pin `"@nera-static/theme-business": "^2.1.0"` in your `package.json`.

## [2.1.0] - 2026-12-07

Three additions the business themes Werkbank, Sprechzeit and Tresen share, so a site moves between all four by changing `theme:` alone. No new `t()` key and no new token.

### Added

-   `facts` frontmatter: up to four `{ label, value }` pairs, rendered by the new partial `partials/facts.pug` as `dl.facts` → `div.facts__item` → `dt.facts__label` + `dd.facts__value` on the home page (after the hero) and on default and gallery pages (after the page header). An entry without both keys is left out, a fifth is ignored, an empty list renders nothing.
-   The seam `partials/stack-group.pug`, after the cards of the home page; empty in the theme. Its comment shows the fill for `@nera-static/plugin-stacks`'s group `home`, with the new public classes `stack-group`, `stack-group__item`, `stack-group__body` and `stack-group__title`.
-   `div.visit` at the bottom of the home page (with `show_hours`): a `div.visit__col` with the address under `Contact details` and one with the opening hours under `Opening hours`, each only with its data. New public classes `visit`, `visit__col`.
-   Styles for all of the above, and for the bare `section` elements `@nera-static/plugin-one-page` appends to `div.page__body` (set off by a hairline), in Crust's existing tokens.

### Changed

-   On the home page, the opening hours now sit inside `div.visit` > `div.visit__col` under their `h2` instead of directly in `main`, and the address joins them. The hours partial and its classes are unchanged, so this is a minor release; but a selector that relied on the old position, such as `.site-main > h2 + .opening-hours`, no longer matches on the home page. Use `.visit .opening-hours` there. The default page keeps the hours directly in `main`.

### Fixed

-   `h2.cards__title` (with `cards_title`, on home and default pages) starts at the left edge of the content column, in line with the cards and the page body, instead of centring in it; its accent rule still spans only the heading text, and a long title wraps within the column.

## [2.0.0] - 2026-12-02

The theme on the conventions every Nera theme shares, and on the current majors of the plugins it styles. Its look, markup, classes, tokens and `config/theme.yaml` keys are unchanged.

### Changed

-   **BREAKING**: the object that holds the theme's internal helpers is `neraTheme` (was `themeBusiness`), the name every Nera theme uses, and its language switch helper is `neraTheme.languageLinks` (was `themeBusiness.languageSwitch`), as in `@nera-static/theme-blog`. The object is not part of the contract, but a layout or partial your site copied from the theme and that calls `themeBusiness.…` fails the build until it says `neraTheme.…` (see Migration).
-   **BREAKING**: the optional peers are `@nera-static/plugin-contact-form` `^2.0.0` (was `^1.1.1`) and `@nera-static/plugin-social-media-links` `^3.0.0` (was `^2.3.0`). Their markup and classes are the same as before, so the theme styles them unchanged; a site still on an older major of one of them gets a peer conflict from npm until it updates that plugin.
-   `pageLang(page)` trims the page's and the site's `lang` and falls back to `en`, and `<html lang>` is now `pageLang({ meta })`: the page's trimmed `lang`, else the site's, else `en`, as before for every site that sets a `lang`. A page in a site without any `lang` used to get `undefined` from `pageLang`; it now counts as English in the child-page lists, the footer links and the language switch.
-   The README's "What your site must do" follows plugin-contact-form 2.0.0 (every build copies the form script to `/_nera/contact-form.js`) and plugin-social-media-links 3.0.0 (no `fontawesome-cdn-link.pug` any more).
-   The token default `color.accent_text` is written `#fff` (was `#ffffff`): the same colour, so the page looks the same.
-   `CHANGELOG.md` is in the package.
-   Internal: `npm run lint` runs `nera-stan`, the tests use the theme suites of `@nera-static/test-utils`, and `npm test` runs the suite once (`npm run test:watch` watches). No published file names an internal spec section any more.

### Migration from v1.x

1.  Search your site's `theme/views/` for the old names and rename them:

    ```bash
    grep -rn 'themeBusiness' theme/views
    ```

    ```pug
    //- before
    each href in themeBusiness.extraCss()
    each link in themeBusiness.languageSwitch(pageLang({ meta }))
    //- after
    each href in neraTheme.extraCss()
    each link in neraTheme.languageLinks(pageLang({ meta }))
    ```

    A site that only fills the seams and never copied a theme file has nothing to change.

2.  Update the plugins the theme styles, if your site uses them, to the majors it now names, and follow each plugin's own migration:

    ```bash
    npm install @nera-static/plugin-contact-form@^2.0.0 @nera-static/plugin-social-media-links@^3.0.0
    ```

    With plugin-contact-form 2, publish its template again (`npx nera-contact-form --force`) and delete `theme/assets/js/contact-form.js`: the form now loads `/_nera/contact-form.js`, which every build writes.

## [1.0.3] - 2026-10-25

### Fixed

-   README: drop the note on `design/`, the design source, which is no longer part of the repository.

## [1.0.2] - 2026-10-17

### Fixed

-   README: "Installation" names the Node.js floor, 22.12 or later, which `engines` already declares.

## [1.0.1] - 2026-10-17

### Fixed

-   README: "Installation" and "What your site must do" name that core 4.16.0 or later also builds a themed site without a `theme/views/` folder of its own; the folder stays recommended, since it holds the vendor copies and seam overrides, and the 4.15.0 floor relies on it.

## [1.0.0] - 2026-10-17

### Added

-   The "Crust" business theme: `views/`, `assets/css/theme.css` and `config/theme.yaml`, presentation only — no JavaScript, no web fonts, no third-party request.
-   Page types `pages/home.pug` (the hero with `hero.title`, `hero.text`, `hero.cta` and `hero.cta_secondary`, then cards and the opening hours under an `Opening hours` heading), `pages/default.pug` (cards and the same opening hours), `pages/contact.pug` (the form next to the address and the opening hours), `pages/list.pug` (one card per child page, from `list_dir`, sorted by `order`) and `pages/gallery.pug` (the captioned images of `@nera-static/plugin-images` as a grid).
-   The shell `layouts/layout.pug` with the blocks `head`, `header`, `main`, `footer` and `scripts`; the partials `head.pug`, `tokens.pug`, `helpers.pug` (`pageLang`, `sameLang`, `homeHref`, `formatDate`, `isoDate`, `hrefFor`), `header.pug`, `lang-switch.pug`, `footer.pug` (three columns: business name and address, opening hours, the `footer-extra` seam), `scripts.pug`, `page-header.pug`, `cards.pug`, `opening-hours.pug` and `address.pug`.
-   Seams `head-extra.pug`, `nav-main.pug`, `footer-extra.pug`, `scripts-extra.pug`, `hero-media.pug`, `card-media.pug` and `contact-form.pug`.
-   Design tokens `tokens.color.*` (`bg`, `surface`, `text`, `muted`, `accent`, `accent_text`, `border`, `focus`), `tokens.font.*` (`body`, `heading`, `mono`) and `tokens.size.*` (`base`, `measure`, `width`, `radius`, `space`), emitted as `--theme-*` custom properties; the keys `label`, `extra_css`, `footer_links` and `footer.show_hours`.
-   The frontmatter keys `hero`, `cards`, `cards_title`, `show_hours`, `list_dir` and `order`, and the business facts `app.business` (`name`, `street`, `postal_code`, `city`, `country`, `phone`, `email`, `hours`, `hours_note`) read from the site's `config/app.yaml`.
-   `t()` keys `Skip to content`, `Main navigation`, `Language`, `Legal`, `Opening hours`, `Closed`, `Contact details`, `Phone` and `Email`, plus `language_name` read per language by the language switch.
-   Styles for the classes of `@nera-static/plugin-contact-form` `^1.1.1`, `@nera-static/plugin-images` `^1.0.2`, `@nera-static/plugin-navigation` `^3.1.0` and `@nera-static/plugin-social-media-links` `^2.3.0`, all optional peer dependencies.
-   Requires `@nera-static/core` 4.15.0 or later (`nera.generator: >=4.15.0`).
