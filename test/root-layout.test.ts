import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { themeInitScript } from "@efolusi/meridian/theme"
import { describe, expect, it } from "vitest"
import EnglishLayout, { metadata as englishMetadata } from "../app/(en)/layout"
import IndonesianLayout, { metadata as indonesianMetadata } from "../app/(id)/layout"
import GlobalNotFound from "../app/global-not-found"
import { COPY } from "../lib/landing/copy"
import { THEME_SCRIPT } from "../lib/theme"

// The site has two root layouts, one per language, so every page is prerendered with
// the right <html lang> and none needs a request to find it out. A page belongs to a
// layout by its folder: app/(en) and app/(id).
const render = (Layout: typeof EnglishLayout) =>
  renderToStaticMarkup(createElement(Layout, null, createElement("main", { id: "main" }, "x")))

describe("the root layouts", () => {
  it("write lang=en for the English layout", () => {
    expect(render(EnglishLayout)).toMatch(/^<html lang="en"[ >]/)
  })

  it("write lang=id for the Indonesian layout", () => {
    expect(render(IndonesianLayout)).toMatch(/^<html lang="id"[ >]/)
  })

  it("leave the skip link to the header, so a page has one", () => {
    // Meridian's SiteHeader brings the skip link; the layout adds none of its own.
    expect(render(EnglishLayout)).not.toContain("Skip to content")
    expect(render(IndonesianLayout)).not.toContain("Lewati ke konten")
  })

  it("describe the site in the language of the layout", () => {
    expect(englishMetadata.description).toBe(COPY.en.meta.description)
    expect(indonesianMetadata.description).toBe(COPY.id.meta.description)
  })

  it("write the 404 as a whole English document with the header's skip link", () => {
    const markup = renderToStaticMarkup(createElement(GlobalNotFound))
    expect(markup).toMatch(/^<html lang="en"[ >]/)
    expect(markup.match(new RegExp(COPY.en.header.skipLabel, "g"))).toHaveLength(1)
    expect(markup).toContain('<main id="main"')
  })

  it("set the theme before the first paint, with Meridian's script, first in the body", () => {
    for (const Layout of [EnglishLayout, IndonesianLayout]) {
      const markup = render(Layout)
      expect(markup).toMatch(/<body[^>]*><script>/)
      expect(markup).toContain(THEME_SCRIPT.slice(0, 40))
    }
  })
})

describe("the theme script", () => {
  it("is Meridian's, so it reads the choice the header's theme button writes", () => {
    expect(THEME_SCRIPT).toBe(themeInitScript())
    expect(THEME_SCRIPT).toContain("efolusi-theme")
  })
})
