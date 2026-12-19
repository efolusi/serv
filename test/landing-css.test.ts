import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { HERO_STEPS } from "../lib/landing/copy"

// The unit suite has no browser, so it cannot measure a button or a line. The fit was measured in
// headless Chromium at 320, 360, 390 and 1280 px in both languages (see the review text of the
// change); these tests pin the rules that make it fit, so none is dropped by accident.
const css = readFileSync("components/features/landing/landing.css", "utf8")
const globals = readFileSync("app/globals.css", "utf8")

/** The text between the braces of `@media (max-width: <px>px) { ... }`. */
function mediaBlock(source: string, query: string): string {
  const start = source.indexOf(`@media ${query} {`)
  expect(start, `no @media ${query} block`).toBeGreaterThanOrEqual(0)
  let depth = 0
  for (let i = source.indexOf("{", start); i < source.length; i++) {
    if (source[i] === "{") depth++
    if (source[i] === "}" && --depth === 0) return source.slice(source.indexOf("{", start) + 1, i)
  }
  throw new Error("unbalanced braces")
}

/** The declarations of the first rule whose selector is exactly `selector` in a text. */
function rule(source: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  return new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`).exec(source)?.[1] ?? ""
}

describe("the call-to-action buttons on a phone", () => {
  const phone = mediaBlock(css, "(max-width: 640px)")
  const buttons = rule(phone, ".sv-hero__ctas .sv-btn")

  it("wrap their label instead of running past the column", () => {
    // `.sv` clips overflow, so a nowrap label wider than the column loses the arrow circle.
    expect(buttons).toMatch(/white-space:\s*normal/)
  })

  it("grow with the label and keep 52 px as the least", () => {
    expect(buttons).toMatch(/height:\s*auto/)
    expect(buttons).toMatch(/min-height:\s*52px/)
  })

  it("stack in one column", () => {
    expect(rule(phone, ".sv-hero__ctas")).toMatch(/flex-direction:\s*column/)
  })
})

describe("the command lines", () => {
  it("keep every line whole: a command and its output never wrap, and a wide box scrolls inside itself", () => {
    const code = rule(css, ".sv-code")
    expect(code).toMatch(/white-space:\s*pre;/)
    expect(code).toMatch(/overflow-x:\s*auto/)
    // Nothing breaks a line of a box anywhere: a line wrapped at the box edge reads as a new line of output.
    expect(code).not.toMatch(/pre-wrap|break-all|break-word|anywhere/)
    expect(css).not.toMatch(/\.sv-out[^{]*\{[^}]*(white-space:\s*normal|overflow-wrap)/)
    // The old hanging indents (`.sv-line`, `.sv-ind-*`) belonged to wrapped lines and are gone.
    expect(css).not.toMatch(/\.sv-ind-|text-indent/)
  })

  it("tell the typed line from the printed one by the prompt and by colour", () => {
    expect(rule(css, ".sv-out")).toMatch(/color:\s*var\(--text-secondary\)/)
    expect(rule(css, ".sv-prompt")).toMatch(/color:\s*var\(--text-muted\)/)
  })

  it("show a soft edge on the side that hides more lines, drawn from gradients only", () => {
    const code = rule(css, ".sv-code")
    expect(code).toMatch(/linear-gradient\(to right, var\(--surface-sunken\) 30%, transparent\) left center \/ 28px 100% no-repeat local/)
    expect(code).toMatch(/linear-gradient\(to left, var\(--sv-shade\), transparent\) right center \/ 14px 100% no-repeat scroll/)
  })

  it("size the hero's run so its longest line (76 characters) fits at 1440 px", () => {
    // The wrap is 1152 px wide at 1440 px, the gap 64 px: the run takes 1.3 of 2.3 parts, 615 px (a gap of 57.6 px at 1440 px
    // leaves 618 px), and its text box is 618 - 36 (padding) - 2 (border) = 580 px: 77 characters of 7.5 px at 12.5 px.
    expect(rule(css, ".sv-hero__grid")).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\) minmax\(0, 1\.3fr\)/)
    expect(rule(css, ".sv-code--hero")).toMatch(/font-size:\s*12\.5px/)
    // The rule of the hero comes after .sv-code: at equal weight the later one wins, and the 13 px of the base would.
    expect(css.indexOf(".sv-code--hero {")).toBeGreaterThan(css.indexOf(".sv-code {"))
    const longest = Math.max(...HERO_STEPS.flatMap((step) => [step.command.length + 2, ...(step.output ?? []).map((line) => line.length)]))
    expect(longest).toBe(76)
    expect(longest * 12.5 * 0.6 + 38).toBeLessThanOrEqual(((1152 - 57.6) * 1.3) / 2.3)
  })

  it("leave the prompt out of a selection", () => {
    expect(rule(css, ".sv-prompt")).toMatch(/user-select:\s*none/)
  })

  it("show a focus ring on a code box that scrolls, since it can be focused", () => {
    expect(css).toMatch(/\.sv :where\(a, button, summary, \[tabindex="0"\]\):focus-visible\s*\{[^}]*box-shadow:[^}]*focus-ring-color/)
  })
})

describe("the heads of the sections", () => {
  it("stand on the left edge of the grid; only the closing band is centred", () => {
    const head = rule(css, ".sv-head")
    expect(head).not.toMatch(/text-align:\s*center|margin:[^;]*auto/)
    expect(rule(css, ".sv-lede")).not.toMatch(/auto/)
    expect(rule(css, ".sv-band")).toMatch(/text-align:\s*center/)
    // No other rule centres text, except the notice of the 404 and the buttons.
    const centred = [...css.matchAll(/([^{}]+)\{[^}]*text-align:\s*center[^}]*\}/g)].map((m) => m[1].trim())
    expect(centred.every((selector) => /sv-band|sv-notice|sv-btn|sv-flow__link/.test(selector)), centred.join(" | ")).toBe(true)
  })
})

describe("the limits", () => {
  it("carry no number, since they are not a sequence", () => {
    // Numbers on the entries of the log mean order; on the limits they would only decorate.
    expect(css).not.toMatch(/counter\(limit|counter-(reset|increment):\s*limit/)
  })
})

describe("the controls", () => {
  it("draw their edge with --sv-edge, which is 3:1 against the page, the card and the sunken surface in both themes", () => {
    for (const selector of ["a.sv-btn--outline, a.sv-btn--outline:hover, .sv-btn--outline", ".sv-nav a", ".sv-lang"]) {
      expect(rule(css, selector), selector).toMatch(/border(?:-color)?:[^;]*var\(--sv-edge\)/)
    }
    expect(rule(globals, ":root")).toContain("--sv-edge: var(--sand-500)")
    expect(rule(globals, '[data-theme="dark"]')).toContain("--sv-edge: var(--sand-600)")
  })
})

describe("the layout on a tablet and a phone", () => {
  const tablet = mediaBlock(css, "(max-width: 1020px)")
  const phone = mediaBlock(css, "(max-width: 640px)")

  it("puts the hero's run under its text, and stacks every two-column section", () => {
    expect(rule(css, ".sv-hero__grid")).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\) minmax\(0, 1\.3fr\)/)
    expect(tablet).toMatch(/\.sv-hero__grid, \.sv-head--split, \.sv-entry, \.sv-private, \.sv-get, \.sv-limits \{ grid-template-columns: minmax\(0, 1fr\); \}/)
  })

  it("stacks the log, the arrow and the nodes, and turns the arrow to point down", () => {
    expect(rule(css, ".sv-flow")).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\) auto minmax\(0, 1fr\)/)
    expect(rule(tablet, ".sv-flow")).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\)/)
    expect(rule(tablet, ".sv-flow__link svg")).toMatch(/transform:\s*rotate\(90deg\)/)
  })

  it("lets a grid child shrink, so a long command scrolls in its box and never widens the page", () => {
    for (const selector of [".sv-hero__grid > *", ".sv-flow > *", ".sv-entry > *", ".sv-private > *", ".sv-get > *"]) {
      expect(rule(css, selector), selector).toMatch(/min-width:\s*0/)
    }
    expect(rule(css, ".sv-cmd")).toMatch(/min-width:\s*0/)
    expect(rule(css, ".sv")).toMatch(/overflow-x:\s*clip/)
  })

  it("keeps the three facts in three columns and one on a tablet and a phone", () => {
    expect(rule(css, ".sv-facts")).toMatch(/repeat\(3, minmax\(0, 1fr\)\)/)
    expect(rule(tablet, ".sv-facts")).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\)/)
    expect(phone).not.toMatch(/\.sv-facts \{ grid-template-columns/)
  })

  it("reads the private section, and the build section, in the order of the page when they stack", () => {
    expect(rule(tablet, ".sv-private")).toMatch(/grid-template-areas:\s*"head" "seal" "key"/)
    expect(rule(tablet, ".sv-get")).toMatch(/grid-template-areas:\s*"head" "boxes" "notes"/)
  })
})

describe("the header on a phone", () => {
  const tablet = mediaBlock(css, "(max-width: 900px)")

  it("is one row: the brand, the language and the theme, with the section links left to the footer", () => {
    expect(rule(tablet, ".sv-nav")).toMatch(/display:\s*none/)
    expect(rule(tablet, ".sv-header__row")).not.toMatch(/flex-wrap/)
    expect(rule(css, ".sv-header__row")).not.toMatch(/flex-wrap/)
    expect(rule(tablet, ".sv")).toMatch(/--sv-nav-h:\s*56px/)
  })

  it("stops being sticky, so the header does not hold a tenth of the screen", () => {
    expect(rule(tablet, ".sv-header")).toMatch(/position:\s*static/)
    expect(rule(css, ".sv-header")).toMatch(/position:\s*sticky/)
  })

  it("keeps the language link on one line, so its box stays 36 px tall at 320 px", () => {
    expect(rule(css, ".sv-lang")).toMatch(/white-space:\s*nowrap/)
  })

  it("leaves a section clear of the sticky header when a link jumps to it", () => {
    expect(rule(css, ".sv-sec")).toMatch(/scroll-margin-top:\s*var\(--sv-nav-h\)/)
  })
})

describe("focus, motion and the skip link", () => {
  it("never removes the outline without a replacement ring", () => {
    for (const source of [css, globals]) {
      for (const m of source.matchAll(/([^{}]*)\{([^}]*outline:\s*none[^}]*)\}/g)) {
        // <main> takes focus only from the skip link (tabindex -1) and is not a stop of the Tab key, so it
        // shows no ring, as in every page of the family. Every other rule that drops the outline names its ring.
        if (m[1].trim() === ".sv-main") continue
        expect(m[2], m[1].trim()).toMatch(/box-shadow:[^;]*focus-ring-color/)
      }
    }
  })

  it("keeps smooth scrolling for people who have not asked for less motion only", () => {
    expect(globals).toMatch(/@media \(prefers-reduced-motion: no-preference\)\s*\{\s*html\s*\{\s*scroll-behavior:\s*smooth/)
    expect(globals.replace(/@media \(prefers-reduced-motion: no-preference\)[\s\S]*?\n\}\n/, "")).not.toContain("scroll-behavior")
  })

  it("has one entrance of the hero, once, only for people who have not asked for less motion, and stops the transitions when asked to", () => {
    const noPreference = mediaBlock(css, "(prefers-reduced-motion: no-preference)")
    expect(noPreference).toMatch(/animation:\s*sv-enter 520ms/)
    // The one animation of the page is that entrance, and nothing repeats it.
    expect(css.replace(noPreference, "")).not.toMatch(/animation|@keyframes/)
    expect(css).not.toMatch(/infinite/)
    expect(mediaBlock(css, "(prefers-reduced-motion: reduce)")).toMatch(/transition:\s*none/)
  })

  it("loads nothing from anywhere: no url(), no @import, and no inline style is needed (style-src 'self')", () => {
    expect(css).not.toMatch(/url\(|@import/)
  })

  it("clips the skip link until it has focus, and then shows it", () => {
    expect(rule(globals, ".sv-skip")).toMatch(/clip:\s*rect\(0 0 0 0\)/)
    expect(rule(globals, ".sv-skip:focus")).toMatch(/position:\s*fixed/)
    expect(rule(globals, ".sv-skip:focus")).toMatch(/min-height:\s*44px/)
  })

  it("flips the ink of the mark with the theme", () => {
    expect(rule(globals, ":root")).toContain("--logo-mark: var(--brand-800)")
    expect(rule(globals, '[data-theme="dark"]')).toContain("--logo-mark: var(--brand-300)")
  })
})
