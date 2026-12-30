import { afterEach, describe, expect, it, vi } from "vitest"
import { COPY, LANGS, PATHS } from "../lib/landing/copy"
import { landingMetadata, siteMetadata } from "../lib/landing/metadata"

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe("the metadata of a landing page", () => {
  it.each(LANGS)("has its own title, description, canonical address and Open Graph (%s)", (lang) => {
    const meta = landingMetadata(lang)
    const c = COPY[lang]
    expect(meta.title).toEqual({ absolute: c.meta.title })
    expect(meta.description).toBe(c.meta.description)
    expect(meta.alternates?.canonical).toBe(PATHS[lang])
    expect(meta.openGraph).toMatchObject({ type: "website", locale: c.ogLocale, url: PATHS[lang], siteName: "Serv", title: c.meta.title })
    expect(meta.twitter).toMatchObject({ card: "summary_large_image", title: c.meta.title })
  })

  it("lists both languages and a default as alternates, the same on both pages", () => {
    for (const lang of LANGS) {
      expect(landingMetadata(lang).alternates?.languages).toEqual({ en: "/en", id: "/id", "x-default": "/" })
    }
  })

  it("is not the same in both languages: each page names itself, not the other", () => {
    expect(landingMetadata("en").alternates?.canonical).not.toBe(landingMetadata("id").alternates?.canonical)
    expect(landingMetadata("en").openGraph?.locale).toBe("en_US")
    expect(landingMetadata("id").openGraph?.locale).toBe("id_ID")
  })

  it("keeps a description of a length a search result shows", () => {
    for (const lang of LANGS) {
      expect(COPY[lang].meta.description.length).toBeLessThanOrEqual(165)
      expect(COPY[lang].meta.title.length).toBeLessThanOrEqual(70)
    }
  })

  it("sets the icons, the Apple icon included, which a file convention alone would lose", () => {
    const meta = siteMetadata("id")
    expect(meta.icons).toEqual({ icon: "/icon.svg", apple: "/apple-icon.png" })
    expect(String(meta.metadataBase)).toBe("https://serv.efolusi.com/")
  })
})

/** The groups of a robots.txt: the lines after each `User-agent`, by its name. */
function groupsOf(text: string): Record<string, string[]> {
  return Object.fromEntries(
    text
      .split("\n\n")
      .filter((block) => block.startsWith("User-agent: "))
      .map((block) => {
        const [agent, ...rules] = block.trim().split("\n")
        return [agent.replace("User-agent: ", ""), rules]
      }),
  )
}

describe("robots.txt and the sitemap", () => {
  it("allow the production host, list both pages with their alternates, and keep /healthz and the built-in error page out", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "")
    vi.resetModules()
    const res = (await import("../app/robots.txt/route")).GET()
    expect(res.status).toBe(200)
    expect(res.headers.get("content-type")).toBe("text/plain; charset=utf-8")
    const robots = await res.text()
    // /_global-error is the page Next builds for a crash of the root layout: it answers 200, has no
    // noindex and no lang, and is nothing a search result should show.
    const rules = ["Content-Signal: search=yes, ai-input=yes, ai-train=yes", "Allow: /", "Disallow: /healthz", "Disallow: /_global-error"]
    const groups = groupsOf(robots)
    // A crawler with a group of its own reads only that group, so each one repeats the paths that are not pages.
    for (const agent of ["*", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended", "CCBot"]) {
      expect(groups[agent], agent).toEqual(rules)
    }
    for (const [agent, lines] of Object.entries(groups)) expect(lines, agent).toEqual(rules)
    expect(robots.match(/^Sitemap: .*$/gm)).toEqual(["Sitemap: https://serv.efolusi.com/sitemap.xml"])
    const sitemap = (await import("../app/sitemap")).default()
    expect(sitemap.map((entry) => entry.url)).toEqual(["https://serv.efolusi.com/en", "https://serv.efolusi.com/id"])
    for (const entry of sitemap) {
      expect(entry.alternates?.languages).toEqual({ en: "https://serv.efolusi.com/en", id: "https://serv.efolusi.com/id", "x-default": "https://serv.efolusi.com/" })
    }
  })

  it("close every other host to crawlers, and advertise no page there", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://preview.example.test")
    vi.resetModules()
    expect(await (await import("../app/robots.txt/route")).GET().text()).toBe("User-agent: *\nDisallow: /\n")
    expect((await import("../app/sitemap")).default()).toEqual([])
  })
})
