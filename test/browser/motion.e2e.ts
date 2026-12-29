import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { LANGS, PATHS } from "../../lib/landing/copy"
import { Chrome } from "./chrome"

// The motion of the page, in a real browser: the hero's thread deals its messages in on load and the picture of
// "How it works" deals its entries when it comes into view (both Meridian's). The heading is seen from the first
// frame; everything is at rest within five seconds; under reduced motion nothing waits hidden; and nothing on
// the motion moves the layout (CLS 0 from the moment the page and its fonts are loaded to the end of the page; the
// swap of a web font before that is the fonts' own matter, see the report of the change).

const SITE = process.env.SITE_URL
if (!SITE) throw new Error("SITE_URL is not set: start the built site (next start) and point SITE_URL at it")

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const RUNNING = "document.getAnimations().filter((a) => a.playState === 'running').length"

let chrome: Chrome
beforeAll(async () => {
  chrome = await Chrome.start()
})
afterAll(async () => {
  await chrome?.stop()
})

describe("the page with motion allowed", () => {
  for (const width of [390, 1440])
    it(`shows the heading from the first frame and rests within five seconds, at ${width} px`, async () => {
      for (const lang of LANGS) {
        const tab = await chrome.open(SITE + PATHS[lang], { width, theme: "light", motion: true })
        const at = `${PATHS[lang]} ${width}`
        try {
          // The heading is the largest paint: no animation is on it, and it is opaque at once.
          const heading = await tab.ev<{ opacity: string; animated: number }>(`(() => {
            const h1 = document.querySelector('h1');
            return { opacity: getComputedStyle(h1).opacity, animated: h1.getAnimations().length };
          })()`)
          expect(heading, at).toEqual({ opacity: "1", animated: 0 })
          // The messages come in one after the other, in their order: Meridian's Thread takes each one's delay from its
          // place (no style attribute, which the policy would refuse), so each starts later than the one before it.
          const delays = await tab.ev<number[]>(`[...document.querySelectorAll('.ef-thread__msg')].map((el) => {
            const d = getComputedStyle(el).animationDelay.split(',')[0].trim();
            return d.endsWith('ms') ? parseFloat(d) : parseFloat(d) * 1000;
          })`)
          expect(delays.length, at).toBe(4)
          for (let index = 1; index < delays.length; index++) expect(delays[index], `${at}: delays ${delays.join(", ")}`).toBeGreaterThan(delays[index - 1])
          // The thread deals four messages, the last starting at 250 + 3 x 400 ms and lasting 400 ms.
          await sleep(5000)
          expect(await tab.ev<number>(RUNNING), `${at}: still moving 5 s after the load`).toBe(0)
          // The picture deals its entries once it is seen, and rests too.
          // Each picture deals its parts once it is seen: visit every one, each for a second and a half.
          const pictures = await tab.ev<number>("document.querySelectorAll('.sv-stage .sv-art').length")
          for (let index = 0; index < pictures; index++) {
            await tab.ev(`document.querySelectorAll('.sv-stage .sv-art')[${index}].scrollIntoView({ block: 'center' })`)
            await sleep(1500)
          }
          await sleep(5000)
          expect(await tab.ev<number>(RUNNING), `${at}: the picture still moves 5 s after it came into view`).toBe(0)
          const dealt = await tab.ev<string[]>("[...document.querySelectorAll('.sv-art__deal')].map((g) => g.getAttribute('data-reveal'))")
          // Nine in How it works (three entries, three on each node), the shackle of the lock in Private, the six parts
          // of What runs today (the four kinds of app, the S3 bucket, the node of many apps) and the program that drops
          // onto the computer in Build from source.
          expect(dealt.length, at).toBe(17)
          expect(new Set(dealt), at).toEqual(new Set(["shown"]))
        } finally {
          await tab.close()
        }
      }
    })
})

// The heading is the largest paint: it is seen from the very first frame, not only once the page has loaded. A probe
// that runs before the page's own scripts samples the heading, each of its ancestors up to <html> and each of its
// descendants at the first frame that has the heading, and again 100 ms later, while the fonts may still load: every
// one is fully opaque and no running animation moves or fades it (opacity, transform, translate, scale, visibility).
// The underline of the accented word draws itself (its stroke), which moves and fades nothing, so it is allowed.
const PROBE = `(() => {
  window.__heading = [];
  const t0 = performance.now();
  const MOVES = ['opacity', 'transform', 'translate', 'scale', 'visibility'];
  const sample = (label) => {
    const h1 = document.querySelector('h1');
    if (!h1) return false;
    const els = [];
    for (let el = h1; el; el = el.parentElement) els.push(el);
    els.push(...h1.querySelectorAll('*'));
    const bad = [];
    for (const el of els) {
      const name = el.tagName.toLowerCase() + (el.getAttribute('class') ? '.' + el.getAttribute('class').split(' ')[0] : '');
      if (getComputedStyle(el).opacity !== '1') bad.push(name + ' opacity ' + getComputedStyle(el).opacity);
      for (const a of el.getAnimations()) {
        if (a.playState !== 'running') continue;
        const frames = a.effect && a.effect.getKeyframes ? a.effect.getKeyframes() : [];
        if (frames.some((k) => MOVES.some((p) => p in k))) bad.push(name + ' animates ' + (a.animationName || a.transitionProperty || 'a property that moves it'));
      }
    }
    window.__heading.push({ label, at: Math.round(performance.now() - t0), fonts: document.fonts.status, bad });
    return true;
  };
  const first = () => { if (sample('first frame')) setTimeout(() => sample('100 ms later'), 100); else requestAnimationFrame(first); };
  requestAnimationFrame(first);
})()`

describe("the heading from the first frame", () => {
  for (const width of [390, 1440])
    for (const lang of LANGS)
      it(`is opaque and still, with all it sits in and all it holds, at ${width} px, ${lang}`, async () => {
        const { targetId } = await chrome.send<{ targetId: string }>("Target.createTarget", { url: "about:blank" })
        const { sessionId } = await chrome.send<{ sessionId: string }>("Target.attachToTarget", { targetId, flatten: true })
        const send = <T,>(method: string, params: Record<string, unknown> = {}) => chrome.send<T>(method, params, sessionId)
        try {
          await send("Page.enable")
          await send("Emulation.setDeviceMetricsOverride", { width, height: width < 600 ? 844 : 900, deviceScaleFactor: 1, mobile: width < 600 })
          await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }, { name: "prefers-reduced-motion", value: "no-preference" }] })
          await send("Page.addScriptToEvaluateOnNewDocument", { source: PROBE })
          await send("Page.navigate", { url: SITE + PATHS[lang] })
          await sleep(3000)
          const { result } = await send<{ result: { value: { label: string; at: number; fonts: string; bad: string[] }[] } }>("Runtime.evaluate", { expression: "window.__heading", returnByValue: true })
          const samples = result.value
          expect(samples.map((s) => s.label), `${lang} ${width}`).toEqual(["first frame", "100 ms later"])
          for (const s of samples) expect(s.bad, `${lang} ${width}, ${s.label} (${s.at} ms, fonts ${s.fonts})`).toEqual([])
        } finally {
          await chrome.send("Target.closeTarget", { targetId })
        }
      })
})

describe("the page under reduced motion", () => {
  for (const width of [390, 1440])
    it(`hides nothing and moves nothing, at ${width} px`, async () => {
      for (const lang of LANGS) {
        const tab = await chrome.open(SITE + PATHS[lang], { width, theme: "light" })
        const at = `${PATHS[lang]} ${width}`
        try {
          // Meridian's Thread fades its messages in together over 120 ms under reduced motion.
          await sleep(500)
          expect(await tab.ev<number>(RUNNING), at).toBe(0)
          const hidden = await tab.ev<string[]>(`[...document.querySelectorAll('.ef-thread__msg, .sv-art__deal, .ef-feature-card')]
            .filter((el) => getComputedStyle(el).opacity !== '1' || getComputedStyle(el).transform !== 'none')
            .map((el) => el.className.baseVal ?? el.className)`)
          expect(hidden, at).toEqual([])
        } finally {
          await tab.close()
        }
      }
    })
})

describe("the layout while the page moves", () => {
  for (const width of [390, 1440])
    it(`never shifts once the page and its fonts are loaded (CLS 0), at ${width} px`, async () => {
      for (const lang of LANGS) {
        const tab = await chrome.open(SITE + PATHS[lang], { width, theme: "light", motion: true })
        const at = `${PATHS[lang]} ${width}`
        try {
          const shift = await tab.ev<number>(`(async () => {
            let total = 0;
            new PerformanceObserver((list) => {
              for (const entry of list.getEntries()) if (!entry.hadRecentInput) total += entry.value;
            }).observe({ type: 'layout-shift' });
            // The thread deals its messages in over these first seconds; then the page is scrolled to the end.
            await new Promise((r) => setTimeout(r, 2500));
            for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
              scrollTo(0, y);
              await new Promise((r) => setTimeout(r, 300));
            }
            await new Promise((r) => setTimeout(r, 2500));
            return total;
          })()`)
          expect(shift, at).toBe(0)
        } finally {
          await tab.close()
        }
      }
    })
})
