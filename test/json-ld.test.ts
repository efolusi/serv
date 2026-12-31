import { jsonLdScript } from "@efolusi/meridian/agent"
import { createElement, type ComponentType, type ReactElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"
import EnglishLayout from "../app/(en)/layout"
import EnglishHome from "../app/(en)/en/page"
import IndonesianLayout from "../app/(id)/layout"
import IndonesianHome from "../app/(id)/id/page"
import { COPY, PATHS, type Lang } from "../lib/landing/copy"
import { haveCli, source } from "./cli-checkout"

// The structured data of the two home pages, read from the HTML each page renders inside its layout, the way
// test/csp.test.ts reads it. test/build-output.test.ts reads the same blocks from a real build.
const inside = (Layout: ComponentType<{ children: ReactNode }>, Page: () => ReactElement) =>
  renderToStaticMarkup(createElement(Layout, null, createElement(Page)))

const HOMES: Array<[Lang, string]> = [
  ["en", inside(EnglishLayout, EnglishHome)],
  ["id", inside(IndonesianLayout, IndonesianHome)],
]

/** The bodies of the JSON-LD blocks of a page. */
const blocks = (html: string) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1])

type GraphNode = Record<string, unknown> & { "@type": string }
const graphOf = (html: string) => (JSON.parse(blocks(html)[0]) as { "@graph": GraphNode[] })["@graph"]
const nodeOf = (html: string, type: string) => graphOf(html).find((node) => node["@type"] === type)

describe("the JSON-LD of the home pages", () => {
  it.each(HOMES)("is one block that parses and holds no raw < (%s)", (_lang, html) => {
    const found = blocks(html)
    expect(found).toHaveLength(1)
    expect(found[0]).not.toContain("<")
    expect(() => JSON.parse(found[0])).not.toThrow()
  })

  it.each(HOMES)("describes Serv as a free developer application for Linux under the AGPL-3.0 (%s)", (lang, html) => {
    expect(nodeOf(html, "SoftwareApplication")).toEqual({
      "@type": "SoftwareApplication",
      "@id": "https://serv.efolusi.com/#software",
      name: "Serv",
      description: COPY[lang].meta.description,
      url: `https://serv.efolusi.com${PATHS[lang]}`,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Linux",
      license: "https://github.com/sgnd/serv/blob/main/LICENSE",
      sameAs: ["https://github.com/sgnd/serv"],
      offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
      author: { "@id": "https://efolusi.com/#holder" },
      copyrightHolder: { "@id": "https://efolusi.com/#holder" },
      publisher: { "@id": "https://efolusi.com/#holder" },
    })
  })

  it.each(HOMES)("has no softwareVersion while serv has no release tag (%s)", (_lang, html) => {
    // The standard asks for the newest release tag. A tagged release is Coming soon on the page; the version
    // comes with it, read from that tag.
    expect(blocks(html)[0]).not.toContain("softwareVersion")
    expect(COPY.en.limits.items.find((item) => item.title === "A tagged release and an installer")?.soon).toBe(true)
  })

  it.each(HOMES)("ties the site to the company and the command line to the person who holds it (%s)", (_lang, html) => {
    expect(graphOf(html).map((node) => node["@type"])).toEqual(["Organization", "WebSite", "SoftwareApplication", "Person"])
    expect(nodeOf(html, "Organization")).toEqual({
      "@type": "Organization",
      "@id": "https://efolusi.com/#organization",
      name: "Efolusi",
      legalName: "PT Efolusi Dunia Teknologi",
      url: "https://efolusi.com",
    })
    expect(nodeOf(html, "WebSite")).toMatchObject({ url: "https://serv.efolusi.com", name: "Serv", publisher: { "@id": "https://efolusi.com/#organization" } })
    expect(nodeOf(html, "Person")).toEqual({ "@type": "Person", "@id": "https://efolusi.com/#holder", name: "Sugeng Agung Suganda" })
  })

  it("leaves the inline scripts of the page as they were: the block is data, not a script that runs", () => {
    for (const [, html] of HOMES) {
      const tags = [...html.matchAll(/<script\b([^>]*)>/g)].map((m) => m[1])
      expect(tags.filter((attrs) => attrs !== "")).toEqual([' type="application/ld+json"'])
    }
  })
})

describe("the JSON of a script element", () => {
  it("escapes a closing script tag in a text, and still parses to the same text", () => {
    const json = jsonLdScript({ name: "a</script><script>alert(1)</script>b" })
    expect(json).toBe('{"name":"a\\u003c/script>\\u003cscript>alert(1)\\u003c/script>b"}')
    expect(json).not.toContain("<")
    expect(JSON.parse(json)).toEqual({ name: "a</script><script>alert(1)</script>b" })
  })
})

const run = haveCli ? describe : describe.skip

run("the operating system against sgnd/serv at the checked commit", () => {
  it("is the one the README says CI builds and tests on", () => {
    expect(source("README.md")).toContain("CI builds and tests it on Linux (amd64 and arm64).")
  })
})
