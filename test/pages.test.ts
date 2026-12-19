import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import ErrorEn from "../app/(en)/error"
import ErrorId from "../app/(id)/error"
import { LandingPage } from "../components/features/landing/landing-page"
import { NotFoundPage } from "../components/features/landing/not-found-page"
import { COPY, LANGS, type Lang } from "../lib/landing/copy"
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
    // The five header links, the six footer links, the hero and band buttons.
    expect(targets.length).toBeGreaterThanOrEqual(13)
    for (const target of targets) expect(ids.has(target.slice(1)), `${lang}: ${target}`).toBe(true)
    // Every section of the page is a landmark region that starts with its own h2.
    for (const id of ["how", "deploy", "services", "private", "limits", "get", "faq"]) {
      expect(markup, `${lang}: ${id}`).toMatch(new RegExp(`<section id="${id}"[^>]*><div class="sv-wrap"><div class="sv-head"><h2>`))
    }
  })

  it.each(LANGS)("has header items that jump to the sections of the page (%s)", (lang) => {
    const nav = new RegExp('<nav class="sv-nav"[^>]*>([\\s\\S]*?)</nav>').exec(html(lang))?.[1] ?? ""
    expect(attrs(nav, "href")).toEqual(["#how", "#deploy", "#private", "#limits", "#get"])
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
      c.deploy.fileLabel,
      c.deploy.runLabel,
      c.deploy.linuxLabel,
      c.deploy.composeLabel,
      ...c.services.rows.map((row) => row.label),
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
    expect(markup).toContain('$ </span><span class="sv-word">serv</span>')
    // A file is not typed, so it has no prompt: its lines are output lines.
    expect(markup).toContain('<span class="sv-out sv-ind-0"><span class="sv-word">apps:</span></span>')
  })

  it.each(LANGS)("keeps every flag in one piece, so a line can break only at a space (%s)", (lang) => {
    const markup = html(lang)
    for (const flag of ["-redis", "-postgres", "-d", "-X"]) expect(markup).toContain(`<span class="sv-word">${flag}</span>`)
    // A word of a command is never split by markup inside it.
    expect(markup).not.toMatch(/<span class="sv-word">[^<]*<(?!\/span>)/)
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

  it.each(LANGS)("makes every scrolling code box a keyboard stop with a named group around it (%s)", (lang) => {
    const markup = html(lang)
    const boxes = markup.match(/<pre class="sv-code[^"]*" tabindex="0">/g) ?? []
    expect(boxes.length).toBe(markup.match(/<div class="sv-cmd" role="group" aria-label="[^"]+">/g)?.length)
    expect(boxes.length).toBeGreaterThan(10)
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
