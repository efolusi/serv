import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { LANGS, PATHS } from "../../lib/landing/copy"
import { Chrome } from "./chrome"

// The page never scrolls sideways on a phone: over the whole page, the document is exactly as wide as the
// window, with the menu closed and open, in both languages.

const SITE = process.env.SITE_URL
if (!SITE) throw new Error("SITE_URL is not set: start the built site (next start) and point SITE_URL at it")

const WIDE = "(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }))()"

let chrome: Chrome
beforeAll(async () => {
  chrome = await Chrome.start()
})
afterAll(async () => {
  await chrome?.stop()
})

describe("the page on a phone", () => {
  for (const width of [320, 390, 430])
    it(`never scrolls sideways, menu closed and open, at ${width} px`, async () => {
      for (const lang of LANGS) {
        const tab = await chrome.open(SITE + PATHS[lang], { width, theme: "light" })
        const at = `${PATHS[lang]} ${width}`
        try {
          // The whole page: the window is as tall as the page, so every part is laid out and seen.
          const height = await tab.ev<number>("document.documentElement.scrollHeight")
          await tab.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: true })
          const closed = await tab.ev<{ scroll: number; client: number }>(WIDE)
          expect(closed.scroll, `${at}, menu closed`).toBe(closed.client)
          // The button works once the page is hydrated.
          let ready = false
          for (let i = 0; i < 50 && !ready; i++) {
            ready = await tab.ev<boolean>("document.querySelector('.sv-menu__button').hasAttribute('aria-expanded')")
            if (!ready) await new Promise((r) => setTimeout(r, 100))
          }
          expect(ready, `${at}: not hydrated`).toBe(true)
          await tab.ev("document.querySelector('.sv-menu__button').click()")
          await new Promise((r) => setTimeout(r, 300))
          expect(await tab.ev<boolean>("!document.querySelector('.sv-menu__panel').hidden"), `${at}: the menu did not open`).toBe(true)
          const open = await tab.ev<{ scroll: number; client: number }>(WIDE)
          expect(open.scroll, `${at}, menu open`).toBe(open.client)
        } finally {
          await tab.close()
        }
      }
    })
})
