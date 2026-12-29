import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import ErrorEn from "../app/(en)/error"
import ErrorId from "../app/(id)/error"
import { LandingPage } from "../components/features/landing/landing-page"
import { NotFoundPage } from "../components/features/landing/not-found-page"
import { COMMERCIAL_LICENSE_URL, DOCS_URL, FOUNDRY_URL, REPO_URL } from "../lib/addresses"
import { CHAIN_LINES, COPY, ENTRY_BOXES, HERO_UP, LANGS, PRIVATE_BOXES, rightsLine, type Lang } from "../lib/landing/copy"
import { BOX_STEPS, leaves } from "./support"

const html = (lang: Lang) => renderToStaticMarkup(createElement(LandingPage, { lang }))
const attrs = (markup: string, name: string) => [...markup.matchAll(new RegExp(`${name}="([^"]*)"`, "g"))].map((m) => m[1])
const decode = (value: string) => value.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'")

describe("the landing page", () => {
  it.each(LANGS)("has one h1 and no skipped heading level (%s)", (lang) => {
    const markup = html(lang)
    expect(markup.match(/<h1[ >]/g)).toHaveLength(1)
    const levels = [...markup.matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]))
    expect(levels[0]).toBe(1)
    levels.forEach((level, index) => {
      if (index > 0) expect(level - levels[index - 1], `heading ${index}`).toBeLessThanOrEqual(1)
    })
  })

  it.each(LANGS)("has a section behind every link that points to one on the page (%s)", (lang) => {
    const markup = html(lang)
    const ids = new Set(attrs(markup, "id"))
    const targets = attrs(markup, "href").filter((href) => href.startsWith("#"))
    // The five header links, the five footer links, the hero and band buttons.
    expect(targets.length).toBeGreaterThanOrEqual(11)
    for (const target of targets) expect(ids.has(target.slice(1)), `${lang}: ${target}`).toBe(true)
    // Every section of the page is a landmark region that starts with its own h2, on the left of the grid.
    // Private sets its head beside its picture, in a split that opens on the same left edge.
    for (const id of ["how", "runs", "private", "limits", "pricing", "get"]) {
      expect(markup, `${lang}: ${id}`).toMatch(new RegExp(`<section id="${id}"[^>]*><div class="sv-wrap[^"]*">(?:<div class="sv-split[^"]*">)?<div class="sv-head[^"]*"><h2>`))
    }
  })

  it.each(LANGS)("puts each section title in one column: the title, then its lede, then what the section lists (%s)", (lang) => {
    // A split head (the title beside its lede) and a grid that set the title beside the entries are gone.
    const markup = html(lang)
    for (const id of ["how", "runs", "private", "limits", "pricing", "get"]) {
      const section = new RegExp(`<section id="${id}"[^>]*>([\\s\\S]*?)</section>`).exec(markup)?.[1] ?? ""
      // Private sets its head beside its picture: the split opens on the same left edge.
      expect(section, `${lang}: ${id}`).toMatch(/^<div class="sv-wrap">(?:<div class="sv-split[^"]*">)?<div class="sv-head"><h2>[^<]*<\/h2><p class="sv-lede">/)
    }
    expect(markup).not.toMatch(/sv-head--split|sv-private__head|sv-get__head/)
  })

  it.each(LANGS)("shows each part that is not built under a Coming soon chip, right above its title (%s)", (lang) => {
    const markup = html(lang)
    const chips = [...markup.matchAll(/<span data-size="page" data-slot="badge" class="ef-badge ef-badge--soon-quiet sv-soon">[\s\S]*?<\/span><h3>([^<]*)<\/h3>/g)].map((m) => decode(m[1]))
    expect(chips).toEqual(COPY[lang].limits.items.filter((item) => item.soon).map((item) => item.title))
    expect(markup.split("ef-badge--soon-quiet sv-soon").length - 1).toBe(chips.length)
    // The release mark of the build section is the one other Coming soon badge.
    expect(markup.split(`</svg>${COPY[lang].limits.soon}</span>`).length - 1).toBe(chips.length + 1)
  })

  it.each(LANGS)("writes the word mark as Serv, with a capital, in the header and the footer (%s)", (lang) => {
    expect(html(lang).match(/<span class="sv-brand__word">Serv<\/span>/g)).toHaveLength(2)
    expect(renderToStaticMarkup(createElement(NotFoundPage))).toContain('<span class="sv-brand__word">Serv</span>')
  })

  it.each(LANGS)("ends with a band whose one link is the source, since the build section above it holds the commands (%s)", (lang) => {
    const band = new RegExp('<section class="sv-sec sv-band">([\\s\\S]*?)</section>').exec(html(lang))?.[1] ?? ""
    expect(band).not.toBe("")
    expect(attrs(band, "href")).toEqual([REPO_URL])
  })

  it.each(LANGS)("has the header of the standard: Product, Pricing, Docs, then language, theme, GitHub and Download (%s)", (lang) => {
    const markup = html(lang)
    const c = COPY[lang]
    const nav = new RegExp('<nav class="sv-nav"[^>]*>([\\s\\S]*?)</nav>').exec(markup)?.[1] ?? ""
    expect(attrs(nav, "href")).toEqual(["#top", "#pricing", DOCS_URL])
    const words = nav.replace(/<span class="sv-tip"[^>]*>[^<]*<\/span>/g, "")
    expect([...words.matchAll(/>([^<]+)<\/a>/g)].map((m) => m[1])).toEqual([c.header.nav.product, c.header.nav.pricing, c.header.nav.docs])
    // Docs shows where it leads as text, not only in its name: in the page's language, with the English mark on /id.
    expect(nav).toContain(`${c.header.nav.docs}<span class="sv-tip" aria-hidden="true">${c.header.docsTip}</span></a>`)
    if (lang === "id") expect(c.header.docsTip).toContain("(bahasa Inggris)")
    // No Download link in the nav, and Compare is not there until Serv has a page for it.
    expect(nav).not.toMatch(/#get|Download|Unduh|Compare|Perbandingan/)
    const tools = /<div class="sv-tools">([\s\S]*?)<\/div><(?:button|div)/.exec(markup)?.[1] ?? ""
    const classes = [...tools.matchAll(/class="sv-tool ([^"]*)"/g)].map((m) => m[1].split(" ").pop())
    expect(classes).toEqual(["sv-tool--lang", "sv-tool--theme", "sv-tool--github", "sv-tool--download"])
    const other = c.header.otherLanguage
    expect(tools).toContain(`aria-label="${other.name} (${other.code})"`)
    expect(tools).toContain(`<span aria-hidden="true">${other.code}</span><span class="sv-tip" aria-hidden="true">${other.name}</span>`)
    expect(tools).toContain(`href="${REPO_URL}" class="sv-tool sv-tool--icon sv-tool--github" aria-label="GitHub"`)
    // The filled tool draws Meridian's code glyph (no download arrow: there is nothing to download), then its label.
    expect(tools).toMatch(new RegExp(`<a href="#get" class="sv-tool sv-tool--download"><span[^>]*data-slot="icon"[^>]*><svg[\\s\\S]*?</svg>\\s*</span>${c.header.download}</a>`))
    expect(tools).not.toContain("M12 4v11M7 10l5 5 5-5M5 20h14")
    // The menu of a phone holds the same links, then Download, then the three tools.
    const panel = /<div id="[^"]*" class="sv-menu__panel" hidden="">([\s\S]*)<\/div><\/div><\/header>/.exec(markup)?.[1] ?? ""
    expect(attrs(panel, "href")).toEqual(["#top", "#pricing", DOCS_URL, "#get", other.lang === "id" ? "/id" : "/", REPO_URL])
    expect(markup).toMatch(new RegExp(`<button[^>]*class="sv-tool sv-tool--icon sv-menu__button" aria-expanded="false" aria-controls="[^"]+" aria-label="${c.header.openMenu}"`))
  })

  it.each(LANGS)("writes every aria-label in the language of the page (%s)", (lang) => {
    const markup = html(lang)
    const c = COPY[lang]
    const allowed = new Set([
      c.header.homeLabel,
      c.header.navLabel,
      c.header.themeToLight,
      c.header.themeToDark,
      c.header.github,
      c.header.docsName,
      c.header.openMenu,
      `${c.header.otherLanguage.name} (${c.header.otherLanguage.code})`,
      c.hero.thread.label,
      // The output of serv up in the thread is a Meridian Terminal, named by its command, in both languages.
      HERO_UP.command,
      ...c.runs.entries.flatMap((entry) => entry.labels),
      c.private.keyLabel,
      c.private.readersLabel,
      c.get.label,
      c.get.nextLabel,
      c.get.chain.fileLabel,
      c.get.deploy.label,
    ])
    const labels = attrs(markup, "aria-label").map(decode)
    expect(labels.length).toBeGreaterThan(14)
    for (const label of labels) expect(allowed.has(label), `${lang}: ${label}`).toBe(true)
    // None of them is the English text on the Indonesian page.
    if (lang === "id") {
      const english = new Set(
        leaves(COPY.en)
          .map(([, value]) => value)
          // The name of the other language, and GitHub, are the same words on both pages.
          .filter((value) => value !== COPY.id.header.otherLanguage.name && value !== COPY.id.header.github),
      )
      for (const label of labels) expect(english.has(label), label).toBe(false)
    }
  })

  it.each(LANGS)("reaches the hero's buttons before its picture, in reading order (%s)", (lang) => {
    // The markup is the order of Tab and of a screen reader: title, lead, buttons, proof, then the thread with its
    // own control (the toggle of the serv up output). A phone shows the title, the lead, then the thread above the
    // buttons (CSS order; test/browser/details.e2e.ts measures it).
    const markup = html(lang)
    const at = (name: string) => markup.indexOf(`class="ef-hero__${name}`)
    const order = ["title", "sub", "actions", "proof", "visual"].map(at)
    expect(order.every((index) => index >= 0), order.join(", ")).toBe(true)
    expect([...order].sort((x, y) => x - y)).toEqual(order)
  })

  it.each(LANGS)("names the output of serv up as a group, not a live log, with no tab stop while it fits (%s)", (lang) => {
    const body = /<div class="ef-term__body"[^>]*>/.exec(html(lang))?.[0] ?? ""
    expect(body).toContain('role="group"')
    expect(body).toContain(`aria-label="${HERO_UP.command}"`)
    expect(body).not.toMatch(/aria-live|role="log"|tabindex/i)
  })

  it.each(LANGS)("keeps each word of the serv up output in one piece, so a hash, a path or an address is never cut (%s)", (lang) => {
    // A browser may break after the "…" of the short hash or after a "/", whatever the box's wrapping rules say.
    const lines = [...html(lang).matchAll(/<div class="ef-term__line">([\s\S]*?)<\/div>/g)].map((m) => m[1])
    // The text stays as serv printed it, so copying it copies the output.
    expect(lines.map((line) => decode(line.replace(/<[^>]*>/g, "")))).toEqual(HERO_UP.output)
    for (const word of ["f3a59148…444263d5", "http://127.0.0.1:7378,"]) {
      expect(lines.join("\n")).toContain(`<span class="sv-word">${word}</span>`)
    }
  })

  it.each(LANGS)("hides the $ prompt from assistive technology and has one for every typed command (%s)", (lang) => {
    const markup = html(lang)
    const prompts = markup.match(/<span class="sv-prompt"[^>]*>/g) ?? []
    expect(prompts).toHaveLength(BOX_STEPS.length)
    for (const tag of prompts) expect(tag).toContain('aria-hidden="true"')
    // The prompt is not in the text of the command: the line starts with the command itself.
    expect(markup).toContain('$ </span>serv up</span>')
    // A file is not typed, so it has no prompt: its lines are output lines, with their own indentation.
    expect(markup).toContain('<span class="sv-out">apps:</span>\n<span class="sv-out">  guestbook:</span>')
  })

  it.each(LANGS)("keeps every flag of inline code in one piece, so a line can break only at a space (%s)", (lang) => {
    const markup = html(lang)
    for (const flag of ["-redis", "-postgres"]) expect(markup).toContain(`<span class="sv-word">${flag}</span>`)
    // A word of inline code is never split by markup inside it.
    expect(markup).not.toMatch(/<span class="sv-word">[^<]*<(?!\/span>)/)
  })

  it.each(LANGS)("keeps every line of a box whole: a command and its output are never cut into words (%s)", (lang) => {
    const markup = decode(html(lang))
    expect(markup).toContain(`$ </span>curl -X PUT -d 'hello' http://127.0.0.1:7377/_serv/kv/greeting</span>`)
    expect(markup).toContain(`<span class="sv-out">hello from a program in serv's machine</span>`)
    // The box is the only place a command is written, and it has no word markup inside it.
    for (const box of markup.match(/<pre class="sv-code[\s\S]*?<\/pre>/g) ?? []) expect(box).not.toContain("sv-word")
  })

  it.each(LANGS)("shows what each command printed, line by line (%s)", (lang) => {
    const markup = html(lang)
    const outputs = BOX_STEPS.reduce((total, step) => total + (step.output?.length ?? 0), 0)
    // The yaml of the guestbook has seven lines, the readers' example three and the chain block of the build section three.
    expect((markup.match(/<span class="sv-out[ "]/g) ?? []).length).toBe(outputs + 7 + 3 + CHAIN_LINES.length)
  })

  it.each(LANGS)("leaves no raw backtick on the page (%s)", (lang) => {
    expect(html(lang)).not.toContain("`")
  })

  it.each(LANGS)("has a named group around every code box, and no box is a keyboard stop until it scrolls (%s)", (lang) => {
    const markup = html(lang)
    // The server cannot know whether a box scrolls, so it renders none as a stop: ScrollBox adds the
    // stop in the browser, only to a box wider than its place. 13 of 43 stops of the first build were boxes that did not scroll.
    const boxes = markup.match(/<pre class="sv-code[^"]*">/g) ?? []
    expect(markup).not.toMatch(/<pre[^>]*tabindex/i)
    expect(boxes.length).toBe(markup.match(/<div class="sv-cmd" role="group" aria-label="[^"]+">/g)?.length)
    expect(boxes.length).toBeGreaterThan(10)
  })

  it.each(LANGS)("says under a box that it keeps running, where it is so, and nothing else (%s)", (lang) => {
    const markup = html(lang)
    const specs = [...ENTRY_BOXES.flat(), ...PRIVATE_BOXES]
    const keeps = specs.filter((spec) => "steps" in spec && spec.keeps).length
    expect(markup.split(`<p class="sv-cap">${COPY[lang].session.keeps}</p>`).length - 1).toBe(keeps)
    expect((markup.match(/<p class="sv-cap">/g) ?? []).length).toBe(keeps)
  })

  it.each(LANGS)("ends with the person-and-company line in the form of the Cops site (efolusi/cops v0.4.11) (%s)", (lang) => {
    const year = new Date().getFullYear()
    expect(html(lang)).toContain(`<p>${rightsLine(lang, year)}</p>`)
    // Cops v0.4.11, lib/site/i18n.ts footer.rights, with Serv in the place of Cops.
    expect(rightsLine("en", year)).toBe(
      `© ${year} PT Efolusi Dunia Teknologi. The Serv command line © Sugeng Agung Suganda, free software under AGPL-3.0. Logos of other products belong to their owners.`,
    )
    expect(rightsLine("id", year)).toBe(
      `© ${year} PT Efolusi Dunia Teknologi. Command line Serv © Sugeng Agung Suganda, perangkat lunak bebas di bawah AGPL-3.0. Logo produk lain milik pemiliknya.`,
    )
    // The tagline names no maker: the line under it says who holds what.
    expect(COPY[lang].footer.tag).not.toMatch(/Efolusi/)
  })

  it.each(LANGS)("explains the hero's picture in a caption under the thread, inside the hero's visual (%s)", (lang) => {
    const visual = /<div class="ef-hero__visual">([\s\S]*?)<\/figure><\/div>/.exec(html(lang))?.[1] ?? ""
    expect(visual).toMatch(/^<figure class="sv-hero-figure">/)
    expect(decode(visual.replace(/<[^>]*>/g, ""))).toContain(COPY[lang].hero.thread.caption.replace(/`/g, ""))
    expect(visual).toMatch(/<figcaption class="sv-hero-cap">[\s\S]*<\/figcaption>$/)
  })

  it.each(LANGS)("says where the guestbook answers right under the box that runs it, not in the column beside (%s)", (lang) => {
    const get = /<section id="get"[^>]*>([\s\S]*?)<\/section>/.exec(html(lang))?.[1] ?? ""
    const boxes = /<div class="sv-get__boxes">([\s\S]*?)<div class="sv-get__notes">/.exec(get)?.[1] ?? ""
    const run = boxes.indexOf(`aria-label="${COPY[lang].get.nextLabel}"`)
    const note = boxes.indexOf('<p class="sv-note sv-note--after">')
    expect(run).toBeGreaterThan(0)
    expect(note).toBeGreaterThan(run)
    expect(note).toBeLessThan(boxes.indexOf('<h3 class="sv-get__title">'))
    expect(get.split("127.0.0.1:7378").length - 1).toBe(1)
  })

  it.each(LANGS)("sets up a local chain as numbered steps in their order, the first with the Foundry link, then the chain block (%s)", (lang) => {
    const get = /<section id="get"[^>]*>([\s\S]*?)<\/section>/.exec(html(lang))?.[1] ?? ""
    const list = /<ol class="sv-steps">([\s\S]*?)<\/ol>/.exec(get)?.[1] ?? ""
    const items = list.match(/<li>[\s\S]*?<\/li>/g) ?? []
    expect(items).toHaveLength(COPY[lang].get.chain.steps.length)
    expect(items[0]).toContain(`<a href="${FOUNDRY_URL}">${COPY[lang].get.chain.foundry}</a>`)
    expect(get.indexOf('<ol class="sv-steps">')).toBeLessThan(get.indexOf(`aria-label="${COPY[lang].get.chain.fileLabel}"`))
    expect(get).toContain(`aria-label="${COPY[lang].get.deploy.label}"`)
  })

  it.each(LANGS)("links the commercial licence of the source from Pricing (%s)", (lang) => {
    const pricing = /<section id="pricing"[^>]*>([\s\S]*?)<\/section>/.exec(html(lang))?.[1] ?? ""
    expect(pricing).toContain(`${COPY[lang].pricing.licence} <a href="${COMMERCIAL_LICENSE_URL}">${COPY[lang].pricing.licenceLink}</a>`)
  })

  it.each(LANGS)("gives every link a name, and every link to another page the language it is in (%s)", (lang) => {
    const markup = html(lang)
    for (const m of markup.matchAll(/<a ([^>]*)>([\s\S]*?)<\/a>/g)) {
      const text = m[2].replace(/<[^>]*>/g, "").trim()
      expect(text.length > 0 || /aria-label="[^"]+"/.test(m[1]), `an unnamed link: ${m[1]}`).toBe(true)
    }
    const other = COPY[lang].header.otherLanguage
    // React writes the attribute as hrefLang; HTML does not care about the case.
    expect(markup).toMatch(new RegExp(`<a href="${other.lang === "id" ? "/id" : "/"}" hreflang="${other.lang}" lang="${other.lang}"`, "i"))
  })

  it("has the switch to the other theme as a button named by its tooltip, both pairs in the markup", () => {
    // The stylesheet shows the pair that fits the theme on <html>, so the name is right before React runs; an
    // aria-label from React's state would name the dark theme on a dark page until hydration.
    for (const lang of LANGS) {
      const c = COPY[lang]
      const button = /<button[^>]*sv-tool--theme[^>]*>[\s\S]*?<\/button>/.exec(html(lang))?.[0] ?? ""
      expect(button).toContain('type="button"')
      expect(button).not.toContain("aria-label=")
      expect(button).toContain(`<span class="sv-tip"><span data-when="light">${c.header.themeToDark}</span><span data-when="dark">${c.header.themeToLight}</span></span>`)
      expect(button.match(/<svg data-when="(light|dark)"/g)).toEqual(['<svg data-when="light"', '<svg data-when="dark"'])
    }
  })

  it("uses plain anchors, so a click between / and /id is a full page load", () => {
    expect(readFileSync("components/features/landing/landing-page.tsx", "utf8")).not.toMatch(/from "next\/link"/)
  })

  it("collects nothing and sells nothing: no form, no input, no sign-in or pricing link, no wallet to connect", () => {
    for (const lang of LANGS) {
      const markup = html(lang)
      expect(markup).not.toMatch(/<(form|input|textarea|select)\b/)
      for (const href of attrs(markup, "href")) {
        // "#pricing" is the section of this page that says there is no price.
        if (href === "#pricing") continue
        expect(href, `${lang}: ${href}`).not.toMatch(/sign-?in|sign-?up|login|pricing|checkout|buy|wallet|connect/i)
      }
      // The only controls that are not links: the theme switch in the header and in the phone menu, the menu button,
      // and the toggle of the serv up output in the hero's thread (Meridian's ToolCall).
      expect((markup.match(/<button\b/g) ?? []).length).toBe(4)
    }
  })

  it("has no image of its own on the page: the mark is inline and the cards are named in <meta> only", () => {
    for (const lang of LANGS) expect(html(lang)).not.toMatch(/<img\b/)
  })
})

describe("the 404", () => {
  it("is in English first and Indonesian second, marked with its language", () => {
    const markup = renderToStaticMarkup(createElement(NotFoundPage))
    expect(markup).toContain(COPY.en.notFound.title)
    expect(markup).toContain(`<section class="sv-notice" lang="id">`)
    expect(markup).toContain(COPY.id.notFound.title)
    expect(markup).toContain('href="/"')
    expect(markup).toContain('href="/id"')
  })

  it("has the one header of every page, its section links on the English landing page", () => {
    const markup = renderToStaticMarkup(createElement(NotFoundPage))
    const nav = new RegExp('<nav class="sv-nav"[^>]*>([\\s\\S]*?)</nav>').exec(markup)?.[1] ?? ""
    expect(attrs(nav, "href")).toEqual(["/#top", "/#pricing", DOCS_URL])
    expect(markup).toContain('<a href="/#get" class="sv-tool sv-tool--download">')
    expect(markup).toContain(`href="${REPO_URL}" class="sv-tool sv-tool--icon sv-tool--github" aria-label="GitHub"`)
    expect(markup).toContain('class="sv-tool sv-tool--icon sv-menu__button"')
  })
})

describe("the error boundary of each language", () => {
  it.each([
    ["en", ErrorEn],
    ["id", ErrorId],
  ] as const)("says its message in its own language (%s)", (lang, Boundary) => {
    const markup = renderToStaticMarkup(createElement(Boundary, { error: new Error("x"), reset: () => {} }))
    expect(markup).toContain(COPY[lang].errors.title)
    expect(markup).toContain(COPY[lang].errors.retry)
    expect(markup).toContain(COPY[lang].errors.reload)
    const other: Lang = lang === "en" ? "id" : "en"
    expect(markup).not.toContain(COPY[other].errors.title)
  })

  it("exists in each language group, so /id does not fall to the global one", () => {
    expect(readFileSync("app/(en)/error.tsx", "utf8")).toContain('lang="en"')
    expect(readFileSync("app/(id)/error.tsx", "utf8")).toContain('lang="id"')
  })
})
