import { NextRequest } from "next/server"
import { describe, expect, it } from "vitest"
import { config, middleware } from "../middleware"

// The language rule (Meridian's guidelines/language.md, pattern A): the cookie, then the browser language, then the
// country, then English. Only a reader whose choice is Indonesian leaves `/`, by a 307 no shared cache keeps.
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

function expectEnglishStays(res: Response) {
  expect(res.status).toBe(200)
  expect(res.headers.get("location")).toBeNull()
  expect(res.headers.get("vary")).toBe("Cookie, Accept-Language")
  expect(res.headers.get("cache-control")).toBe("private, no-cache")
}

describe("the root language rule", () => {
  it("1. takes the stored choice first, over the browser and the country", () => {
    expectGuessedRedirect(visit("/", { cookie: "lang=id", ...EN_BROWSER, "cf-ipcountry": "US" }), "/id")
    const res = visit("/", { cookie: "lang=en", ...ID_BROWSER, "cf-ipcountry": "ID" })
    expectEnglishStays(res)
    // The choice is stored already: nothing to write.
    expect(res.headers.get("set-cookie")).toBeNull()
  })

  it("2. then the browser language, over the country", () => {
    expectGuessedRedirect(visit("/", { ...ID_BROWSER, "cf-ipcountry": "US" }), "/id")
  })

  it("keeps an English browser from Indonesia on English", () => {
    const res = visit("/", { ...EN_BROWSER, "cf-ipcountry": "ID" })
    expectEnglishStays(res)
    expect(res.headers.get("set-cookie")).toMatch(/^lang=en;/)
  })

  it("3. then the country, when the browser names no language the site offers", () => {
    expectGuessedRedirect(visit("/", { "accept-language": "fr-FR,fr;q=0.9", "cf-ipcountry": "ID" }), "/id")
    expectGuessedRedirect(visit("/", { "cf-ipcountry": "ID" }), "/id")
  })

  it("4. else English", () => {
    expectEnglishStays(visit("/"))
    expectEnglishStays(visit("/", { "accept-language": "fr-FR", "cf-ipcountry": "FR" }))
  })

  it("ignores a cookie value the site does not offer", () => {
    expectEnglishStays(visit("/", { cookie: "lang=fr", "cf-ipcountry": "US" }))
  })

  it("keeps the page when it sends an Indonesian reader to /id", () => {
    expectGuessedRedirect(visit("/pricing", { cookie: "lang=id" }), "/id/pricing")
  })
})

describe("a page in a language", () => {
  it("stores id when an Indonesian page is read", () => {
    for (const path of ["/id", "/id/pricing"]) {
      const res = visit(path, EN_BROWSER)
      expect(res.status).toBe(200)
      expect(res.headers.get("set-cookie")).toMatch(/^lang=id; Path=\/; Max-Age=31536000; SameSite=Lax/)
    }
  })

  it("moves /en for good to the page without it, stores en, and is not kept by a cache", () => {
    for (const [from, to] of [["/en", "/"], ["/en/pricing", "/pricing"]]) {
      const res = visit(from, { cookie: "lang=id" })
      expect(res.status).toBe(308)
      expect(new URL(res.headers.get("location") ?? "").pathname).toBe(to)
      expect(res.headers.get("cache-control")).toBe("private, no-store")
      expect(res.headers.get("set-cookie")).toMatch(/^lang=en;/)
    }
  })
})

describe("the paths the rule reads", () => {
  const matcher = new RegExp(`^${config.matcher[0]}$`)
  it("covers pages, and leaves Next's files, files with an extension and /healthz alone", () => {
    for (const path of ["/", "/id", "/en", "/en/pricing", "/pricing"]) expect(matcher.test(path), path).toBe(true)
    for (const path of ["/_next/static/x.js", "/robots.txt", "/llms.txt", "/og/en.png", "/icon.svg", "/healthz"])
      expect(matcher.test(path), path).toBe(false)
  })
})
