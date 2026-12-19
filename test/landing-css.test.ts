import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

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
  it("break only at spaces: a word never breaks, and the box wraps by space or scrolls", () => {
    expect(rule(css, ".sv-word")).toMatch(/white-space:\s*nowrap/)
    const code = rule(css, ".sv-code")
    expect(code).toMatch(/white-space:\s*pre-wrap/)
    expect(code).toMatch(/overflow-wrap:\s*normal/)
    expect(code).toMatch(/overflow-x:\s*auto/)
    expect(code).not.toMatch(/break-all|break-word|anywhere/)
  })

  it("lets what a command printed break anywhere in a narrow box, and nothing else", () => {
    const printed = rule(css, ".sv-code:not(.sv-code--file) .sv-out .sv-word")
    expect(printed).toMatch(/white-space:\s*normal/)
    expect(printed).toMatch(/overflow-wrap:\s*anywhere/)
  })

  it("hang a wrapped line of a file under its own indentation", () => {
    for (const [n, ch] of [[0, 2], [2, 4], [4, 6], [6, 8]]) {
      expect(rule(css, `.sv-ind-${n}`)).toMatch(new RegExp(`padding-left:\\s*${ch}ch;\\s*text-indent:\\s*-${ch}ch`))
    }
  })

  it("hang a wrapped line under the command, not under the $ prompt", () => {
    const line = rule(css, ".sv-line")
    expect(line).toMatch(/padding-left:\s*2ch/)
    expect(line).toMatch(/text-indent:\s*-2ch/)
  })

  it("leave the prompt out of a selection", () => {
    expect(rule(css, ".sv-prompt")).toMatch(/user-select:\s*none/)
  })

  it("show a focus ring on a code box that scrolls, since it can be focused", () => {
    expect(css).toMatch(/\.sv :where\(a, button, summary, \[tabindex="0"\]\):focus-visible\s*\{[^}]*box-shadow:[^}]*focus-ring-color/)
  })
})

describe("the layout on a tablet and a phone", () => {
  const tablet = mediaBlock(css, "(max-width: 1020px)")
  const phone = mediaBlock(css, "(max-width: 640px)")

  it("puts the hero's run under its text, and stacks the file, the two-up, the sealed list and the limits", () => {
    expect(rule(css, ".sv-hero__grid")).toMatch(/grid-template-columns:\s*minmax\(0, 1\.05fr\) minmax\(0, 1fr\)/)
    expect(tablet).toMatch(/\.sv-limits, \.sv-hero__grid, \.sv-deploy, \.sv-two, \.sv-seal \{ grid-template-columns: minmax\(0, 1fr\); \}/)
  })

  it("stacks the log, the arrow and the nodes, and turns the arrow to point down", () => {
    expect(rule(css, ".sv-flow")).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\) auto minmax\(0, 1fr\)/)
    expect(rule(tablet, ".sv-flow")).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\)/)
    expect(rule(tablet, ".sv-flow__link svg")).toMatch(/transform:\s*rotate\(90deg\)/)
  })

  it("lets a grid child shrink, so a long command scrolls in its box and never widens the page", () => {
    for (const selector of [".sv-hero__grid > *", ".sv-flow > *", ".sv-deploy > *", ".sv-two > *"]) {
      expect(rule(css, selector), selector).toMatch(/min-width:\s*0/)
    }
    expect(rule(css, ".sv-cmd")).toMatch(/min-width:\s*0/)
    expect(rule(css, ".sv")).toMatch(/overflow-x:\s*clip/)
  })

  it("keeps the four facts in two columns on a tablet and one on a phone", () => {
    expect(rule(css, ".sv-facts")).toMatch(/repeat\(4, minmax\(0, 1fr\)\)/)
    expect(rule(tablet, ".sv-facts")).toMatch(/repeat\(2, minmax\(0, 1fr\)\)/)
    expect(rule(phone, ".sv-facts")).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\)/)
  })
})

describe("the header on a phone", () => {
  const tablet = mediaBlock(css, "(max-width: 900px)")

  it("keeps the section links on screen instead of hiding them", () => {
    expect(rule(tablet, ".sv-nav")).not.toMatch(/display:\s*none/)
    expect(rule(tablet, ".sv-nav")).toMatch(/flex-wrap:\s*wrap/)
    expect(rule(tablet, ".sv-nav a")).toMatch(/height:\s*44px/)
  })

  it("stops being sticky, so two rows of header do not hold a quarter of the screen", () => {
    expect(rule(tablet, ".sv-header")).toMatch(/position:\s*static/)
    expect(rule(css, ".sv-header")).toMatch(/position:\s*sticky/)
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
