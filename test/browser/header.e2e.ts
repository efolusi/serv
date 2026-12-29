import { readFileSync } from "node:fs"
import { inflateSync } from "node:zlib"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { DOCS_URL, REPO_URL } from "../../lib/addresses"
import { COPY, LANGS, PATHS } from "../../lib/landing/copy"
import { Chrome, type Tab } from "./chrome"

// The header of the one header standard (2026-12-26), measured on the built page at 1440 and 390 px, English
// and Indonesian, light and dark:
//   1. the nav: Product, Pricing, Docs in that order, each to a target that exists (Compare waits for a page
//      to compare Serv); no Download link in it;
//   2. the tools: language, theme, GitHub, Download in that order, with their visible texts, names and
//      tooltips (on hover and on keyboard focus);
//   3. the boxes: theme and GitHub equal within 1 px, every tool 44 px high, the gaps between them equal;
//   4. the phone menu: the links as rows, Download at full width, then language, theme and GitHub; every
//      target at least 44 px; Escape closes it and gives the focus back to the button.
// The 404 has the same header; its section links go to the English landing page.

const SITE = process.env.SITE_URL
if (!SITE) throw new Error("SITE_URL is not set: start the built site (next start) and point SITE_URL at it")

const THEMES = ["light", "dark"] as const
/**
 * Every page has the one header: each landing page, and the 404, whose links go to the sections of the
 * English landing page (the 404 is an English document with an Indonesian notice under it).
 */
const PAGES = [
  ...LANGS.map((lang) => ({ path: PATHS[lang], lang, base: "" })),
  { path: "/no-such-page", lang: "en" as const, base: PATHS.en },
]
type Box = { top: number; right: number; bottom: number; left: number; width: number; height: number }

const BOX = `const box = (el) => { const r = el.getBoundingClientRect(); return { top: r.top, right: r.right, bottom: r.bottom, left: r.left, width: r.width, height: r.height } };`
const near = (a: number, b: number) => Math.abs(a - b) <= 1

async function waitFor(tab: Tab, expression: string) {
  for (let i = 0; i < 50; i++) {
    if (await tab.ev<boolean>(expression)) return true
    await new Promise((r) => setTimeout(r, 100))
  }
  return false
}

/** Moves the pointer to the middle of an element, so its :hover applies. */
async function hover(tab: Tab, selector: string) {
  const { x, y } = await tab.ev<{ x: number; y: number }>(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })()`)
  await tab.send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y })
}

/**
 * The colour of one pixel of the window at (x, y): a 1 x 1 PNG, read by hand (8-bit RGB or RGBA). The clip of a
 * screenshot is in page coordinates, so the scroll is added.
 */
async function pixel(tab: Tab, x: number, y: number): Promise<[number, number, number]> {
  const scrollY = await tab.ev<number>("window.scrollY")
  const { data } = await tab.send<{ data: string }>("Page.captureScreenshot", { format: "png", clip: { x, y: y + scrollY, width: 1, height: 1, scale: 1 } })
  const png = Buffer.from(data, "base64")
  let at = 8
  let type = 0
  const idat: Buffer[] = []
  while (at < png.length) {
    const length = png.readUInt32BE(at)
    const kind = png.toString("ascii", at + 4, at + 8)
    const body = png.subarray(at + 8, at + 8 + length)
    if (kind === "IHDR") {
      expect(body.readUInt32BE(0)).toBe(1)
      expect(body[8], "bit depth").toBe(8)
      type = body[9]
    }
    if (kind === "IDAT") idat.push(body)
    at += 12 + length
  }
  expect([2, 6]).toContain(type)
  // One row of one pixel: a filter byte, then the pixel. With no pixel before it or above it, every
  // filter leaves the bytes as they are.
  const row = inflateSync(Buffer.concat(idat))
  return [row[1], row[2], row[3]]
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
    it(`has the nav, the tools and the boxes of the standard, ${theme}`, async () => {
      for (const { path, lang, base } of PAGES) {
        const c = COPY[lang]
        const other = c.header.otherLanguage
        const tab = await chrome.open(SITE + path, { width: 1440, theme })
        const at = `${path} ${theme}`
        try {
          expect(await tab.ev<string | null>("document.documentElement.getAttribute('data-theme')"), at).toBe(theme)
          expect(await tab.ev<number>("Math.round(document.querySelector('.sv-header').getBoundingClientRect().height)"), at).toBe(76)

          // 1. The nav, and that each target is there.
          const nav = await tab.ev<{ text: string; name: string | null; href: string; target: boolean }[]>(`[...document.querySelectorAll('.sv-nav a')].map((a) => ({ text: [...a.childNodes].filter((n) => !(n.classList && n.classList.contains('sv-tip'))).map((n) => n.textContent).join('').trim(), name: a.getAttribute('aria-label'), href: a.getAttribute('href'), target: a.getAttribute('href').startsWith('#') ? Boolean(document.getElementById(a.getAttribute('href').slice(1))) : true }))`)
          expect(nav.map((link) => link.text), at).toEqual([c.header.nav.product, c.header.nav.pricing, c.header.nav.docs])
          expect(nav.map((link) => link.href), at).toEqual([`${base}#top`, `${base}#pricing`, DOCS_URL])
          for (const link of nav) expect(link.target, `${at}: ${link.href}`).toBe(true)
          // Docs opens GitHub, and its name says so (in the page's language).
          expect(nav.map((link) => link.name), at).toEqual([null, null, c.header.docsName])

          // 2. The tools, in order, with their texts and names.
          const tools = await tab.ev<{ cls: string; text: string; name: string | null; tip: string | null; href: string | null; box: Box }[]>(`(() => { ${BOX}
            return [...document.querySelectorAll('.sv-tools > .sv-tool')].map((el) => ({
              // The theme switch is named by its visible tooltip text (the pair that fits the theme), not by an aria-label.
              cls: el.className, name: el.getAttribute('aria-label') ?? (el.classList.contains('sv-tool--theme') ? el.querySelector('.sv-tip').innerText : null), href: el.getAttribute('href'),
              tip: el.querySelector('.sv-tip')?.innerText ?? null,
              text: [...el.childNodes].filter((n) => !(n.classList && n.classList.contains('sv-tip'))).map((n) => n.textContent).join('').trim(),
              box: box(el),
            }))
          })()`)
          expect(tools.map((tool) => tool.cls.split(" ").pop()), at).toEqual(["sv-tool--lang", "sv-tool--theme", "sv-tool--github", "sv-tool--download"])
          const [language, themeTool, github, download] = tools
          expect([language.text, language.name, language.tip, language.href], at).toEqual([other.code, `${other.name} (${other.code})`, other.name, PATHS[other.lang]])
          const themeName = theme === "dark" ? c.header.themeToLight : c.header.themeToDark
          expect([themeTool.name, themeTool.tip], at).toEqual([themeName, themeName])
          expect([github.name, github.tip, github.href, github.text], at).toEqual(["GitHub", "GitHub", REPO_URL, ""])
          expect([download.text, download.href], at).toEqual([c.header.download, `${base}#get`])

          // 3. The boxes.
          for (const tool of tools) expect(near(tool.box.height, 44), `${at}: ${tool.cls} is ${tool.box.height} high`).toBe(true)
          expect(near(themeTool.box.width, github.box.width) && near(themeTool.box.height, github.box.height), at).toBe(true)
          expect(near(themeTool.box.width, 44), at).toBe(true)
          expect(language.box.width, at).toBeGreaterThanOrEqual(43)
          const gaps = tools.slice(1).map((tool, index) => tool.box.left - tools[index].box.right)
          for (const gap of gaps) expect(near(gap, gaps[0]) && near(gap, 8), `${at}: gaps ${gaps.join(", ")}`).toBe(true)

          // The tooltips: hidden at rest, shown on keyboard focus and on hover. Hover styles apply only where the device
          // has a pointer that hovers (`@media (hover: hover)`): the launcher sets one (chrome.ts), and this says so.
          const device = await tab.ev<{ hover: boolean; pointer: boolean }>("({ hover: matchMedia('(hover: hover)').matches, pointer: matchMedia('(pointer: fine)').matches })")
          console.info(`${at}: (hover: hover) ${device.hover}, (pointer: fine) ${device.pointer}`)
          expect(device, `${at}: the browser reports no pointer that hovers`).toEqual({ hover: true, pointer: true })
          // Docs carries a tooltip too: where it leads, and on /id that it is in English.
          expect(await tab.ev<string>(`document.querySelector('.sv-nav a[href="${DOCS_URL}"] .sv-tip').textContent`), at).toBe(c.header.docsTip)
          for (const selector of [".sv-tools .sv-tool--lang", ".sv-tools .sv-tool--theme", ".sv-tools .sv-tool--github", `.sv-nav a[href="${DOCS_URL}"]`]) {
            const opacity = `getComputedStyle(document.querySelector('${selector} .sv-tip')).opacity`
            expect(await tab.ev<string>(opacity), `${at}: ${selector} at rest`).toBe("0")
            await tab.ev(`document.querySelector('${selector}').focus()`)
            expect(await tab.ev<boolean>(`document.querySelector('${selector}').matches(':focus-visible')`), `${at}: ${selector} focus`).toBe(true)
            expect(await tab.ev<string>(opacity), `${at}: ${selector} on focus`).toBe("1")
            await tab.ev("document.activeElement.blur()")
            await hover(tab, selector)
            expect(await tab.ev<string>(opacity), `${at}: ${selector} on hover`).toBe("1")
            await tab.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 1, y: 600 })
          }
          // The current page (Product, on a landing page): aria-current and a light rounded ground, no underline, no bar.
          const current = await tab.ev<{ count: number; ground: string; bar: string; radius: string; underline: string; border: string } | null>(`(() => {
            const a = document.querySelector('.sv-nav a[aria-current="page"]');
            if (!a) return null;
            const s = getComputedStyle(a);
            return { count: document.querySelectorAll('.sv-nav [aria-current]').length, ground: s.backgroundColor, bar: getComputedStyle(document.querySelector('.sv-header')).backgroundColor, radius: s.borderTopLeftRadius, underline: s.textDecorationLine, border: s.borderBottomStyle };
          })()`)
          if (base === "") {
            expect(current, at).not.toBeNull()
            expect(current!.count, at).toBe(1)
            expect(current!.ground, `${at}: the current link's ground`).not.toBe(current!.bar)
            expect(current!.ground, at).not.toBe("rgba(0, 0, 0, 0)")
            expect(current!.radius, at).not.toBe("0px")
            expect([current!.underline, current!.border], at).toEqual(["none", "none"])
          } else expect(current, `${at}: nothing is current on the 404`).toBeNull()

          // The theme control draws the theme a click switches to (a moon on the light page, a sun on the dark
          // page), named for that action; after a click the icon and the name both swap.
          const themeIcon = "(() => { const b = document.querySelector('.sv-tools .sv-tool--theme'); return { sun: getComputedStyle(b.querySelector('svg[data-when=dark]')).display !== 'none', name: b.querySelector('.sv-tip').innerText } })()"
          expect(await tab.ev(themeIcon), at).toEqual({ sun: theme === "dark", name: theme === "dark" ? c.header.themeToLight : c.header.themeToDark })
          await tab.ev("document.querySelector('.sv-tools .sv-tool--theme').click()")
          expect(await waitFor(tab, `document.documentElement.getAttribute('data-theme') === '${theme === "dark" ? "light" : "dark"}'`), `${at}: the theme did not switch`).toBe(true)
          expect(await tab.ev(themeIcon), `${at}: after a click`).toEqual({ sun: theme !== "dark", name: theme === "dark" ? c.header.themeToDark : c.header.themeToLight })
          // Back to the theme of this run, so the checks below and the next page see it.
          await tab.ev("document.querySelector('.sv-tools .sv-tool--theme').click()")
          expect(await waitFor(tab, `document.documentElement.getAttribute('data-theme') === '${theme}'`), at).toBe(true)
          // The switch keeps the choice in the browser; forget it, so the next page follows the emulated theme again.
          await tab.ev("(() => { try { localStorage.clear() } catch {} return 1 })()")

          // The phone menu is not shown at this width.
          expect(await tab.ev<string>("getComputedStyle(document.querySelector('.sv-menu__button')).display"), at).toBe("none")
        } finally {
          await tab.close()
        }
      }
    })
})

// The fold of the header is Serv's own (header standard, 2026-12-26): the smallest width at which the open bar, in
// the longer language (Indonesian), fits on one row with the standard's gaps and its links at their full padding;
// the phone bar starts 1 px below. 860 px is the floor. The value lives in landing.css, the media query that shows
// the menu button; these tests read it there, so the CSS and the tests cannot drift apart.
const FOLD = (() => {
  const css = readFileSync("components/features/landing/landing.css", "utf8")
  const m = /@media \(max-width: (\d+)\.98px\) \{[^@]*?\.sv-menu__button \{ display: inline-flex/.exec(css)
  if (!m) throw new Error("no media query in landing.css shows the menu button")
  return Number(m[1]) + 1
})()
const FLOOR = 860

/** The open bar at a width: what shows, where its parts end, and the gaps and padding of the standard. */
type Bar = {
  nav: string
  tools: string
  button: string
  /** The width the open bar needs: the wrap's padding, the logo, the nav, the tools and the two gaps of the row. */
  needs: number
  inner: number
  right: number
  top: number[]
  navGaps: number[]
  toolGaps: number[]
  navToTools: number
  linkPadding: string[]
}
const BAR = `(() => {
  const row = document.querySelector('.sv-header__row');
  const shown = (sel) => getComputedStyle(row.querySelector(sel)).display;
  const r = (el) => el.getBoundingClientRect();
  const brand = row.querySelector('.sv-brand'), nav = row.querySelector('.sv-nav'), tools = row.querySelector('.sv-tools');
  const style = getComputedStyle(row);
  const gap = parseFloat(style.columnGap);
  const widthOf = (el) => [...el.children].reduce((sum, child) => sum + r(child).width, 0) + parseFloat(getComputedStyle(el).columnGap) * Math.max(0, el.children.length - 1);
  const needs = parseFloat(style.paddingLeft) + r(brand).width + gap + widthOf(nav) + gap + widthOf(tools) + parseFloat(style.paddingRight);
  const gaps = (el) => [...el.children].slice(1).map((child, i) => r(child).left - r(el.children[i]).right);
  const parts = [brand, ...nav.children, ...tools.children];
  return {
    nav: shown('.sv-nav'), tools: shown('.sv-tools'), button: shown('.sv-menu__button'),
    needs, inner: document.documentElement.clientWidth,
    right: Math.max(...parts.map((el) => r(el).right)),
    top: parts.map((el) => Math.round(r(el).top + r(el).height / 2)),
    navGaps: gaps(nav), toolGaps: gaps(tools),
    navToTools: r(tools.firstElementChild).left - r(nav.lastElementChild).right,
    linkPadding: [...nav.children].map((a) => getComputedStyle(a).padding),
  };
})()`

describe("the fold of the header", () => {
  it(`is where the open bar in Indonesian fits on one row, and not below ${FLOOR} px (now ${FOLD} px)`, async () => {
    // Measured on the open bar of a wide window, where it is at its natural width.
    const tab = await chrome.open(SITE + PATHS.id, { width: 1440, theme: "light" })
    try {
      const m = await tab.ev<Bar>(BAR)
      const fits = Math.max(FLOOR, Math.ceil(m.needs))
      expect(FOLD, `the open bar needs ${m.needs.toFixed(1)} px: the fold is ${fits} px`).toBe(fits)
    } finally {
      await tab.close()
    }
  })

  for (const lang of LANGS) {
    it(`shows only the menu button 1 px below the fold (${FOLD - 1} px), ${lang}`, async () => {
      const tab = await chrome.open(SITE + PATHS[lang], { width: FOLD - 1, theme: "light" })
      try {
        const m = await tab.ev<Bar>(BAR)
        // The button is a flex item of the row, so its inline-flex computes as flex.
        expect([m.nav, m.tools]).toEqual(["none", "none"])
        expect(m.button).not.toBe("none")
      } finally {
        await tab.close()
      }
    })

    it(`holds the open bar on one row at the fold (${FOLD} px), with the standard's gaps, ${lang}`, async () => {
      const tab = await chrome.open(SITE + PATHS[lang], { width: FOLD, theme: "light" })
      try {
        const m = await tab.ev<Bar>(BAR)
        expect(m.button).toBe("none")
        expect(m.nav).not.toBe("none")
        expect(m.tools).not.toBe("none")
        // One row: every part on the same middle line, and the last one inside the window.
        for (const top of m.top) expect(Math.abs(top - m.top[0]), `${m.top}`).toBeLessThanOrEqual(1)
        expect(m.right).toBeLessThanOrEqual(m.inner)
        // The standard's gaps and padding are kept: nothing was squeezed to make it fit.
        for (const gap of m.navGaps) expect(Math.abs(gap - 4), `nav gaps ${m.navGaps}`).toBeLessThanOrEqual(1)
        for (const gap of m.toolGaps) expect(Math.abs(gap - 8), `tool gaps ${m.toolGaps}`).toBeLessThanOrEqual(1)
        expect(m.navToTools).toBeGreaterThanOrEqual(24 - 1)
        expect(new Set(m.linkPadding)).toEqual(new Set(["10px 14px"]))
      } finally {
        await tab.close()
      }
    })
  }
})

/** The keys a person presses, as a keyboard sends them: Enter carries its text (a carriage return); Tab and Escape carry none. */
const KEYS = {
  Tab: { key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 },
  Enter: { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: "\r" },
  Escape: { key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 },
} as const
async function press(tab: Tab, name: keyof typeof KEYS) {
  const key = KEYS[name]
  await tab.send("Input.dispatchKeyEvent", { type: "text" in key ? "keyDown" : "rawKeyDown", ...key })
  await tab.send("Input.dispatchKeyEvent", { type: "keyUp", key: key.key, code: key.code, windowsVirtualKeyCode: key.windowsVirtualKeyCode })
  await new Promise((r) => setTimeout(r, 120))
}
/** Where the focus is, and the state of the menu. */
type MenuState = { focus: string; ring: boolean; expanded: string | null; hidden: boolean; label: string | null; hash: string }
const MENU_STATE = `(() => {
  const el = document.activeElement, button = document.querySelector('.sv-menu__button');
  const focus = el === document.body ? 'body' : el.closest('.sv-menu__panel') ? 'panel: ' + el.textContent.trim() : el.className;
  return { focus, ring: el.matches(':focus-visible'), expanded: button.getAttribute('aria-expanded'), hidden: document.querySelector('.sv-menu__panel').hidden, label: button.getAttribute('aria-label'), hash: location.hash };
})()`

describe("the phone menu by keyboard", () => {
  for (const lang of LANGS)
    it(`opens, moves, closes and follows a link with Tab, Enter and Escape, as a person does, ${lang}`, async () => {
      const c = COPY[lang]
      const tab = await chrome.open(SITE + PATHS[lang], { width: 390, theme: "light" })
      const state = () => tab.ev<MenuState>(MENU_STATE)
      try {
        // The button works once the page is hydrated.
        expect(await waitFor(tab, "document.querySelector('.sv-menu__button').hasAttribute('aria-expanded')"), "not hydrated").toBe(true)
        // Tab from the top: the skip link, the logo, then the menu button; the menu stays closed.
        await press(tab, "Tab")
        expect((await state()).focus).toContain("sv-skip")
        await press(tab, "Tab")
        expect((await state()).focus).toContain("sv-brand")
        await press(tab, "Tab")
        expect(await state()).toMatchObject({ focus: "sv-tool sv-tool--icon sv-menu__button", expanded: "false", hidden: true, label: c.header.openMenu })
        // Enter opens it: the button now says it closes the menu, and the focus is on the first link, with its ring.
        await press(tab, "Enter")
        expect(await state()).toMatchObject({ focus: `panel: ${c.header.nav.product}`, ring: true, expanded: "true", hidden: false, label: c.header.closeMenu })
        // Tab goes to the next link.
        await press(tab, "Tab")
        expect(await state()).toMatchObject({ focus: `panel: ${c.header.nav.pricing}`, expanded: "true", hidden: false })
        // Escape closes it and gives the focus back to the button.
        await press(tab, "Escape")
        expect(await state()).toMatchObject({ focus: "sv-tool sv-tool--icon sv-menu__button", expanded: "false", hidden: true, label: c.header.openMenu })
        // Enter opens it again; Tab to Pricing and Enter: the link is followed and the menu closes.
        await press(tab, "Enter")
        expect(await state()).toMatchObject({ focus: `panel: ${c.header.nav.product}`, expanded: "true", hidden: false })
        await press(tab, "Tab")
        await press(tab, "Enter")
        expect(await state()).toMatchObject({ expanded: "false", hidden: true, hash: "#pricing" })
      } finally {
        await tab.close()
      }
    })
})

describe("the header at 390 px", () => {
  for (const theme of THEMES)
    it(`is the logo and the menu button, and the menu holds the rest in the standard's order, ${theme}`, async () => {
      for (const { path, lang, base } of PAGES) {
        const c = COPY[lang]
        const tab = await chrome.open(SITE + path, { width: 390, theme })
        const at = `${path} ${theme}`
        try {
          expect(await tab.ev<string | null>("document.documentElement.getAttribute('data-theme')"), at).toBe(theme)
          // The bar: the logo with its word, and the menu button, 44 x 44. Nothing else of the header shows.
          const bar = await tab.ev<{ shown: string[]; button: Box; brand: string }>(`(() => { ${BOX}
            const row = document.querySelector('.sv-header__row');
            const shown = [...row.children].filter((el) => getComputedStyle(el).display !== 'none' && !el.hidden).map((el) => el.className);
            return { shown, button: box(document.querySelector('.sv-menu__button')), brand: document.querySelector('.sv-header .sv-brand__word').textContent };
          })()`)
          expect(bar.shown, at).toEqual(["sv-brand", "sv-tool sv-tool--icon sv-menu__button"])
          expect(bar.brand, at).toBe("Serv")
          expect(near(bar.button.width, 44) && near(bar.button.height, 44), at).toBe(true)
          expect(await tab.ev<string>("document.querySelector('.sv-menu__button').getAttribute('aria-label')"), at).toBe(c.header.openMenu)

          // Open it with the pointer (the button works once the page is hydrated).
          expect(await waitFor(tab, "document.querySelector('.sv-menu__button').hasAttribute('aria-expanded')"), `${at}: not hydrated`).toBe(true)
          const { x: bx, y: by } = await tab.ev<{ x: number; y: number }>("(() => { const r = document.querySelector('.sv-menu__button').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })()")
          await tab.send("Input.dispatchMouseEvent", { type: "mousePressed", x: bx, y: by, button: "left", clickCount: 1 })
          await tab.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: bx, y: by, button: "left", clickCount: 1 })
          const opened = await waitFor(tab, "document.querySelector('.sv-menu__button').getAttribute('aria-expanded') === 'true'")
          expect(opened, `${at}: the menu did not open`).toBe(true)
          // The menu button now draws an X; the focus is on the first link, with no ring after a pointer open; the bar
          // stays at the top above the panel; the panel is as tall as its content.
          const open = await tab.ev<{ x: boolean; first: boolean; ring: boolean; barTop: number; barBottom: number; panelTop: number; gap: number }>(`(() => {
            const b = document.querySelector('.sv-menu__button'), panel = document.querySelector('.sv-menu__panel'), header = document.querySelector('.sv-header');
            const last = panel.lastElementChild.getBoundingClientRect(), p = panel.getBoundingClientRect();
            return { x: b.querySelector('path').getAttribute('d').startsWith('M6 6'), first: document.activeElement === panel.querySelector('a'), ring: document.activeElement.matches(':focus-visible'),
              barTop: header.getBoundingClientRect().top, barBottom: header.getBoundingClientRect().bottom, panelTop: p.top, gap: p.bottom - parseFloat(getComputedStyle(panel).paddingBottom) - last.bottom };
          })()`)
          expect(open.x, `${at}: no X on the open menu`).toBe(true)
          expect([open.first, open.ring], `${at}: focus on the first link, no ring`).toEqual([true, false])
          expect(open.barTop, at).toBe(0)
          expect(open.panelTop, at).toBeGreaterThanOrEqual(open.barBottom - 1)
          expect(Math.abs(open.gap), `${at}: ${open.gap} px under the last row`).toBeLessThanOrEqual(1)
          expect(await tab.ev<string>("document.querySelector('.sv-menu__button').getAttribute('aria-label')"), at).toBe(c.header.closeMenu)

          const menu = await tab.ev<{ items: { kind: string; text: string; href: string | null; box: Box }[]; panel: Box }>(`(() => { ${BOX}
            const panel = document.querySelector('.sv-menu__panel');
            const items = [...panel.querySelectorAll('a, button')].map((el) => ({ kind: el.closest('.sv-menu__nav') ? 'link' : el.className.split(' ').pop(), text: el.textContent.trim(), href: el.getAttribute('href'), box: box(el) }));
            const style = getComputedStyle(panel);
            const inner = box(panel); inner.left += parseFloat(style.paddingLeft); inner.right -= parseFloat(style.paddingRight); inner.width = inner.right - inner.left;
            return { items, panel: inner };
          })()`)
          expect(menu.items.map((item) => item.kind), at).toEqual(["link", "link", "link", "sv-tool--download", "sv-tool--lang", "sv-tool--theme", "sv-tool--github"])
          expect(menu.items.slice(0, 4).map((item) => item.href), at).toEqual([`${base}#top`, `${base}#pricing`, DOCS_URL, `${base}#get`])
          // The rows of the standard: at least 52 px, 17 px text, no icon, no ground, a divider under each row; the page
          // shown (Product, on a landing page) carries aria-current and semibold text, and nothing is current on the 404.
          const rows = await tab.ev<{ height: number; size: string; weight: string; ground: string; icons: number; top: string; bottom: string; current: string | null }[]>(`[...document.querySelectorAll('.sv-menu__nav a')].map((a) => { const s = getComputedStyle(a); return { height: a.getBoundingClientRect().height, size: s.fontSize, weight: s.fontWeight, ground: s.backgroundColor, icons: a.querySelectorAll('svg, [data-slot="icon"]').length, top: s.borderTopWidth, bottom: s.borderBottomWidth, current: a.getAttribute('aria-current') } })`)
          for (const [index, row] of rows.entries()) {
            expect(row.height, `${at}: row ${index + 1} is ${row.height} high`).toBeGreaterThanOrEqual(52)
            const weight = row.current === "page" ? "600" : "400"
            expect([row.size, row.weight, row.ground, row.icons, row.top, row.bottom], `${at}: row ${index + 1}`).toEqual(["17px", weight, "rgba(0, 0, 0, 0)", 0, "0px", "1px"])
          }
          expect(rows.map((row) => row.current), at).toEqual(base === "" ? ["page", null, null] : [null, null, null])
          expect(menu.items.slice(0, 4).map((item) => item.text), at).toEqual([c.header.nav.product, c.header.nav.pricing, `${c.header.nav.docs}${c.header.docsTip}`, c.header.download])
          // In the menu the words after Docs are seen at rest, beside it on its row: nothing hovers on a phone.
          const docsTip = await tab.ev<{ opacity: string; position: string; visible: boolean }>(`(() => { const t = document.querySelector('.sv-menu__nav a[href="${DOCS_URL}"] .sv-tip'); const s = getComputedStyle(t); const r = t.getBoundingClientRect(); return { opacity: s.opacity, position: s.position, visible: r.width > 0 && r.height > 0 } })()`)
          expect(docsTip, `${at}: the words after Docs in the menu`).toEqual({ opacity: "1", position: "static", visible: true })
          for (const item of menu.items) expect(item.box.height, `${at}: ${item.kind} ${item.text}`).toBeGreaterThanOrEqual(43)
          for (const item of menu.items.slice(4)) expect(item.box.width, `${at}: ${item.kind}`).toBeGreaterThanOrEqual(43)
          // The links are rows one under the other, and Download takes the whole width of the menu.
          for (let i = 1; i < 3; i++) expect(menu.items[i].box.top, at).toBeGreaterThanOrEqual(menu.items[i - 1].box.bottom - 1)
          const download = menu.items[3].box
          expect(near(download.left, menu.panel.left) && near(download.right, menu.panel.right), `${at}: Download ${download.left}-${download.right}, menu ${menu.panel.left}-${menu.panel.right}`).toBe(true)
          // The three tools stand in one row under Download.
          const row = menu.items.slice(4).map((item) => item.box)
          for (const box of row) expect(near(box.top, row[0].top) && box.top >= download.bottom, at).toBe(true)

          // Escape closes it and puts the focus back on the button.
          await tab.ev("document.querySelector('.sv-menu__panel a').focus()")
          await tab.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 })
          await tab.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 })
          const closed = await waitFor(tab, "document.querySelector('.sv-menu__panel').hidden && document.activeElement === document.querySelector('.sv-menu__button')")
          expect(closed, `${at}: Escape did not close the menu`).toBe(true)
        } finally {
          await tab.close()
        }
      }
    })
})

describe("the ground of the sticky header", () => {
  for (const theme of THEMES)
    it(`is the page colour, even across the whole bar, over a block of the far colour, ${theme}`, async () => {
      for (const { path, lang } of PAGES.filter((page) => page.base === "")) {
        // A short window, so the band near the end of the page can still scroll under the bar.
        const tab = await chrome.open(SITE + path, { width: 1440, height: 400, theme })
        const at = `${lang} ${theme}`
        try {
          // A block of the far colour (black in light, white in dark) is put under the bar, over the band near
          // the end of the page: a bar that lets anything through shows it at once.
          const far = theme === "light" ? [0, 0, 0] : [255, 255, 255]
          const under = await tab.ev<{ top: number; bottom: number }>(`(() => {
            const band = document.querySelector('.sv-band');
            window.scrollTo(0, band.getBoundingClientRect().top + window.scrollY + 20);
            const block = document.createElement('div');
            block.style.position = 'absolute';
            block.style.left = '0';
            block.style.width = '100%';
            block.style.top = (window.scrollY - 10) + 'px';
            block.style.height = '200px';
            block.style.zIndex = '1';
            block.style.background = '${theme === "light" ? "#000" : "#fff"}';
            document.body.appendChild(block);
            const r = block.getBoundingClientRect();
            return { top: r.top, bottom: r.bottom };
          })()`)
          expect(under.top, at).toBeLessThan(0)
          expect(under.bottom, at).toBeGreaterThan(76)
          expect(await tab.ev<number>("document.querySelector('.sv-header').getBoundingClientRect().top"), `${at}: the bar stays at the top`).toBe(0)
          const page = await tab.ev<number[]>("getComputedStyle(document.body).backgroundColor.match(/\\d+/g).slice(0, 3).map(Number)")
          // Under the bar the block shows, so the bar is the only thing between the block and the eye.
          const below = await pixel(tab, 720, 120)
          expect(below, `${at}: the block under the bar`).toEqual(far)
          // Five points across the bar, 4 px under its top edge: above the logo, the links and the tools.
          const xs = [2, 360, 720, 1080, 1437]
          const colours = []
          for (const x of xs) colours.push(await pixel(tab, x, 4))
          for (const [index, colour] of colours.entries()) {
            for (let channel = 0; channel < 3; channel++) {
              expect(Math.abs(colour[channel] - colours[0][channel]), `${at}: x ${xs[index]} is ${colour}, x 2 is ${colours[0]}`).toBeLessThanOrEqual(2)
              expect(Math.abs(colour[channel] - page[channel]), `${at}: x ${xs[index]} is ${colour}, the page is ${page}`).toBeLessThanOrEqual(2)
            }
          }
        } finally {
          await tab.close()
        }
      }
    })
})

// The theme switch is right before any of the page's scripts run: with scripts off (no React, no script in <head>),
// a page on a dark device shows the sun and is named for switching to light, and on a light device the moon and
// switching to dark. Its name is read from the accessibility tree, as a screen reader gets it.
describe("the theme switch before the page's scripts run", () => {
  for (const theme of THEMES)
    for (const lang of LANGS)
      it(`shows the icon and the name of the other theme, ${lang}, ${theme}`, async () => {
        const c = COPY[lang]
        const { targetId } = await chrome.send<{ targetId: string }>("Target.createTarget", { url: "about:blank" })
        const { sessionId } = await chrome.send<{ sessionId: string }>("Target.attachToTarget", { targetId, flatten: true })
        const send = <T,>(method: string, params: Record<string, unknown> = {}) => chrome.send<T>(method, params, sessionId)
        try {
          await send("Page.enable")
          await send("Emulation.setScriptExecutionDisabled", { value: true })
          await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
          await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme }] })
          await send("Page.navigate", { url: SITE + PATHS[lang] })
          await new Promise((r) => setTimeout(r, 1500))
          const { result } = await send<{ result: { value: { theme: string | null; sun: boolean } } }>("Runtime.evaluate", {
            expression: "({ theme: document.documentElement.getAttribute('data-theme'), sun: getComputedStyle(document.querySelector('.sv-tools .sv-tool--theme svg[data-when=dark]')).display !== 'none' })",
            returnByValue: true,
          })
          // Scripts are off: no script set a theme, so the device's decides.
          expect(result.value, `${lang} ${theme}`).toEqual({ theme: null, sun: theme === "dark" })
          await send("Accessibility.enable")
          const { nodes } = await send<{ nodes: { ignored?: boolean; role?: { value?: string }; name?: { value?: string } }[] }>("Accessibility.getFullAXTree")
          const buttons = nodes.filter((node) => !node.ignored && node.role?.value === "button").map((node) => String(node.name?.value ?? ""))
          const want = theme === "dark" ? c.header.themeToLight : c.header.themeToDark
          const wrong = theme === "dark" ? c.header.themeToDark : c.header.themeToLight
          expect(buttons, `${lang} ${theme}`).toContain(want)
          expect(buttons, `${lang} ${theme}`).not.toContain(wrong)
        } finally {
          await chrome.send("Target.closeTarget", { targetId })
        }
      })
})

