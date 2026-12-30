import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { DOCS_URL, REPO_URL } from "../../lib/addresses"
import { COPY, LANGS, PATHS } from "../../lib/landing/copy"
import { Chrome, type Tab } from "./chrome"

// The header is Meridian's SiteHeader; Meridian's own checks measure its order, sizes, tooltips and phone rows. These
// check what Serv gives it, on the built page at 1440 and 390 px, English and Indonesian, light and dark:
//   1. the links: Product, Pricing, Docs, each to a target that exists, Docs named with where it goes;
//   2. the tools: the language to the same page in the other language, the theme, GitHub, Build from source;
//   3. the theme button switches the theme and keeps the choice where the script before the first paint reads it;
//   4. the phone menu opens with the same links and tools, and Escape gives the focus back to its button.
// The 404 has the same header; its section links go to the English landing page.

const SITE = process.env.SITE_URL
if (!SITE) throw new Error("SITE_URL is not set: start the built site (next start) and point SITE_URL at it")

const THEMES = ["light", "dark"] as const
const PAGES = [
  ...LANGS.map((lang) => ({ path: PATHS[lang], lang, base: "" })),
  { path: "/no-such-page", lang: "en" as const, base: PATHS.en },
]

async function waitFor(tab: Tab, expression: string) {
  for (let i = 0; i < 50; i++) {
    if (await tab.ev<boolean>(expression)) return true
    await new Promise((r) => setTimeout(r, 100))
  }
  return false
}

let chrome: Chrome
beforeAll(async () => {
  chrome = await Chrome.start()
})
afterAll(async () => {
  await chrome?.stop()
})

describe("the header at 1440 px", () => {
  for (const theme of THEMES)
    it(`has Serv's links and tools, ${theme}`, async () => {
      for (const { path, lang, base } of PAGES) {
        const c = COPY[lang]
        const other = c.header.otherLanguage
        const tab = await chrome.open(SITE + path, { width: 1440, theme })
        const at = `${path} ${theme}`
        try {
          expect(await tab.ev<string | null>("document.documentElement.getAttribute('data-theme')"), at).toBe(theme)
          // --sv-nav-h follows the bar (landing.css).
          expect(await tab.ev<number>("Math.round(document.querySelector('.ef-site-header').getBoundingClientRect().height)"), at).toBe(76)

          // 1. The links, and that each target is there.
          const nav = await tab.ev<{ text: string; name: string | null; href: string; target: boolean; current: boolean }[]>(
            `[...document.querySelectorAll('.ef-site-header__nav a')].map((a) => ({ text: a.textContent.trim(), name: a.getAttribute('aria-label'), href: a.getAttribute('href'), current: a.getAttribute('aria-current') === 'page', target: a.getAttribute('href').includes('#') && !a.getAttribute('href').startsWith('https://') ? Boolean(document.getElementById(a.getAttribute('href').split('#')[1])) || a.getAttribute('href').startsWith('/') : true }))`,
          )
          expect(nav.map((link) => link.text), at).toEqual([c.header.nav.product, c.header.nav.pricing, c.header.nav.docs])
          expect(nav.map((link) => link.href), at).toEqual([`${base}#top`, `${base}#pricing`, DOCS_URL])
          for (const link of nav) expect(link.target, `${at}: ${link.href}`).toBe(true)
          expect(nav[2].name, at).toBe(`${c.header.nav.docs}, ${lang === "id" ? "di" : "on"} ${c.header.docsPlace}`)
          expect(nav.map((link) => link.current), at).toEqual([base === "", false, false])

          // 2. The tools, in the bar.
          const tools = await tab.ev<{ language: string | null; github: string | null; primary: string | null; primaryText: string; theme: boolean }>(`(() => {
            const bar = document.querySelector('.ef-site-header__inner [data-slot="header-tools"]');
            return {
              language: bar.querySelector('.ef-header-tools__language')?.getAttribute('href') ?? null,
              github: bar.querySelector('.ef-header-tools__github')?.getAttribute('href') ?? null,
              primary: bar.querySelector('.ef-header-tools__primary')?.getAttribute('href') ?? null,
              primaryText: bar.querySelector('.ef-header-tools__primary')?.textContent.trim() ?? '',
              theme: Boolean(bar.querySelector('[data-slot="theme-toggle"]')),
            };
          })()`)
          expect(tools, at).toEqual({ language: PATHS[other.lang], github: REPO_URL, primary: `${base}#get`, primaryText: c.header.download, theme: true })

          // 3. The theme button switches the theme and keeps the choice for the script before the first paint.
          await tab.ev(`document.querySelector('.ef-site-header__inner [data-slot="theme-toggle"]').click()`)
          const flipped = theme === "dark" ? "light" : "dark"
          expect(await waitFor(tab, `document.documentElement.getAttribute('data-theme') === '${flipped}'`), `${at}: the theme did not switch`).toBe(true)
          expect(await tab.ev<string | null>("(() => { try { return localStorage.getItem('efolusi-theme') } catch { return null } })()"), at).toBe(flipped)
          await tab.ev("(() => { try { localStorage.clear() } catch {} document.cookie = 'efolusi_theme=; Max-Age=0; Path=/'; return 1 })()")

          // The phone menu is not shown at this width.
          expect(await tab.ev<string>("getComputedStyle(document.querySelector('.ef-site-header__menu')).display"), at).toBe("none")
        } finally {
          await tab.close()
        }
      }
    })
})

describe("the header at 390 px", () => {
  for (const theme of THEMES)
    for (const lang of LANGS)
      it(`opens the phone menu with the same links and tools, and Escape closes it, ${lang} ${theme}`, async () => {
        const c = COPY[lang]
        const tab = await chrome.open(SITE + PATHS[lang], { width: 390, theme })
        const at = `${lang} ${theme}`
        try {
          // --sv-nav-h follows the bar below the fold too (landing.css).
          expect(await tab.ev<number>("Math.round(document.querySelector('.ef-site-header').getBoundingClientRect().height)"), at).toBe(64)
          expect(await tab.ev<string>("getComputedStyle(document.querySelector('.ef-site-header__nav')).display"), at).toBe("none")
          let opened = false
          for (let i = 0; i < 50 && !opened; i++) {
            await tab.ev("document.querySelector('.ef-site-header__menu').getAttribute('aria-expanded') === 'false' && document.querySelector('.ef-site-header__menu').click()")
            await new Promise((r) => setTimeout(r, 100))
            opened = await tab.ev<boolean>("document.querySelector('.ef-site-header__panel').hasAttribute('data-open')")
          }
          expect(opened, `${at}: the menu did not open`).toBe(true)
          const hrefs = await tab.ev<string[]>("[...document.querySelectorAll('.ef-site-header__panel a[href]')].map((a) => a.getAttribute('href'))")
          expect(hrefs, at).toEqual(["#top", "#pricing", DOCS_URL, "#get", PATHS[c.header.otherLanguage.lang], REPO_URL])
          await tab.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 })
          await tab.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 })
          expect(await waitFor(tab, "!document.querySelector('.ef-site-header__panel').hasAttribute('data-open')"), `${at}: Escape did not close it`).toBe(true)
          expect(await tab.ev<boolean>("document.activeElement === document.querySelector('.ef-site-header__menu')"), at).toBe(true)
        } finally {
          await tab.close()
        }
      })
})

describe("the language of a page", () => {
  for (const lang of LANGS)
    it(`is stored in the browser when the page opens, not by the server's answer (${lang})`, async () => {
      const tab = await chrome.open(SITE + PATHS[lang], { width: 1440, theme: "light" })
      try {
        expect(await waitFor(tab, `document.cookie.split('; ').includes('lang=${lang}')`), lang).toBe(true)
      } finally {
        await tab.close()
      }
    })
})
