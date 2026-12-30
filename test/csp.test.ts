import { readFileSync } from "node:fs"
import { createElement, type ComponentType, type ReactElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import EnglishLayout from "../app/(en)/layout"
import EnglishHome from "../app/(en)/en/page"
import IndonesianLayout from "../app/(id)/layout"
import IndonesianHome from "../app/(id)/id/page"
import GlobalError from "../app/global-error"
import GlobalNotFound from "../app/global-not-found"
import { CONTENT_SECURITY_POLICY as CSP } from "../next.config.mjs"
import { THEME_SCRIPT } from "../lib/theme"
import { cssViolations, violations } from "./csp-support"

// The pages are written under the Content-Security-Policy in next.config.mjs. These tests render every
// page of the site, inside its layout, and fail when a page would need something that policy forbids:
// a script, style, font or image from another origin, an inline style, an inline event handler, a
// frame, a plugin, a form sent elsewhere. Next adds its own scripts and links at build time; those are
// read from a real build by `pnpm run check:build` (test/build-output.test.ts).
const inside = (Layout: ComponentType<{ children: ReactNode }>, Page: () => ReactElement) =>
  renderToStaticMarkup(createElement(Layout, null, createElement(Page)))

const PAGES: Array<[string, string]> = [
  ["/en", inside(EnglishLayout, EnglishHome)],
  ["/id", inside(IndonesianLayout, IndonesianHome)],
  ["the 404", renderToStaticMarkup(createElement(GlobalNotFound))],
  ["the error page of the root layout", renderToStaticMarkup(createElement(GlobalError, { error: new Error("x"), reset: () => {} }))],
]

describe("the pages under the policy", () => {
  it.each(PAGES)("%s needs nothing the policy forbids", (_path, html) => {
    expect(html.length).toBeGreaterThan(200)
    expect(violations(html, CSP)).toEqual([])
  })

  it("covers both languages, the 404 and the error page of the root layout", () => {
    expect(PAGES).toHaveLength(4)
  })

  it("has inline scripts that are the theme script and nothing else", () => {
    // This is what 'unsafe-inline' in script-src is for, besides Next's page data (read from the build).
    // Another kind of inline script (a tag, a tracker) would be new and needs a decision, so it fails here.
    for (const [path, html] of PAGES.slice(0, 3)) {
      const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1])
      expect(scripts, path).toEqual([THEME_SCRIPT])
    }
  })

  it("has no style attribute and no <style> element on any page, which style-src 'self' would refuse", () => {
    for (const [path, html] of PAGES) {
      expect(html, path).not.toMatch(/<style\b/)
      expect(html, path).not.toMatch(/<[a-z][^>]*\sstyle="/)
    }
  })

  it("has stylesheets that load nothing from another origin and no font or image from anywhere but the site", () => {
    for (const file of ["components/features/landing/landing.css", "app/global-error.css", "app/globals.css"]) {
      expect(cssViolations(readFileSync(file, "utf8"), CSP, file), file).toEqual([])
    }
  })
})

describe("the checker, which must be able to fail", () => {
  // Each case is a page that would break the real policy, with the one directive that says no.
  const BAD: Array<[string, string, string]> = [
    ["a script from another origin", '<script src="https://cdn.example.com/a.js"></script>', "script-src: <script src> https://cdn.example.com/a.js"],
    ["a script from a look-alike of the analytics host", '<script src="https://static.cloudflareinsights.com.evil.example/b.js"></script>', "script-src"],
    ["a script over plain http", '<script src="http://static.cloudflareinsights.com/beacon.js"></script>', "script-src"],
    ["a stylesheet from another origin", '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree"/>', "style-src"],
    ["a font preloaded from another origin", '<link rel="preload" as="font" href="https://fonts.gstatic.com/x.woff2"/>', "font-src"],
    ["an image from another origin", '<img src="https://img.example.com/a.png" alt=""/>', "img-src"],
    ["an image as a data: URI", '<img src="data:image/png;base64,AAAA" alt=""/>', "img-src"],
    ["a favicon from another origin", '<link rel="icon" href="https://img.example.com/i.svg"/>', "img-src"],
    ["an inline style attribute", '<p style="color:red">x</p>', "style-src-attr"],
    ["an inline <style> element", "<style>p{color:red}</style>", "style-src: inline <style>"],
    ["an inline event handler", '<button onclick="go()">x</button>', "script-src-attr"],
    ["a frame", '<iframe src="https://video.example.com/embed"></iframe>', "frame-src"],
    ["a plugin", '<object data="https://x.example.com/a.swf"></object>', "object-src"],
    ["a form sent to another origin", '<form action="https://collect.example.com/post"></form>', "form-action"],
    ["a changed base address", '<base href="https://evil.example.com/"/>', "base-uri"],
  ]

  it.each(BAD)("reports %s", (_what, html, expected) => {
    const found = violations(html, CSP)
    expect(found.length, html).toBeGreaterThan(0)
    expect(found.join("\n")).toContain(expected)
  })

  it("reports the same things against a page the policy would let through if it were looser", () => {
    const html = '<script src="https://cdn.example.com/a.js"></script><p style="color:red">x</p>'
    expect(violations(html, `${CSP}; script-src https://cdn.example.com`)).toEqual(["style-src-attr: a style attribute"])
  })

  it("lets through what the site really loads: its own files, inline data scripts, the analytics beacon", () => {
    const html = [
      '<link rel="stylesheet" href="/_next/static/css/a.css"/>',
      '<link rel="preload" as="font" href="/_next/static/media/a.woff2"/>',
      '<link rel="icon" href="/icon.svg?x" type="image/svg+xml"/>',
      '<script src="/_next/static/chunks/a.js" async=""></script>',
      '<script>self.__next_f.push([1,"x"])</script>',
      '<script src="https://static.cloudflareinsights.com/beacon.min.js"></script>',
      '<a href="https://github.com/sgnd/serv">code</a>',
    ].join("")
    expect(violations(html, CSP)).toEqual([])
  })

  it("refuses an inline script when the policy has no unsafe-inline", () => {
    expect(violations("<script>run()</script>", "default-src 'self'; script-src 'self'")).toEqual(["script-src: inline <script>"])
  })

  it("checks CSS: an @import, a remote font and a remote or data: image are reported", () => {
    const css = [
      '@import "https://fonts.googleapis.com/css2";',
      "@font-face{font-family:A;src:url(https://fonts.gstatic.com/a.woff2)}",
      ".a{background:url(https://img.example.com/a.png)}",
      ".b{mask:url(data:image/svg+xml;base64,AAAA)}",
      "@font-face{font-family:B;src:url(/_next/static/media/b.woff2)}",
    ].join("\n")
    expect(cssViolations(css, CSP)).toEqual([
      "css: @import https://fonts.googleapis.com/css2 is not allowed by style-src",
      "css: font https://fonts.gstatic.com/a.woff2 is not allowed by font-src",
      "css: https://img.example.com/a.png is not allowed by img-src",
      "css: data:image/svg+xml;base64,AAAA is not allowed by img-src",
    ])
  })
})
