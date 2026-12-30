import { describe, expect, it } from "vitest"
import { LANGS, PATHS } from "../../lib/landing/copy"

// What the running site answers to an AI agent, over HTTP: test/middleware.test.ts checks the rule by itself, this
// checks that Next sends it, with the headers of the stored page and of the stored Markdown merged in. No browser.

const SITE = process.env.SITE_URL
if (!SITE) throw new Error("SITE_URL is not set: start the built site (next start) and point SITE_URL at it")

const BROWSER = "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
const ask = (path: string, accept: string) => fetch(SITE + path, { headers: { accept }, redirect: "manual" })
const varyOf = (res: Response) => (res.headers.get("vary") ?? "").toLowerCase().split(/,\s*/)

describe("a landing page asked for as Markdown", () => {
  it.each(LANGS)("answers its Markdown copy, which no cache may store (%s)", async (lang) => {
    const res = await ask(PATHS[lang], "text/markdown")
    expect(res.status).toBe(200)
    expect(res.headers.get("content-type")).toBe("text/markdown; charset=utf-8")
    expect(res.headers.get("cache-control")).toBe("private, no-store")
    expect(varyOf(res)).toContain("accept")
    const text = await res.text()
    expect(text.startsWith('---\ntitle: "Serv · ')).toBe(true)
    expect(text).toBe(await (await ask(`${PATHS[lang]}.md`, "*/*")).text())
  })

  // What keeps the Markdown from a browser is that no cache may store it, not Vary: Next's page handler writes its own
  // Vary over the one of the middleware, so the HTML of `next start` does not name Accept (middleware.ts).
  it.each(LANGS)("never reaches a browser: no cache may store it, and the browser gets the public HTML right after (%s)", async (lang) => {
    const markdown = await ask(PATHS[lang], "text/markdown")
    expect(markdown.headers.get("content-type")).toMatch(/^text\/markdown/)
    expect(markdown.headers.get("cache-control")).toBe("private, no-store")
    const res = await ask(PATHS[lang], BROWSER)
    expect(res.status).toBe(200)
    expect(res.headers.get("content-type")).toMatch(/^text\/html/)
    expect(res.headers.get("cache-control")).toMatch(/s-maxage=\d+/)
    expect(res.headers.get("cache-control")).not.toMatch(/private|no-store/)
    expect(await res.text()).toContain(`<html lang="${lang}"`)
  })
})

describe("the Link header of a landing page", () => {
  it.each(LANGS)("names three files, and each answers with the type it is given (%s)", async (lang) => {
    const link = (await ask(PATHS[lang], BROWSER)).headers.get("link") ?? ""
    const files = [...link.matchAll(/<([^>]+)>; rel="[a-z]+"; type="([^"]+)"/g)].map((m) => ({ path: m[1], type: m[2] }))
    expect(files.map((file) => file.path)).toEqual(["/llms.txt", `${PATHS[lang]}.md`, "/.well-known/agent-skills/index.json"])
    for (const { path, type } of files) {
      const res = await ask(path, "*/*")
      expect(res.status, path).toBe(200)
      expect(res.headers.get("content-type")?.split(";")[0], path).toBe(type)
    }
  })
})

describe("robots.txt", () => {
  it("is served as text and names the AI crawlers", async () => {
    const res = await ask("/robots.txt", "*/*")
    expect(res.status).toBe(200)
    expect(res.headers.get("content-type")).toBe("text/plain; charset=utf-8")
    const text = await res.text()
    for (const agent of ["GPTBot", "ClaudeBot", "PerplexityBot"]) expect(text).toContain(`User-agent: ${agent}\n`)
  })
})
