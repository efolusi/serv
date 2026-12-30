import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { LANGS, PATHS } from "../../lib/landing/copy"
import { Chrome, type Tab } from "./chrome"

// Pictures of the parts a reviewer looks at, made in CI so a change can be seen without a browser on a laptop: the
// header, the hero, the cards, How it works, What runs today, the limits, Pricing, Build from source and the footer,
// and the open phone menu at 390 px; English and Indonesian, light and dark, at 1440 and 390 px, at rest (reduced
// motion), at device scale factor 2. They are written to PICTURES_DIR, which CI keeps as an artifact of the run.
// Without PICTURES_DIR this file does nothing, so `pnpm test:browser` stays a run of checks only.

const SITE = process.env.SITE_URL
const OUT = process.env.PICTURES_DIR

const PARTS = [
  ["header", ".ef-site-header"],
  ["hero", ".sv-hero-band"],
  ["cards", ".sv-cards"],
  ["how", "#how"],
  ["runs", "#runs"],
  ["limits", "#limits"],
  ["pricing", "#pricing"],
  ["get", "#get"],
  ["footer", ".sv-footer"],
] as const

/** The box of the elements on the page, in CSS px from the top of the document. */
async function box(tab: Tab, selectors: string[]) {
  return tab.ev<{ x: number; y: number; width: number; height: number }>(`(() => {
    const rects = ${JSON.stringify(selectors)}.map((s) => document.querySelector(s).getBoundingClientRect());
    const top = Math.min(...rects.map((r) => r.top)), bottom = Math.max(...rects.map((r) => r.bottom));
    return { x: 0, y: top + scrollY, width: document.documentElement.clientWidth, height: bottom - top };
  })()`)
}

async function shoot(tab: Tab, name: string, selectors: string[]) {
  const clip = await box(tab, selectors)
  expect(clip.height, name).toBeGreaterThan(0)
  const { data } = await tab.send<{ data: string }>("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { ...clip, scale: 1 } })
  writeFileSync(join(OUT!, `${name}.png`), Buffer.from(data, "base64"))
}

describe.runIf(SITE && OUT)("the pictures of the page", () => {
  let chrome: Chrome
  beforeAll(async () => {
    mkdirSync(OUT!, { recursive: true })
    chrome = await Chrome.start()
  })
  afterAll(async () => {
    await chrome?.stop()
  })

  for (const lang of LANGS)
    for (const width of [1440, 390])
      for (const theme of ["light", "dark"] as const)
        it(`are taken at ${width} px, ${theme}, ${lang}`, async () => {
          const tab = await chrome.open(SITE + PATHS[lang], { width, theme, scale: 2 })
          try {
            for (const [name, selector] of PARTS) await shoot(tab, `${name}-${lang}-${width}-${theme}`, [selector])
            if (width < 860) {
              await tab.ev("window.scrollTo(0, 0); document.querySelector('.ef-site-header__menu').click()")
              await tab.ev("new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))")
              expect(await tab.ev<boolean>("document.querySelector('.ef-site-header__panel').hasAttribute('data-open')"), "the menu opens").toBe(true)
              await shoot(tab, `menu-${lang}-${width}-${theme}`, [".ef-site-header", ".ef-site-header__panel"])
            }
          } finally {
            await tab.close()
          }
        })
})
