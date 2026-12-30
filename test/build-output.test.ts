import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { CONTENT_SECURITY_POLICY as CSP, SECURITY_HEADERS } from "../next.config.mjs"
import { THEME_SCRIPT } from "../lib/theme"
import { cssViolations, parsePolicy, violations } from "./csp-support"

/**
 * Checks a real build, not the source: `pnpm run check:build` points SERV_BUILD_DIR at the output of
 * `next build` (`.next`, the default) or of the Worker build (`.open-next`, after
 * `opennextjs-cloudflare build`). Without SERV_BUILD_DIR these tests are skipped, because a plain
 * `pnpm test` runs before there is a build. CI sets it after its build, so there they do run; a
 * directory that is set and empty is a failure, not a skip.
 *
 * It answers what the unit tests cannot: the headers of next.config.mjs reached the build's routes
 * manifest; every page Next emitted (with the scripts and links Next adds) stays inside the policy;
 * no inline script is anything but Next's page data or the theme script; and no page except
 * /healthz is rendered on demand.
 */
const DIR = process.env.SERV_BUILD_DIR

const ROUTES = [
  "/.well-known/agent-skills/index.json",
  "/.well-known/agent-skills/serv/SKILL.md",
  "/_global-error",
  "/_not-found",
  "/apple-icon.png",
  "/en",
  "/en.md",
  "/icon.svg",
  "/id",
  "/id.md",
  "/llms-full.txt",
  "/llms.txt",
  "/og/en.png",
  "/og/id.png",
  "/robots.txt",
  "/sitemap.xml",
]
// Next 16 adds a synthetic /_global-error page to every build, made from its own default (inline styles
// and all), whatever app/global-error.tsx says: it is the framework's internal fallback for a 500 and
// is not an address of the site. It is left out of the pages that are held to the policy, and its own
// test below says what it is, so a build in which it becomes ours is held to the policy too.
const FRAMEWORK_PAGE = "/_global-error"
const PAGES = ROUTES.filter((route) => !/\.\w+$/.test(route) && route !== FRAMEWORK_PAGE)

describe.skipIf(!DIR)("the build output", () => {
  const dir = DIR ?? ""
  const worker = existsSync(join(dir, "server-functions"))
  const nextDir = worker ? join(dir, "server-functions/default/.next") : dir
  const json = (name: string) => JSON.parse(readFileSync(join(nextDir, name), "utf8"))

  const buildId = () => readFileSync(join(nextDir, "BUILD_ID"), "utf8").trim()
  const pageName = (route: string) => (route === "/" ? "index" : route.slice(1))
  const pageHtml = (route: string) => {
    if (!worker) return readFileSync(join(dir, "server/app", `${pageName(route)}.html`), "utf8")
    // Since Next 16.3.8 the Worker build keys a page by the route that renders it:
    // cache/<build>/route-cache/APP_PAGE/<sha256 of that route>/$/<page>.cache. Exactly one entry per page.
    const root = join(dir, "cache", buildId(), "route-cache/APP_PAGE")
    const entries = readdirSync(root)
      .map((owner) => join(root, owner, "$", `${pageName(route)}.cache`))
      .filter((file) => existsSync(file))
    expect(entries, `the cache entries of ${route}`).toHaveLength(1)
    return (JSON.parse(readFileSync(entries[0], "utf8")) as { html: string }).html
  }
  const chunksDir = worker ? join(dir, "assets/_next/static/chunks") : join(dir, "static/chunks")
  const mediaDir = worker ? join(dir, "assets/_next/static/media") : join(dir, "static/media")

  it("is a build that exists", () => {
    expect(existsSync(join(nextDir, "routes-manifest.json")), `no build in ${dir}`).toBe(true)
  })

  it("carries the security headers of next.config.mjs on every path", () => {
    const rules = json("routes-manifest.json").headers as Array<{ source: string; headers: Array<{ key: string; value: string }> }>
    expect(rules).toHaveLength(1)
    expect(rules[0].source).toBe("/:path*")
    expect(rules[0].headers).toEqual(SECURITY_HEADERS)
    const header = (key: string) => rules[0].headers.find((h) => h.key === key)?.value
    // Read again from the build, not from the constant: what the Worker will send.
    const policy = parsePolicy(header("Content-Security-Policy") ?? "")
    expect(policy.get("default-src")).toEqual(["'self'"])
    expect(policy.get("script-src-attr")).toEqual(["'none'"])
    expect(policy.get("style-src")).toEqual(["'self'"])
    expect(policy.get("frame-ancestors")).toEqual(["'none'"])
    expect(header("Content-Security-Policy")).not.toMatch(/unsafe-eval|\*/)
    expect(header("Strict-Transport-Security")).toMatch(/^max-age=\d{8,}; includeSubDomains$/)
    expect(header("X-Content-Type-Options")).toBe("nosniff")
    expect(header("X-Frame-Options")).toBe("DENY")
  })

  it("prerenders every page and file route, and renders only /healthz on demand", () => {
    const prerender = json("prerender-manifest.json")
    expect(Object.keys(prerender.routes).sort()).toEqual([...ROUTES].sort())
    expect(prerender.dynamicRoutes).toEqual({})
    const appRoutes = Object.values(json("app-path-routes-manifest.json")) as string[]
    expect(appRoutes.filter((route) => !(route in prerender.routes)).sort()).toEqual(["/healthz"])
  })

  it.each(PAGES)("%s needs nothing the policy forbids, with what Next added to it", (route) => {
    const html = pageHtml(route)
    expect(html.length).toBeGreaterThan(1000)
    expect(violations(html, CSP)).toEqual([])
    expect(html).not.toMatch(/<style\b/)
    expect(html).not.toMatch(/<[a-z][^>]*\sstyle="/)
  })

  it.each(PAGES)("%s has inline scripts that are Next's page data or the theme script, and nothing else", (route) => {
    // This is what 'unsafe-inline' in script-src is for. Another kind of inline script
    // (a tag, a tracker) would be new and needs a decision, so it fails here.
    const scripts = [...pageHtml(route).matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1])
    expect(scripts.length).toBeGreaterThan(0)
    for (const body of scripts) {
      const isData = /^\(?self\.__next_f(=self\.__next_f\|\|\[\]\))?\.push\(/.test(body.slice(0, 60))
      expect(isData || body === THEME_SCRIPT, body.slice(0, 80)).toBe(true)
    }
  })

  it.each(["/en", "/id"])("%s carries one JSON-LD block with the SoftwareApplication of Serv", (route) => {
    const found = [...pageHtml(route).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1])
    expect(found).toHaveLength(1)
    expect(found[0]).not.toContain("<")
    const graph = (JSON.parse(found[0]) as { "@graph": Array<Record<string, unknown>> })["@graph"]
    expect(graph.find((node) => node["@type"] === "SoftwareApplication")).toMatchObject({
      name: "Serv",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Linux",
      offers: { "@type": "Offer", price: "0" },
    })
  })

  // The answers of the agent routes as the Next build stored them (server/app/<route>.body and .meta). The Worker
  // build keeps them in its own cache layout; there the prerender list above is what is checked.
  it.skipIf(worker).each([
    ["/robots.txt", "text/plain; charset=utf-8", "User-agent: *\nContent-Signal: "],
    ["/llms.txt", "text/plain; charset=utf-8", "# Serv\n\n> "],
    ["/llms-full.txt", "text/plain; charset=utf-8", "# Serv\n\n> "],
    ["/en.md", "text/markdown; charset=utf-8", '---\ntitle: "Serv · Run apps'],
    ["/id.md", "text/markdown; charset=utf-8", '---\ntitle: "Serv · Jalankan aplikasi'],
    ["/.well-known/agent-skills/index.json", "application/json", '{"$schema":"https://schemas.agentskills.io/discovery/0.2.0/schema.json"'],
    ["/.well-known/agent-skills/serv/SKILL.md", "text/markdown; charset=utf-8", "---\nname: serv\n"],
  ])("stored %s with its content type and its text", (route, type, start) => {
    const meta = JSON.parse(readFileSync(join(dir, "server/app", `${route.slice(1)}.meta`), "utf8")) as { status?: number; headers: Record<string, string> }
    expect(meta.status ?? 200).toBe(200)
    expect(meta.headers["content-type"]).toBe(type)
    expect(readFileSync(join(dir, "server/app", `${route.slice(1)}.body`), "utf8").startsWith(start)).toBe(true)
  })

  // The middleware sets the Link header of a landing page, and on the Worker it takes the place of one the build stored
  // (React writes font and style preloads there). So the build must store none, or the page would lose them.
  it.skipIf(worker).each(["/en", "/id"])("stored no Link header with %s, which the one for AI agents would replace", (route) => {
    const meta = JSON.parse(readFileSync(join(dir, "server/app", `${route.slice(1)}.meta`), "utf8")) as { headers?: Record<string, string> }
    expect(Object.keys(meta.headers ?? {}).map((key) => key.toLowerCase())).not.toContain("link")
  })

  it("has a /_global-error that is Next's own default page, or else ours and inside the policy", () => {
    const html = pageHtml(FRAMEWORK_PAGE)
    if (html.includes("sv-ge")) expect(violations(html, CSP)).toEqual([])
    else expect(html).toContain("This page couldn’t load")
  })

  it("has stylesheets that load only the five fonts of the site, from the site", () => {
    const files = readdirSync(chunksDir).filter((f) => f.endsWith(".css"))
    expect(files.length).toBeGreaterThan(0)
    const urls: string[] = []
    for (const file of files) {
      const css = readFileSync(join(chunksDir, file), "utf8")
      expect(cssViolations(css, CSP, file)).toEqual([])
      urls.push(...[...css.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]))
    }
    expect(urls.length).toBe(5)
    for (const url of urls) expect(url).toMatch(/^\.\.\/media\/[\w.-]+\.woff2$/)
    expect(readdirSync(mediaDir).filter((f) => f.endsWith(".woff2"))).toHaveLength(5)
  })
})
