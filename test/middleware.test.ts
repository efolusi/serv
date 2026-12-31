import { NextRequest } from "next/server"
import { describe, expect, it } from "vitest"
import { DOCS_URL } from "../lib/addresses"
import { config, middleware } from "../middleware"

// The language rule (Meridian's guidelines/language.md, URL scheme B): `/en/*` and `/id/*` are fixed pages, `/` picks
// one of them by the cookie, then the browser language, then the country, then English, and an old English address
// without a prefix moves for good to `/en/*`.
function visit(path: string, headers: Record<string, string> = {}) {
  return middleware(new NextRequest(new URL(path, "https://serv.efolusi.com"), { headers }))
}

const ID_BROWSER = { "accept-language": "id-ID,id;q=0.9,en;q=0.5" }
const EN_BROWSER = { "accept-language": "en-US,en;q=0.9" }

function expectGuessedRedirect(res: Response, to: string) {
  expect(res.status).toBe(307)
  expect(new URL(res.headers.get("location") ?? "").pathname).toBe(to)
  expect(res.headers.get("cache-control")).toBe("private, no-store")
  expect(res.headers.get("vary")).toBe("Cookie, Accept-Language")
}

describe("the picker at /", () => {
  it("1. takes the stored choice first, over the browser and the country", () => {
    expectGuessedRedirect(visit("/", { cookie: "lang=id", ...EN_BROWSER, "cf-ipcountry": "US" }), "/id")
    expectGuessedRedirect(visit("/", { cookie: "lang=en", ...ID_BROWSER, "cf-ipcountry": "ID" }), "/en")
  })

  it("2. then the browser language, over the country", () => {
    expectGuessedRedirect(visit("/", { ...ID_BROWSER, "cf-ipcountry": "US" }), "/id")
    expectGuessedRedirect(visit("/", { ...EN_BROWSER, "cf-ipcountry": "ID" }), "/en")
  })

  it("3. then the country, when the browser names no language the site offers", () => {
    expectGuessedRedirect(visit("/", { "accept-language": "fr-FR,fr;q=0.9", "cf-ipcountry": "ID" }), "/id")
    expectGuessedRedirect(visit("/", { "cf-ipcountry": "ID" }), "/id")
  })

  it("4. else English", () => {
    expectGuessedRedirect(visit("/"), "/en")
    expectGuessedRedirect(visit("/", { "accept-language": "fr-FR", "cf-ipcountry": "FR" }), "/en")
  })

  it("ignores a cookie value the site does not offer", () => {
    expectGuessedRedirect(visit("/", { cookie: "lang=fr", "cf-ipcountry": "US" }), "/en")
  })
})

describe("a page in a language", () => {
  it("is fixed: never redirected by the visitor's cookie, browser or country", () => {
    const others = { cookie: "lang=en", ...EN_BROWSER, "cf-ipcountry": "US" }
    for (const [path, against] of [
      ["/en", { cookie: "lang=id", ...ID_BROWSER, "cf-ipcountry": "ID" }],
      ["/en/no-such-page", { cookie: "lang=id" }],
      ["/id", others],
      ["/id/no-such-page", others],
    ] as const) {
      const res = visit(path, against)
      expect(res.status, path).toBe(200)
      expect(res.headers.get("location"), path).toBeNull()
    }
  })

  it("sets no cookie, since a shared cache keeps the page for every reader", () => {
    for (const path of ["/en", "/id", "/id/no-such-page"]) expect(visit(path).headers.get("set-cookie"), path).toBeNull()
  })
})

describe("a landing page for an AI agent", () => {
  const BROWSER = "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
  const varyOf = (res: Response) => (res.headers.get("vary") ?? "").split(", ")

  it("answers its Markdown copy when Accept ranks text/markdown first, and lets no cache store it", () => {
    for (const path of ["/en", "/id"]) {
      for (const accept of ["text/markdown", "text/markdown, text/html;q=0.9, */*;q=0.1"]) {
        const res = visit(path, { accept })
        expect(res.headers.get("x-middleware-rewrite"), `${path} ${accept}`).toBe(`https://serv.efolusi.com${path}.md`)
        expect(res.headers.get("cache-control"), path).toBe("private, no-store")
        expect(varyOf(res), path).toContain("Accept")
      }
    }
  })

  it("answers the page to a browser, to a client with no choice and to one that ranks HTML first", () => {
    for (const path of ["/en", "/id"]) {
      for (const headers of [{ accept: BROWSER }, { accept: "*/*" }, {}, { accept: "text/html, text/markdown;q=0.5" }] as Record<string, string>[]) {
        const res = visit(path, headers)
        expect(res.headers.get("x-middleware-rewrite"), `${path} ${headers.accept}`).toBeNull()
        // The page stays cached publicly: the rule adds no Cache-Control of its own.
        expect(res.headers.get("cache-control"), path).toBeNull()
        expect(varyOf(res), path).toContain("Accept")
      }
    }
  })

  it("keeps the headers Next varies a page by, which this Vary replaces on the Worker", () => {
    for (const accept of [BROWSER, "text/markdown"]) {
      expect(varyOf(visit("/en", { accept }))).toEqual(["RSC", "Next-Router-State-Tree", "Next-Router-Prefetch", "Next-Router-Segment-Prefetch", "Next-Url", "Accept"])
    }
  })

  it("names llms.txt, the Markdown copy and the skills index in the Link header of the page", () => {
    for (const path of ["/en", "/id"]) {
      expect(visit(path, { accept: BROWSER }).headers.get("link"), path).toBe(
        `</llms.txt>; rel="describedby"; type="text/plain", <${path}.md>; rel="alternate"; type="text/markdown", </.well-known/agent-skills/index.json>; rel="describedby"; type="application/json"`,
      )
    }
  })

  it("leaves a page that is not there alone: it has no Markdown copy", () => {
    const res = visit("/en/no-such-page", { accept: "text/markdown" })
    expect(res.headers.get("x-middleware-rewrite")).toBeNull()
    expect(res.headers.get("link")).toBeNull()
  })
})

describe("an old English address without a prefix", () => {
  it("moves for good to the same page under /en, whatever the visitor's language", () => {
    for (const [from, to] of [["/no-such-page", "/en/no-such-page"], ["/a/b", "/en/a/b"]]) {
      const res = visit(from, { cookie: "lang=id", ...ID_BROWSER })
      expect(res.status, from).toBe(308)
      expect(new URL(res.headers.get("location") ?? "").pathname, from).toBe(to)
      expect(res.headers.get("set-cookie"), from).toBeNull()
    }
  })

  it("keeps the query", () => {
    const res = visit("/old?x=1")
    expect(res.headers.get("location")).toBe("https://serv.efolusi.com/en/old?x=1")
  })
})

describe("the short addresses", () => {
  it("sends /docs, in any language, to the README the header's Docs link opens", () => {
    for (const path of ["/docs", "/en/docs", "/id/docs", "/docs/"]) {
      const res = visit(path, { cookie: "lang=id" })
      expect(res.status, path).toBe(308)
      expect(res.headers.get("location"), path).toBe(DOCS_URL)
    }
  })

  it("sends /pricing to the Pricing section of the page in its language, English when bare", () => {
    for (const [path, to] of [
      ["/pricing", "https://serv.efolusi.com/en#pricing"],
      ["/en/pricing", "https://serv.efolusi.com/en#pricing"],
      ["/id/pricing", "https://serv.efolusi.com/id#pricing"],
    ]) {
      const res = visit(path, { cookie: "lang=id", ...ID_BROWSER })
      expect(res.status, path).toBe(308)
      expect(res.headers.get("location"), path).toBe(to)
    }
  })
})

describe("the paths the rule reads", () => {
  const matcher = new RegExp(`^${config.matcher[0]}$`)
  it("covers pages, and leaves Next's files, files with an extension and /healthz alone", () => {
    for (const path of ["/", "/id", "/en", "/en/pricing", "/pricing"]) expect(matcher.test(path), path).toBe(true)
    for (const path of ["/_next/static/x.js", "/_not-found", "/robots.txt", "/llms.txt", "/en.md", "/id.md", "/og/en.png", "/icon.svg", "/healthz"])
      expect(matcher.test(path), path).toBe(false)
  })
})
