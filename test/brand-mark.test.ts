import { readFileSync } from "node:fs"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import { BrandMark, MARK_PATH, MARK_VIEWBOX } from "../components/shared/brand-mark"
import { OgCard } from "../lib/landing/og-card"

// One mark, drawn once. The component, the favicon and the social card must be the same shape.
describe("the serv mark", () => {
  const icon = readFileSync("app/icon.svg", "utf8")

  it("is the same path in the page, the favicon and the social card", () => {
    expect(/<path[^>]* d="([^"]+)"/.exec(icon)?.[1]).toBe(MARK_PATH)
    expect(renderToStaticMarkup(createElement(BrandMark, { size: 24 }))).toContain(`d="${MARK_PATH}"`)
    expect(renderToStaticMarkup(createElement(OgCard, { lang: "en" }))).toContain(`d="${MARK_PATH}"`)
  })

  it("is one colour in the family's 64 x 64 box, one closed shape: an S built from three bars", () => {
    expect(MARK_VIEWBOX).toBe("0 0 64 64")
    expect(icon).toContain('viewBox="0 0 64 64"')
    expect(MARK_PATH.match(/M/g)).toHaveLength(1)
    expect(MARK_PATH.match(/Z/g)).toHaveLength(1)
    // Three bars stacked, joined at the left and then at the right: two corners per bar edge, in the box.
    const numbers = [...MARK_PATH.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]))
    expect(Math.min(...numbers)).toBeGreaterThanOrEqual(0)
    expect(Math.max(...numbers)).toBeLessThanOrEqual(64)
    // The ink of the other product marks of efolusi/efolusi, and cream for a dark device.
    expect(icon).toContain("#2C1709")
    expect(icon).toContain("#F8F4E6")
  })

  it("is decorative: the name next to it says what it is", () => {
    const markup = renderToStaticMarkup(createElement(BrandMark, { size: 20 }))
    expect(markup).toContain('aria-hidden="true"')
    expect(markup).toContain('focusable="false"')
    expect(markup).not.toContain("<title")
  })

  it("is sized by attributes, because the Content-Security-Policy allows no style attribute", () => {
    const markup = renderToStaticMarkup(createElement(BrandMark, { size: 24 }))
    expect(markup).toContain('width="24" height="24"')
    expect(markup).not.toContain("style=")
  })
})
