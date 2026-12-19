import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import ErrorEn from "../app/(en)/error"
import ErrorId from "../app/(id)/error"
import { LandingPage } from "../components/features/landing/landing-page"
import { NotFoundPage } from "../components/features/landing/not-found-page"
import { REPO_URL } from "../lib/addresses"
import { COPY, ENTRY_BOXES, LANGS, PRIVATE_BOXES, type Lang } from "../lib/landing/copy"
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
    for (const id of ["how", "runs", "private", "limits", "get"]) {
      expect(markup, `${lang}: ${id}`).toMatch(new RegExp(`<section id="${id}"[^>]*><div class="sv-wrap[^"]*"><div class="sv-head[^"]*"><h2>`))
    }
  })

  it.each(LANGS)("ends with a band whose one link is the source, since the build section above it holds the commands (%s)", (lang) => {
    const band = new RegExp('<section class="sv-sec sv-band">([\\s\\S]*?)</section>').exec(html(lang))?.[1] ?? ""
    expect(band).not.toBe("")
    expect(attrs(band, "href")).toEqual([REPO_URL])
  })

  it.each(LANGS)("has header items that jump to the sections of the page (%s)", (lang) => {
    const nav = new RegExp('<nav class="sv-nav"[^>]*>([\\s\\S]*?)</nav>').exec(html(lang))?.[1] ?? ""
    expect(attrs(nav, "href")).toEqual(["#how", "#runs", "#private", "#limits", "#get"])
    const labels = Object.values(COPY[lang].header.nav)
    for (const label of labels) expect(nav).toContain(`>${label}</a>`)
  })

  it.each(LANGS)("writes every aria-label in the language of the page (%s)", (lang) => {
    const markup = html(lang)
    const c = COPY[lang]
    const allowed = new Set([
      c.header.homeLabel,
      c.header.navLabel,
      c.header.themeToLight,
      c.header.themeToDark,
      c.hero.sampleLabel,
      ...c.runs.entries.flatMap((entry) => entry.labels),
      c.private.keyLabel,
      c.private.readersLabel,
      c.get.label,
      c.get.nextLabel,
    ])
    const labels = attrs(markup, "aria-label").map(decode)
    expect(labels.length).toBeGreaterThan(14)
    for (const label of labels) expect(allowed.has(label), `${lang}: ${label}`).toBe(true)
    // None of them is the English text on the Indonesian page.
    if (lang === "id") {
      const english = new Set(
        leaves(COPY.en)
          .map(([, value]) => value)
          .filter((value) => value !== COPY.id.header.otherLanguage.label),
      )
      for (const label of labels) expect(english.has(label), label).toBe(false)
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
    expect(markup).toContain('<span class="sv-out">serv: http://127.0.0.1:7378, app "guestbook", chain in memory (lost on exit)</span>')
    // The box is the only place a command is written, and it has no word markup inside it.
    for (const box of markup.match(/<pre class="sv-code[\s\S]*?<\/pre>/g) ?? []) expect(box).not.toContain("sv-word")
  })

  it.each(LANGS)("shows what each command printed, line by line (%s)", (lang) => {
    const markup = html(lang)
    const outputs = BOX_STEPS.reduce((total, step) => total + (step.output?.length ?? 0), 0)
    // The yaml of the guestbook has seven lines and the readers' example three: ten file lines.
    expect((markup.match(/<span class="sv-out[ "]/g) ?? []).length).toBe(outputs + 7 + 3)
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

  it.each(LANGS)("says under a box that it keeps running or was not run, where it is so (%s)", (lang) => {
    const markup = html(lang)
    const specs = [...ENTRY_BOXES.flat(), ...PRIVATE_BOXES]
    const keeps = specs.filter((spec) => "steps" in spec && spec.keeps).length + 1 // the box of the hero keeps running too
    const unrun = specs.filter((spec) => "steps" in spec && spec.unrun).length
    expect(unrun).toBe(3) // the compose file, the Postgres client and `serv key`: lines of the README, not run
    expect(markup.split(`<p class="sv-cap">${COPY[lang].session.keeps}</p>`).length - 1).toBe(keeps)
    expect(markup.split(`<p class="sv-cap">${COPY[lang].session.unrun}</p>`).length - 1).toBe(unrun)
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

  it("has the switch to the other theme as a button with a name", () => {
    for (const lang of LANGS) {
      const button = /<button[^>]*sv-iconbtn[^>]*>/.exec(html(lang))?.[0] ?? ""
      expect(button).toContain('type="button"')
      expect(button).toContain("aria-label=")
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
        expect(href, `${lang}: ${href}`).not.toMatch(/sign-?in|sign-?up|login|pricing|checkout|buy|wallet|connect/i)
      }
      // The only controls that are not links are the theme switch.
      expect((markup.match(/<button\b/g) ?? []).length).toBe(1)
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
