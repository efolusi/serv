import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { LANGS, PATHS } from "../../lib/landing/copy"
import { Chrome } from "./chrome"

// The links of the two isometric pictures (components/features/landing/art/), measured in a real browser at
// every width where they are drawn, in both themes and both languages. A link joins two parts: it starts at
// the centre of one part's footprint and ends at the centre of the other's, within 1 px; it is drawn before
// every part, so each part hides its own end; along its whole length it is either seen or hidden by one of
// the two parts it joins, never by a third, and never cut short of a part (no stub, no gap); and a stretch of
// at least four dashes is seen between the two parts.

const SITE = process.env.SITE_URL
if (!SITE) throw new Error("SITE_URL is not set: start the built site (next start) and point SITE_URL at it")

const WIDTHS = [320, 390, 761, 1080, 1440]
const THEMES = ["light", "dark"] as const
/** Four dashes and their gaps (landing.css, .sv-art__link: 5 6). */
const FOUR_DASHES = 4 * 11

type Link = {
  id: string
  from: string
  to: string
  start: [number, number]
  end: [number, number]
  fromCentre: [number, number] | null
  toCentre: [number, number] | null
  drawnBeforeParts: boolean
  /** What is on top along the link, sample by sample: "link", or the part (data-part) that covers it, or "other". */
  seen: string[]
  /** The length of the link on the screen, px. */
  length: number
  /** Screen px per unit of the drawing: the dashes are drawn in units of the drawing. */
  scale: number
}

// Each picture is scrolled to the middle of the screen and read at once, without waiting for an animation frame. Every
// read below (getScreenCTM, getBoundingClientRect, elementFromPoint) brings style and layout up to date by itself, the
// scroll is instant (reduced motion turns off smooth scrolling, globals.css) and Reveal shows every part at once under
// reduced motion, so a frame adds nothing to the reading. Waiting on one did harm: headless Chrome draws a frame only
// when its compositor asks for one, and on a busy CI runner it stopped asking for a tab after a scroll (seen at 761 px,
// light and dark, on the band's picture, the 7th of 8), which failed the test with nothing wrong on the page. What the
// frame stood for is checked instead: the picture is on the screen, where elementFromPoint can see it.
const MEASURE = `(async () => {
  const out = [];
  const pictures = [...document.querySelectorAll('svg.sv-art')];
  for (const [at, svg] of pictures.entries()) {
    svg.scrollIntoView({ block: 'center' });
    const box = svg.getBoundingClientRect();
    const where = svg.closest('section, footer')?.className || 'no section';
    if (box.width === 0 || box.top < -1 || box.bottom > innerHeight + 1)
      throw new Error('picture ' + (at + 1) + ' of ' + pictures.length + ' (' + where + ') is not wholly on the screen after the scroll: ' + box.top.toFixed(1) + ' to ' + box.bottom.toFixed(1) + ' of ' + innerHeight);
    const m = svg.getScreenCTM();
    const toScreen = (x, y) => { const p = new DOMPoint(x, y).matrixTransform(m); return [p.x, p.y] };
    const centreOf = (id) => {
      const foot = svg.querySelector('[data-foot="' + id + '"]');
      if (!foot) return null;
      const pts = [...foot.points].map((p) => toScreen(p.x, p.y));
      return [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
    };
    const firstPart = [...svg.children].findIndex((el) => el.hasAttribute('data-part'));
    for (const link of svg.querySelectorAll('.sv-art__link')) {
      const total = link.getTotalLength();
      const a = link.getPointAtLength(0), b = link.getPointAtLength(total);
      const start = toScreen(a.x, a.y), end = toScreen(b.x, b.y);
      const length = Math.hypot(end[0] - start[0], end[1] - start[1]);
      const seen = [];
      // A dash gap would let the ground show through; the line is drawn solid while it is read.
      link.style.setProperty('stroke-dasharray', 'none');
      const steps = Math.max(20, Math.round(length));
      for (let i = 0; i <= steps; i++) {
        const p = link.getPointAtLength((total * i) / steps);
        const [x, y] = toScreen(p.x, p.y);
        const hit = document.elementFromPoint(x, y);
        if (hit === link) seen.push('link');
        else seen.push(hit?.closest('[data-part]')?.getAttribute('data-part') ?? 'other');
      }
      link.style.removeProperty('stroke-dasharray');
      out.push({
        id: link.getAttribute('data-link'),
        from: link.getAttribute('data-from'),
        to: link.getAttribute('data-to'),
        start, end, length, seen, scale: Math.hypot(m.a, m.b),
        fromCentre: centreOf(link.getAttribute('data-from')),
        toCentre: centreOf(link.getAttribute('data-to')),
        drawnBeforeParts: [...svg.children].indexOf(link) < firstPart,
      });
    }
  }
  return out;
})()`

const near = (a: [number, number], b: [number, number] | null) => b !== null && Math.abs(a[0] - b[0]) <= 1 && Math.abs(a[1] - b[1]) <= 1

let chrome: Chrome
beforeAll(async () => {
  chrome = await Chrome.start()
})
afterAll(async () => {
  await chrome?.stop()
})

describe("the links of the pictures", () => {
  for (const width of WIDTHS)
    for (const theme of THEMES)
      it(`join the centres of their parts, under them, at ${width} px, ${theme}`, async () => {
        for (const lang of LANGS) {
          const tab = await chrome.open(SITE + PATHS[lang], { width, theme })
          try {
            const links = await tab.ev<Link[]>(MEASURE)
            // How it works 2 (the chain to each node), Private 2 (to each reader), What runs today 6 (the log to each
            // kind of app, the services to the S3 bucket, the computer to the node of many apps), Limits 1 (the local
            // chain to its node), Pricing 2 (the licence to home and work), Build from source 1 (the source to the computer),
            // the band 2 (the log to each node); the footer's mark has none.
            expect(links, `${PATHS[lang]} ${width} ${theme}`).toHaveLength(16)
            // The two parts that hang off a kind of app in What runs today, each joined to the part it belongs to.
            const pairs = links.map((link) => `${link.from}>${link.to}`)
            expect(pairs, `${PATHS[lang]} ${width} ${theme}`).toEqual(expect.arrayContaining(["services>s3", "linux>host"]))
            for (const link of links) {
              const at = `${PATHS[lang]} ${width} ${theme} ${link.id}`
              expect(near(link.start, link.fromCentre), `${at}: starts at ${link.start}, centre of ${link.from} at ${link.fromCentre}`).toBe(true)
              expect(near(link.end, link.toCentre), `${at}: ends at ${link.end}, centre of ${link.to} at ${link.toCentre}`).toBe(true)
              expect(link.drawnBeforeParts, `${at}: drawn after a part`).toBe(true)
              // Nothing but the two parts it joins ever covers it, and its ends are under them.
              const strangers = link.seen.filter((what) => what !== "link" && what !== link.from && what !== link.to)
              expect(strangers, `${at}: covered by ${[...new Set(strangers)].join(", ")}`).toEqual([])
              expect(link.seen[0], `${at}: its start shows`).toBe(link.from)
              expect(link.seen.at(-1), `${at}: its end shows`).toBe(link.to)
              // Seen in one run: hidden by the first part, then seen, then hidden by the second, so no stub shows
              // past a part and no part leaves a gap.
              const runs = link.seen.filter((what, i) => i === 0 || what !== link.seen[i - 1])
              expect(runs, `${at}: ${runs.join(" > ")}`).toEqual([link.from, "link", link.to])
              // Measured in units of the drawing, where the dashes are drawn, so it holds at every width.
              const visible = ((link.seen.filter((what) => what === "link").length / link.seen.length) * link.length) / link.scale
              expect(visible, `${at}: ${visible.toFixed(1)} units of the drawing seen between the parts`).toBeGreaterThanOrEqual(FOUR_DASHES)
            }
          } finally {
            await tab.close()
          }
        }
      })
})

// The footer's small mark: its three entries stand apart on the log, their boxes on the screen apart from each other,
// so no entry is drawn over the next, at every width and in both themes.
describe("the footer's mark", () => {
  for (const width of WIDTHS)
    for (const theme of THEMES)
      it(`keeps its three entries apart at ${width} px, ${theme}`, async () => {
        const tab = await chrome.open(SITE + PATHS.en, { width, theme })
        try {
          const boxes = await tab.ev<{ left: number; right: number; top: number; bottom: number }[]>(
            "[...document.querySelectorAll('.sv-footer__art [data-entry]')].map((g) => { const r = g.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom } })",
          )
          expect(boxes, `${width} ${theme}`).toHaveLength(3)
          for (let i = 1; i < boxes.length; i++) {
            const [a, b] = [boxes[i - 1], boxes[i]]
            const apart = b.left > a.right || b.right < a.left || b.top > a.bottom || b.bottom < a.top
            expect(apart, `${width} ${theme}: entry ${i} ends at ${a.right.toFixed(1)}, entry ${i + 1} starts at ${b.left.toFixed(1)}`).toBe(true)
          }
        } finally {
          await tab.close()
        }
      })
})

