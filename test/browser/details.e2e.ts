import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { COPY, HERO_UP, LANGS, PATHS } from "../../lib/landing/copy"
import { Chrome } from "./chrome"

// Measured details of the design system, on the real page in both themes:
//   - a button or a chip that follows running text stands at least --space-4 (16 px) below the text's last
//     line; a chip above a heading stands --space-3 (12 px) above it. Both are minimums: a wider gap set on
//     purpose (the hero's buttons) stays, but gaps of one kind on one page are equal to each other within 1 px;
//   - a group whose last row holds one item draws that item as wide as the others, never across the row.

const SITE = process.env.SITE_URL
if (!SITE) throw new Error("SITE_URL is not set: start the built site (next start) and point SITE_URL at it")

const WIDTHS = [320, 390, 768, 1024, 1440]
const THEMES = ["light", "dark"] as const
const SPACE_3 = 12
const SPACE_4 = 16

type Pair = { what: string; gap: number }

/** Gaps of one kind on one page are the same gap: the largest and the smallest differ by 1 px at most. */
function expectAlike(pairs: Pair[], at: string) {
  const gaps = pairs.map((pair) => pair.gap)
  expect(Math.max(...gaps) - Math.min(...gaps), `${at}: ${pairs.map((pair) => `${pair.what} ${pair.gap}`).join(" | ")}`).toBeLessThanOrEqual(1)
}

/** The gap from the last line box of each running text to the button or chip under it, and from each chip to its heading. */
const GAPS = `(() => {
  const lastLine = (el) => { const range = document.createRange(); range.selectNodeContents(el); const rects = [...range.getClientRects()].filter((r) => r.height > 0); return Math.max(...rects.map((r) => r.bottom)) };
  // Each paragraph whose next element is a row of buttons: the two notices of the 404.
  const notices = [...document.querySelectorAll('.sv-notice p')]
    .filter((el) => el.nextElementSibling?.classList.contains('sv-hero__ctas'))
    .map((el) => ({ what: el.textContent, gap: Math.min(...[...el.nextElementSibling.children].map((c) => c.getBoundingClientRect().top)) - lastLine(el) }));
  // The hero's lead and its buttons: Meridian's Hero puts the lead before the buttons in the markup. On a phone (640 px
  // and below) the page sets the lead under the title and the thread between the lead and the buttons (CSS order), so
  // the buttons follow the thread there, not the lead: only a lead with the buttons right under it counts.
  const hero = [...document.querySelectorAll('.ef-hero')].map((el) => ({ sub: el.querySelector('.ef-hero__sub'), actions: el.querySelector('.ef-hero__actions'), visual: el.querySelector('.ef-hero__visual') }))
    .filter(({ sub, actions, visual }) => sub && actions && actions.getBoundingClientRect().top > sub.getBoundingClientRect().bottom
      && !(visual && visual.getBoundingClientRect().top >= sub.getBoundingClientRect().bottom && visual.getBoundingClientRect().bottom <= actions.getBoundingClientRect().top))
    .map(({ sub, actions }) => ({ what: 'hero lead', gap: Math.min(...[...actions.children].map((c) => c.getBoundingClientRect().top)) - lastLine(sub) }));
  const textToControl = [...hero, ...notices];
  // A chip after running text: the release mark under the lede of the build section.
  const textToChip = [...document.querySelectorAll('#get .sv-lede')].filter((el) => el.nextElementSibling?.classList.contains('sv-release'))
    .map((el) => ({ what: 'release mark', gap: el.nextElementSibling.querySelector('.ef-badge').getBoundingClientRect().top - lastLine(el) }));
  const chipToHeading = [...document.querySelectorAll('.sv-soon')].map((chip) => ({ what: chip.nextElementSibling.textContent, gap: chip.nextElementSibling.getBoundingClientRect().top - chip.getBoundingClientRect().bottom }));
  return { theme: document.documentElement.getAttribute('data-theme'), textToControl, textToChip, chipToHeading };
})()`

let chrome: Chrome
beforeAll(async () => {
  chrome = await Chrome.start()
})
afterAll(async () => {
  await chrome?.stop()
})

describe("the gap between running text and the control after it", () => {
  for (const width of WIDTHS)
    for (const theme of THEMES)
      it(`is at least --space-4 under text and --space-3 above a heading, and alike on a page, at ${width} px, ${theme}`, async () => {
        for (const path of [...LANGS.map((lang) => PATHS[lang]), "/no-such-page"]) {
          const tab = await chrome.open(SITE + path, { width, theme })
          try {
            const m = await tab.ev<{ theme: string | null; textToControl: Pair[]; textToChip: Pair[]; chipToHeading: Pair[] }>(GAPS)
            const at = `${path} ${width} ${theme}`
            expect(m.theme, at).toBe(theme)
            // The hero on the landing pages, the notice on the 404: each has one pair of text and buttons.
            // On a phone (640 px and below) the thread stands between the lead and the buttons, so the landing pages have
            // no lead right above buttons there; the 404 always has its notices.
            if (path === "/no-such-page" || width > 640) expect(m.textToControl.length, at).toBeGreaterThan(0)
            for (const pair of m.textToControl) expect(pair.gap, `${at}: ${pair.what}`).toBeGreaterThanOrEqual(SPACE_4 - 1)
            if (m.textToControl.length) expectAlike(m.textToControl, `${at} text to button`)
            if (path !== "/no-such-page") {
              expect(m.textToChip.length, at).toBe(1)
              for (const pair of m.textToChip) expect(pair.gap, `${at}: ${pair.what}`).toBeGreaterThanOrEqual(SPACE_4 - 1)
              expect(m.chipToHeading.length, at).toBe(COPY.en.limits.items.filter((item) => item.soon).length)
              for (const pair of m.chipToHeading) expect(Math.abs(pair.gap - SPACE_3), `${at}: chip above "${pair.what}" is ${pair.gap} px`).toBeLessThanOrEqual(1)
              expectAlike(m.chipToHeading, `${at} chip to heading`)
            }
          } finally {
            await tab.close()
          }
        }
      })
})

describe("the list of limits and parts coming soon, and the list of Pricing", () => {
  for (const width of WIDTHS)
    for (const theme of THEMES)
      it(`draws every item as wide as the others, a last one alone in its row too, at ${width} px, ${theme}`, async () => {
        for (const lang of LANGS) {
          const tab = await chrome.open(SITE + PATHS[lang], { width, theme })
          try {
            const widths = await tab.ev<number[]>("[...document.querySelectorAll('.sv-limit')].map((el) => el.getBoundingClientRect().width)")
            const at = `${PATHS[lang]} ${width} ${theme}`
            // Every item of the copy is drawn, each as wide as the others.
            expect(widths.length, at).toBe(COPY[lang].limits.items.length)
            for (const w of widths) expect(Math.abs(w - widths[0]), `${at}: ${widths.join(", ")}`).toBeLessThanOrEqual(1)
            // Pricing's list is drawn the same way: each of its lines as wide as the others.
            const pricing = await tab.ev<number[]>("[...document.querySelectorAll('.sv-pricing > li')].map((el) => el.getBoundingClientRect().width)")
            expect(pricing.length, at).toBe(COPY[lang].pricing.items.length + 1)
            for (const w of pricing) expect(Math.abs(w - pricing[0]), `${at} pricing: ${pricing.join(", ")}`).toBeLessThanOrEqual(1)
            // Two columns side by side, one when the page stacks.
            const columns = await tab.ev<number>("getComputedStyle(document.querySelector('.sv-limits')).gridTemplateColumns.split(' ').length")
            expect(columns, at).toBe(width > 1020 ? 2 : 1)
          } finally {
            await tab.close()
          }
        }
      })
})

// The page ends with its footer: nothing of the body's ground shows under it. The document is as tall as the
// footer's bottom edge, on every page, at every width, in both themes.
describe("the end of the page", () => {
  for (const width of WIDTHS)
    for (const theme of THEMES)
      it(`is the footer's bottom edge at ${width} px, ${theme}`, async () => {
        for (const path of [...LANGS.map((lang) => PATHS[lang]), "/no-such-page"]) {
          const tab = await chrome.open(SITE + path, { width, theme })
          try {
            const m = await tab.ev<{ document: number; footer: number | null }>(`(() => {
              const footer = document.querySelector('footer');
              return { document: document.documentElement.scrollHeight, footer: footer ? footer.getBoundingClientRect().bottom + window.scrollY : null };
            })()`)
            const at = `${path} ${width} ${theme}`
            if (m.footer === null) continue // the 404 has no footer: its document ends with its notice
            expect(Math.abs(m.document - m.footer), `${at}: the document is ${m.document} high, the footer ends at ${m.footer}`).toBeLessThanOrEqual(1)
          } finally {
            await tab.close()
          }
        }
      })
})

// The heading of the band and of each toned card is drawn in its part's own ink (Meridian's tone), and inline code in
// a card too, in both themes: the page's heading colour once made the cocoa and olive titles dark on dark.
describe("the inks of the band and the cards", () => {
  for (const theme of THEMES)
    it(`give each heading and code its part's ink, ${theme}`, async () => {
      for (const path of LANGS.map((lang) => PATHS[lang])) {
        const tab = await chrome.open(SITE + path, { width: 1440, theme })
        try {
          const pairs = await tab.ev<{ what: string; ink: string; part: string }[]>(`(() => {
            const ink = (el) => getComputedStyle(el).color;
            const band = document.querySelector('.sv-hero-band');
            const out = [{ what: 'hero title', ink: ink(band.querySelector('.ef-hero__title')), part: ink(band) }];
            for (const card of document.querySelectorAll('.sv-cards .ef-feature-card')) {
              out.push({ what: card.dataset.tone + ' title', ink: ink(card.querySelector('.ef-feature-card__title')), part: ink(card) });
              for (const code of card.querySelectorAll('code')) out.push({ what: card.dataset.tone + ' code', ink: ink(code), part: ink(card) });
            }
            return out;
          })()`)
          expect(pairs.length, `${path} ${theme}`).toBeGreaterThanOrEqual(5)
          for (const pair of pairs) expect(pair.ink, `${path} ${theme}: ${pair.what}`).toBe(pair.part)
        } finally {
          await tab.close()
        }
      }
    })
})

// The icon of the hero's proof line keeps its 16 px beside a text that wraps on a phone: Meridian's Icon never shrinks
// (flex: none), so the page has no rule of its own for it.
describe("the icon of the hero's proof line", () => {
  for (const width of [320, 390])
    it(`is 16 by 16 px beside its text, at ${width} px`, async () => {
      for (const path of ["/en", "/id"]) {
        const tab = await chrome.open(SITE + path, { width, theme: "light" })
        try {
          const size = await tab.ev<number[]>(`(() => {
            const box = document.querySelector('.ef-hero__proof [data-slot="icon"]').getBoundingClientRect();
            return [Math.round(box.width), Math.round(box.height)];
          })()`)
          expect(size, `${path} ${width}`).toEqual([16, 16])
        } finally {
          await tab.close()
        }
      }
    })
})

// The hero's title stands --space-6 (24 px) above its lead from 1024 px, where Meridian's Hero sets the lead beside its
// picture, and its own --space-5 (20 px) gap below that, where the lead follows the title, on a phone too. (An
// unlayered page reset once took the 24 px away: the lead sat on the title's last line.)
describe("the hero's title and its lead", () => {
  for (const width of [320, 390, 768, 1024, 1440])
    for (const theme of THEMES)
      it(`stand at least the Hero's gap apart, at ${width} px, ${theme}`, async () => {
        for (const path of LANGS.map((lang) => PATHS[lang])) {
          const tab = await chrome.open(SITE + path, { width, theme })
          try {
            const gap = await tab.ev<number>("(() => { const h = document.querySelector('.ef-hero__title').getBoundingClientRect(); const p = document.querySelector('.ef-hero__sub').getBoundingClientRect(); return p.top - h.bottom })()")
            const least = width >= 1024 ? 24 : 20
            expect(gap, `${path} ${width} ${theme}: ${gap} px from the title to the lead`).toBeGreaterThanOrEqual(least - 1)
          } finally {
            await tab.close()
          }
        }
      })
})

// The output of serv up in the hero's thread is real and is never cut short or scrolled: a line longer than the box
// wraps, and its continuation stands under its text (a hanging indent), so a wrap never reads as a new line of output.
// Meridian's Terminal scrolls a long line instead; the page keeps the wrap by decision. A static Terminal is a named
// group, not a live log, and takes a tab stop only while its body scrolls: wrapped, it fits and has none.
describe("the output in the hero's thread", () => {
  for (const width of [390, 1024, 1440])
    it(`shows every line whole in its box, a wrap indented under its text, at ${width} px`, async () => {
      for (const path of LANGS.map((lang) => PATHS[lang])) {
        const tab = await chrome.open(SITE + path, { width, theme: "light" })
        try {
          const m = await tab.ev<{ scroll: number; client: number; role: string | null; live: string | null; tabindex: string | null; name: string | null; lines: { rows: number[] }[] }>(`(() => {
            const body = document.querySelector('.sv-hero-band .ef-term__body');
            const lines = [...body.querySelectorAll('.ef-term__line')].map((line) => {
              const range = document.createRange(); range.selectNodeContents(line);
              // The left of each row of the line's text, top to bottom.
              const rows = new Map();
              for (const r of range.getClientRects()) if (r.width > 0) { const y = Math.round(r.top); rows.set(y, Math.min(rows.get(y) ?? Infinity, r.left)) }
              return { rows: [...rows.entries()].sort((a, b) => a[0] - b[0]).map(([, left]) => left) };
            });
            return { scroll: body.scrollWidth, client: body.clientWidth, role: body.getAttribute('role'), live: body.getAttribute('aria-live'), tabindex: body.getAttribute('tabindex'), name: body.getAttribute('aria-label'), lines };
          })()`)
          const at = `${path} ${width}`
          expect(m.scroll, `${at}: the box scrolls`).toBeLessThanOrEqual(m.client)
          expect({ role: m.role, live: m.live, tabindex: m.tabindex, name: m.name }, `${at}: the box is a named group with no tab stop`).toEqual({ role: "group", live: null, tabindex: null, name: HERO_UP.command })
          expect(m.lines.length, at).toBe(3)
          const start = m.lines[0].rows[0]
          for (const [index, line] of m.lines.entries()) {
            // Every line starts on the same left edge; each continuation row stands at least a character further in.
            expect(Math.abs(line.rows[0] - start), `${at}: line ${index + 1} starts at ${line.rows[0]}`).toBeLessThanOrEqual(1)
            for (const left of line.rows.slice(1)) expect(left - line.rows[0], `${at}: line ${index + 1} continues at ${left}`).toBeGreaterThanOrEqual(6)
          }
          // At 390 px the long lines do wrap, so the indent is really seen there.
          if (width === 390) expect(m.lines.some((line) => line.rows.length > 1), at).toBe(true)
        } finally {
          await tab.close()
        }
      }
    })
})

// A wrap of that output falls between words only: a hash, a path or an address is never cut in two, also where a
// browser would break by itself (after the "…" of the short hash, after a "/"). Read at the narrowest widths.
describe("the words of the output in the hero's thread", () => {
  for (const width of [320, 390])
    it(`stand each on one line, the hash and the address too, at ${width} px`, async () => {
      for (const path of LANGS.map((lang) => PATHS[lang])) {
        const tab = await chrome.open(SITE + path, { width, theme: "light" })
        try {
          const words = await tab.ev<{ word: string; boxes: number }[]>(`(() => {
            const out = [];
            for (const line of document.querySelectorAll('.sv-hero-band .ef-term__line')) {
              const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
              for (let node = walker.nextNode(); node; node = walker.nextNode())
                for (const match of node.data.matchAll(/\\S+/g)) {
                  const range = document.createRange(); range.setStart(node, match.index); range.setEnd(node, match.index + match[0].length);
                  out.push({ word: match[0], boxes: [...range.getClientRects()].filter((r) => r.width > 0).length });
                }
            }
            return out;
          })()`)
          const at = `${path} ${width}`
          // The words a cut would hurt are really among those read: the hash and the address.
          expect(words.map((w) => w.word), at).toEqual(expect.arrayContaining(["f3a59148…444263d5", "http://127.0.0.1:7378,"]))
          for (const { word, boxes } of words) expect(boxes, `${at}: "${word}" is on ${boxes} line boxes`).toBe(1)
        } finally {
          await tab.close()
        }
      }
    })
})

// Who speaks in the thread is seen without the label: the person's ask is the accent bubble, the agent's words are
// plain, so the ground of the person's message differs from every agent message's.
describe("the roles in the hero's thread", () => {
  for (const theme of THEMES)
    it(`draw the person's ask on its own ground and the agent's words plain, ${theme}`, async () => {
      for (const path of LANGS.map((lang) => PATHS[lang])) {
        const tab = await chrome.open(SITE + path, { width: 1440, theme })
        try {
          const m = await tab.ev<{ person: string[]; agent: string[] }>(`(() => {
            const grounds = (sel) => [...document.querySelectorAll(sel)].map((el) => getComputedStyle(el).backgroundColor);
            return {
              person: grounds('.ef-thread__msg[data-from="person"] .ef-bubble__content'),
              agent: grounds('.ef-thread__msg[data-from="agent"] .ef-bubble__content'),
            };
          })()`)
          const at = `${path} ${theme}`
          expect(m.person.length, at).toBe(1)
          expect(m.agent.length, at).toBe(3)
          expect(m.person[0], at).not.toBe("rgba(0, 0, 0, 0)")
          for (const ground of m.agent) {
            expect(ground, `${at}: an agent message has the person's ground`).not.toBe(m.person[0])
            expect(ground, `${at}: an agent message has a bubble`).toBe("rgba(0, 0, 0, 0)")
          }
        } finally {
          await tab.close()
        }
      }
    })
})

// The four cards under the hero share one block per part: in a row, the bodies start on one line, whatever the length
// of each title.
describe("the cards under the hero", () => {
  for (const width of [1080, 1440])
    it(`start their four bodies on one line, at ${width} px`, async () => {
      for (const path of LANGS.map((lang) => PATHS[lang])) {
        const tab = await chrome.open(SITE + path, { width, theme: "light" })
        try {
          const tops = await tab.ev<number[]>("[...document.querySelectorAll('.sv-cards .ef-feature-card__body')].map((b) => b.getBoundingClientRect().top)")
          expect(tops.length, path).toBe(4)
          expect(Math.max(...tops) - Math.min(...tops), `${path} ${width}: body tops ${tops.join(", ")}`).toBeLessThanOrEqual(1)
        } finally {
          await tab.close()
        }
      }
    })
})

// Under the pointer a card may lift; what a person reads keeps its ink. Meridian's hover of a linked card once set
// `color: inherit`, which put the section's dark text on the cocoa and olive cards while the pointer stayed; the page
// no longer holds the ink itself, so this checks Meridian's own hover. The contrast of each title and body against
// its card is sampled at rest, then at 0, 100, 200 and 300 ms of the hover.
const CONTRAST = `((fg, bg) => {
  const lum = (c) => { const [r, g, b] = c.match(/[\\d.]+/g).slice(0, 3).map((v) => { v = v / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b };
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
})`
describe("the cards under the pointer", () => {
  for (const theme of THEMES)
    it(`keep the contrast of their text at every moment of the hover, ${theme}`, async () => {
      const tab = await chrome.open(SITE + PATHS.en, { width: 1440, theme, motion: true })
      try {
        const count = await tab.ev<number>("document.querySelectorAll('.sv-cards .ef-feature-card').length")
        expect(count).toBe(4)
        for (let index = 0; index < count; index++) {
          const read = `(() => { const card = document.querySelectorAll('.sv-cards .ef-feature-card')[${index}]; const bg = getComputedStyle(card).backgroundColor; const c = ${CONTRAST};
            return { tone: card.dataset.tone, title: c(getComputedStyle(card.querySelector('.ef-feature-card__title')).color, bg), body: c(getComputedStyle(card.querySelector('.ef-feature-card__body')).color, bg) } })()`
          const centre = await tab.ev<{ x: number; y: number }>(`(() => { const card = document.querySelectorAll('.sv-cards .ef-feature-card')[${index}]; card.scrollIntoView({ block: 'center' }); const r = card.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })()`)
          await tab.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 2, y: 2 })
          await new Promise((r) => setTimeout(r, 400))
          const rest = await tab.ev<{ tone: string; title: number; body: number }>(read)
          await tab.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: centre.x, y: centre.y })
          let waited = 0
          for (const at of [0, 100, 200, 300]) {
            await new Promise((r) => setTimeout(r, at - waited))
            waited = at
            const now = await tab.ev<{ tone: string; title: number; body: number }>(read)
            const where = `${theme} ${rest.tone} card at ${at} ms`
            expect(now.title, `${where}: title ${now.title.toFixed(2)}, at rest ${rest.title.toFixed(2)}`).toBeGreaterThanOrEqual(rest.title - 0.01)
            expect(now.body, `${where}: body ${now.body.toFixed(2)}, at rest ${rest.body.toFixed(2)}`).toBeGreaterThanOrEqual(rest.body - 0.01)
          }
        }
      } finally {
        await tab.close()
      }
    })
})

// Every section under the hero that has a picture follows one rule: its head stands beside the picture, and what it
// holds runs under both across the whole width of the grid. Pricing once kept its list at a reading width, which left
// an empty column beside it at 1440 px. The content of each such section starts and ends on the edges of its split,
// within 1 px, and its last column reaches the right edge.
describe("the sections with a picture beside their head", () => {
  for (const width of [1080, 1440])
    it(`run what they hold across the whole width, at ${width} px`, async () => {
      for (const path of LANGS.map((lang) => PATHS[lang])) {
        const tab = await chrome.open(SITE + path, { width, theme: "light" })
        try {
          const rows = await tab.ev<{ id: string; split: [number, number]; content: [number, number]; reach: number }[]>(`(() => {
            const pick = { runs: '.sv-entries', limits: '.sv-limits', pricing: '.sv-pricing', get: '.sv-get' };
            return Object.entries(pick).map(([id, sel]) => {
              const section = document.getElementById(id);
              const split = section.querySelector('.sv-split').getBoundingClientRect();
              const content = section.querySelector(sel);
              const box = content.getBoundingClientRect();
              const reach = Math.max(...[...content.children].map((child) => child.getBoundingClientRect().right));
              return { id, split: [split.left, split.right], content: [box.left, box.right], reach };
            });
          })()`)
          for (const row of rows) {
            const at = `${path} ${width} #${row.id}`
            expect(Math.abs(row.content[0] - row.split[0]), `${at}: starts at ${row.content[0]}, the split at ${row.split[0]}`).toBeLessThanOrEqual(1)
            expect(Math.abs(row.content[1] - row.split[1]), `${at}: ends at ${row.content[1]}, the split at ${row.split[1]}`).toBeLessThanOrEqual(1)
            expect(row.split[1] - row.reach, `${at}: its last column stops ${(row.split[1] - row.reach).toFixed(1)} px short of the edge`).toBeLessThanOrEqual(1)
          }
        } finally {
          await tab.close()
        }
      }
    })
})

// On the Indonesian page the words Meridian's ToolCall writes in English are hidden from sight and from the
// accessibility tree, and the Indonesian ones stand in their place for both: "Selesai" for "Done", "Hasil" for "Result".
describe("the tool call in the Indonesian thread", () => {
  it("is read in Indonesian: Selesai and Hasil, never Done or Result", async () => {
    const tab = await chrome.open(SITE + PATHS.id, { width: 1440, theme: "light" })
    try {
      await tab.send("Accessibility.enable")
      const { nodes } = await tab.send<{ nodes: { ignored?: boolean; name?: { value?: string }; role?: { value?: string } }[] }>("Accessibility.getFullAXTree")
      const names = nodes.filter((node) => !node.ignored).map((node) => String(node.name?.value ?? ""))
      // The label is set in capitals by Meridian's style (text-transform), and the tree gives it as shown: "HASIL".
      expect(names.filter((name) => /\b(result|done)\b/i.test(name)), "English words of the tool call in the tree").toEqual([])
      expect(names.some((name) => /\bhasil\b/i.test(name)), "Hasil is not read").toBe(true)
      expect(names.some((name) => /\bselesai\b/i.test(name)), "Selesai is not read").toBe(true)
    } finally {
      await tab.close()
    }
  })
})

// A list set in a grid never leaves a column that ends before its neighbour: its last row is whole, or, with three
// items or fewer, it has as many columns as items; and the items of a row end at one height, so their dividers line
// up. Read on every such list of the page: Pricing, the limits, the three facts of How it works, its two nodes.
describe("the lists set in a grid", () => {
  for (const width of [1080, 1440])
    it(`end each row whole, its dividers at one height, at ${width} px`, async () => {
      for (const path of LANGS.map((lang) => PATHS[lang])) {
        const tab = await chrome.open(SITE + path, { width, theme: "light" })
        try {
          const grids = await tab.ev<{ sel: string; columns: number; bottoms: number[] }[]>(`(() => ['.sv-pricing', '.sv-limits', '.sv-facts', '.sv-nodes'].map((sel) => {
            const grid = document.querySelector(sel);
            return { sel, columns: getComputedStyle(grid).gridTemplateColumns.split(' ').length, bottoms: [...grid.children].map((item) => item.getBoundingClientRect().bottom) };
          }))()`)
          for (const { sel, columns, bottoms } of grids) {
            const at = `${path} ${width} ${sel}: ${bottoms.length} items in ${columns} columns`
            const items = bottoms.length
            expect(items % columns === 0 || (items <= 3 && columns === items), at).toBe(true)
            for (let row = 0; row < items; row += columns) {
              const ends = bottoms.slice(row, row + columns)
              expect(Math.max(...ends) - Math.min(...ends), `${at}, row ${row / columns + 1} ends at ${ends.map((b) => b.toFixed(1)).join(", ")}`).toBeLessThanOrEqual(1)
            }
          }
        } finally {
          await tab.close()
        }
      }
    })
})

// On a narrow screen the sentence that says what Serv is comes before the picture. On a phone (640 px and below): the
// title, the lead, the thread with its caption, then the buttons and the proof; Meridian's Hero alone puts the thread
// right under the title there, so a reader met a chat before being told what the product is (a newcomer's finding at
// 500 px). On a tablet the Hero keeps its markup order: the text and the buttons, then the thread. From 1024 px the
// thread stands beside the text.
describe("the hero on a narrow screen", () => {
  for (const width of [320, 390, 500, 640, 768])
    for (const theme of THEMES)
      it(`shows the title, then the lead, before the thread and its caption, at ${width} px, ${theme}`, async () => {
        for (const lang of LANGS) {
          const tab = await chrome.open(SITE + PATHS[lang], { width, theme })
          try {
            const m = await tab.ev<Record<string, { top: number; bottom: number }>>(`(() => {
              const box = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { top: r.top, bottom: r.bottom } };
              return { title: box('.ef-hero__title'), sub: box('.ef-hero__sub'), visual: box('.ef-hero__visual'), caption: box('.sv-hero-cap'), actions: box('.ef-hero__actions') };
            })()`)
            const at = `${PATHS[lang]} ${width} ${theme}`
            expect(m.sub.top, `${at}: lead under the title`).toBeGreaterThanOrEqual(m.title.bottom - 1)
            expect(m.visual.top, `${at}: the thread under the lead`).toBeGreaterThanOrEqual(m.sub.bottom - 1)
            expect(m.caption.top, `${at}: the caption under the thread`).toBeGreaterThan(m.visual.top)
            expect(m.caption.bottom, `${at}: the caption inside the hero's visual`).toBeLessThanOrEqual(m.visual.bottom + 1)
            if (width <= 640) expect(m.actions.top, `${at}: the buttons under the thread`).toBeGreaterThanOrEqual(m.visual.bottom - 1)
            else expect(m.visual.top, `${at}: the thread under the buttons`).toBeGreaterThanOrEqual(m.actions.bottom - 1)
          } finally {
            await tab.close()
          }
        }
      })
})
