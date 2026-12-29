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

describe("the hero on a phone", () => {
  it("puts the lead, the sentence that says what Serv is, under the title and before the thread", () => {
    // Meridian's Hero orders a phone title, visual, buttons, lead; the page moves the lead up (test/browser/details.e2e.ts
    // measures the order). Its selector outranks Meridian's own (.ef-hero[data-visual] .ef-hero__sub, order 3).
    const phone = mediaBlock(css, "(max-width: 640px)")
    expect(rule(phone, ".sv-hero-band .ef-hero[data-visual] .ef-hero__sub")).toMatch(/^\s*order:\s*0;\s*$/)
  })

  it("captions the thread in the muted ink of the band, with no margin of a figure around it", () => {
    expect(rule(css, ".sv-hero-figure")).toMatch(/margin:\s*0/)
    expect(rule(css, ".sv-hero-cap")).toMatch(/color:\s*var\(--tone-band-strong-muted\)/)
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
    // The old hanging indents of the code boxes (`.sv-line`, `.sv-ind-*`) belonged to wrapped lines and are gone. The
    // one hanging indent of the page is the output of serv up in the hero's thread, which wraps by decision (its test
    // is in this file and in test/browser/details.e2e.ts).
    const others = css.replace(/\.sv-hero-band \.ef-term__line \{[^}]*\}/, "")
    expect(others).not.toMatch(/\.sv-ind-|text-indent/)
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

  it("wrap a long line serv up printed only between words, with a hanging indent, so a wrap never reads as a new line of output", () => {
    // Meridian's Terminal keeps a long line on one line and scrolls; the page wraps it by decision, indents the
    // continuation under the text and never scrolls the box.
    const line = rule(css, ".sv-hero-band .ef-term__line")
    expect(line).toMatch(/white-space:\s*pre-wrap;\s*overflow-wrap:\s*normal;\s*word-break:\s*normal;/)
    expect(line).toMatch(/padding-left:\s*2ch;\s*text-indent:\s*-2ch;/)
    // A word wider than the box is never broken: its own line scrolls.
    expect(line).toMatch(/overflow-x:\s*auto/)
    expect(rule(css, ".sv-hero-band .ef-term__body")).toMatch(/overflow-x:\s*visible/)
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
    expect(centred.every((selector) => /sv-band|sv-notice|sv-btn/.test(selector)), centred.join(" | ")).toBe(true)
  })

  it("put the title over its lede and its content in one column: no split head and no grid that sets a title beside a list", () => {
    // The title beside its lede (.sv-head--split) and the grid areas that set the title of Private and
    // Build beside their entries are gone, with their rules.
    expect(css).not.toMatch(/sv-head--split|sv-private__head|sv-get__head|grid-template-areas:\s*"head/)
    expect(rule(css, ".sv-head")).not.toMatch(/display:\s*(grid|flex)/)
    expect(rule(css, ".sv-head")).toMatch(/max-width:\s*680px/)
  })
})

describe("the limits", () => {
  it("carry no number, since they are not a sequence", () => {
    // Numbers on the entries of the log mean order; on the limits they would only decorate.
    expect(css).not.toMatch(/counter\(limit|counter-(reset|increment):\s*limit/)
  })

  it("draw a last item alone in its row one column wide, like the others", () => {
    expect(css).not.toMatch(/\.sv-limits?[^{]*\{[^}]*grid-column:/)
  })

  it("set the Coming soon badge --space-3 above its title, as a block, so no line box adds to the gap", () => {
    const chip = rule(css, ".sv-soon")
    expect(chip).toMatch(/display:\s*flex/)
    expect(chip).toMatch(/margin:\s*0 0 var\(--space-3\)/)
    // Its look is Meridian's Badge: the page draws no edge, ground or colour of its own.
    expect(chip).not.toMatch(/border|background|color/)
  })
})

describe("the controls", () => {
  it("draw their edge with Meridian's --border-control, which is 3:1 against the page in both themes", () => {
    for (const selector of ["a.sv-btn--outline, a.sv-btn--outline:hover, .sv-btn--outline", ".sv-tool"]) {
      expect(rule(css, selector), selector).toMatch(/border(?:-color)?:[^;]*var\(--border-control\)/)
    }
    expect(css + globals).not.toMatch(/--sv-edge/)
  })
})

describe("the layout on a tablet and a phone", () => {
  const tablet = mediaBlock(css, "(max-width: 1020px)")
  const phone = mediaBlock(css, "(max-width: 640px)")

  it("puts each picture above its text, and stacks every two-column part", () => {
    expect(rule(css, ".sv-split")).toMatch(/grid-template-columns:\s*minmax\(0, 1\.1fr\) minmax\(0, 1fr\)/)
    expect(tablet).toMatch(/\.sv-split, \.sv-entry, \.sv-seal, \.sv-private__key, \.sv-get, \.sv-limits, \.sv-pricing \{ grid-template-columns: minmax\(0, 1fr\); \}/)
  })

  it("sets the cards under the hero in one row of four, two rows of two on a tablet, one column on a phone", () => {
    // Meridian's FeatureGrid fits columns of 18rem at least, which gives three at 1440 px: the page names its count.
    expect(rule(css, ".sv-cards .ef-feature-grid")).toMatch(/grid-template-columns:\s*repeat\(4, minmax\(0, 1fr\)\)/)
    expect(rule(tablet, ".sv-cards .ef-feature-grid")).toMatch(/grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\)/)
    expect(rule(phone, ".sv-cards .ef-feature-grid")).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\)/)
  })

  it("draws the links of a picture under its parts, in the ink of the picture, and the unnamed computer as an outline", () => {
    // test/browser/art-lines.e2e.ts measures where each link ends; these are the colours that make it read.
    expect(rule(css, ".sv-art__link")).toMatch(/stroke:\s*var\(--illustration-ink\)/)
    // The stroke of the family's pictures (Trady, Cops, Cuwan): edges 1.25 with round joins, links dashed 5 6.
    expect(rule(css, ".sv-art__link")).toMatch(/stroke-width:\s*2\.2;\s*stroke-linecap:\s*round;\s*stroke-dasharray:\s*5 6/)
    expect(rule(css, ".sv-art__face")).toMatch(/stroke-width:\s*1\.25;\s*stroke-linejoin:\s*round/)
    expect(rule(css, ".sv-art__foot")).toMatch(/fill:\s*none;\s*stroke:\s*none/)
    expect(rule(css, ".sv-art__box--ghost .sv-art__face")).toMatch(/fill:\s*var\(--surface-stage\)/)
    for (const face of ["top", "left", "right"]) {
      expect(rule(css, `.sv-art__face--${face}`)).toMatch(new RegExp(`fill:\\s*var\\(--illustration-face-${face}\\)`))
      expect(rule(css, `.sv-art__box--accent .sv-art__face--${face}`)).toMatch(new RegExp(`fill:\\s*var\\(--illustration-accent-${face}\\)`))
    }
  })

  it("lets a grid child shrink, so a long command scrolls in its box and never widens the page", () => {
    for (const selector of [".sv-split > *", ".sv-entry > *", ".sv-seal > *, .sv-private__key > *", ".sv-get > *"]) {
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

})

describe("the header", () => {
  const phone = mediaBlock(css, "(max-width: 859.98px)")

  it("is 76 px high, with tools 44 px high, theme and GitHub 44 x 44, 8 px apart", () => {
    expect(rule(css, ".sv")).toMatch(/--sv-nav-h:\s*76px/)
    expect(rule(css, ".sv-tool")).toMatch(/height:\s*44px/)
    expect(rule(css, ".sv-tool--icon")).toMatch(/width:\s*44px;\s*padding:\s*0/)
    expect(rule(css, ".sv-tool--lang")).toMatch(/min-width:\s*44px/)
    expect(rule(css, ".sv-tools")).toMatch(/gap:\s*8px/)
    expect(rule(css, ".sv-nav")).toMatch(/gap:\s*4px/)
    expect(rule(css, ".sv-nav a")).toMatch(/padding:\s*10px 14px/)
    expect(rule(css, ".sv-tool")).toMatch(/white-space:\s*nowrap/)
  })

  it("shows a tooltip on hover where there is hover, and on keyboard focus", () => {
    expect(mediaBlock(css, "(hover: hover)")).toMatch(/\.sv-tool:hover \.sv-tip \{ opacity: 1; \}/)
    expect(rule(css, ".sv-tool:focus-visible .sv-tip")).toMatch(/opacity:\s*1/)
    // The Docs link says where it leads the same way in the bar, and as plain words after it in the phone menu.
    expect(mediaBlock(css, "(hover: hover)")).toMatch(/\.sv-nav a:hover \.sv-tip \{ opacity: 1; \}/)
    expect(rule(css, ".sv-nav a:focus-visible .sv-tip")).toMatch(/opacity:\s*1/)
    const phone = mediaBlock(css, "(max-width: 859.98px)")
    expect(rule(phone, ".sv-menu__nav .sv-tip")).toMatch(/position:\s*static;[\s\S]*opacity:\s*1;/)
  })

  it("below the fold is one bar of the logo and the menu button; the menu holds the rest", () => {
    expect(rule(phone, ".sv-nav, .sv-tools")).toMatch(/display:\s*none/)
    expect(rule(phone, ".sv-menu__button")).toMatch(/display:\s*inline-flex/)
    expect(rule(phone, ".sv-menu__panel[hidden]")).toMatch(/display:\s*none/)
    expect(rule(phone, ".sv-menu__nav a")).toMatch(/min-height:\s*52px;[\s\S]*font-size:\s*17px;\s*font-weight:\s*400/)
    expect(rule(phone, ".sv-menu__nav a")).not.toMatch(/background/)
    expect(rule(phone, ".sv-menu__nav a")).toMatch(/padding:\s*14px 4px;\s*border-bottom:\s*1px solid var\(--border-default\)/)
    expect(rule(phone, '.sv-menu__nav a[aria-current="page"]')).toMatch(/^\s*font-weight:\s*600;\s*$/)
    expect(rule(css, '.sv-nav a[aria-current="page"]')).toMatch(/background:\s*var\(--surface-sunken\);\s*color:\s*var\(--text-primary\)/)
    expect(rule(phone, ".sv")).toMatch(/--sv-nav-h:\s*56px/)
    expect(rule(phone, ".sv-header")).toMatch(/position:\s*relative/)
    expect(rule(css, ".sv-header")).toMatch(/position:\s*sticky/)
    expect(rule(css, ".sv-header__row")).not.toMatch(/flex-wrap/)
  })

  it("has an opaque ground of the page colour, with no translucency and no blur", () => {
    expect(rule(css, ".sv-header")).toMatch(/background:\s*var\(--surface-page\);/)
    expect(css).not.toMatch(/backdrop-filter|color-mix\(in srgb, var\(--surface-page\)/)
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

  it("draws no animation of its own: the motion is Meridian's (the Thread, the Reveal of the picture), and it rests in time", () => {
    // The thread deals its messages in on load and the picture deals its entries when it comes into view; the
    // page only orders the deal, with delays that end well inside five seconds. Nothing loops.
    expect(css).not.toMatch(/animation|@keyframes|infinite/)
    const delays = [...css.matchAll(/\.sv-art__deal--\d \{ transition-delay: (\d+)ms; \}/g)].map((m) => Number(m[1]))
    expect(delays).toEqual([180, 360, 720, 900, 1080])
    expect(css).toMatch(/\.sv-art__deal--seal \{ transition-delay: 300ms; \}/)
    expect(css).toMatch(/\.sv-art__deal--drop \{ transition-delay: 300ms; \}/)
    expect(Math.max(...delays) + 250).toBeLessThan(5000)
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
