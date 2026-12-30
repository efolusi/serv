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

describe("robots.txt and the sitemap", () => {
  it("allow the production host, list both pages with their alternates, and keep /healthz and the built-in error page out", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "")
    vi.resetModules()
    const robots = (await import("../app/robots")).default()
    // /_global-error is the page Next builds for a crash of the root layout: it answers 200, has no
    // noindex and no lang, and is nothing a search result should show.
    expect(robots.rules).toEqual({ userAgent: "*", allow: "/", disallow: ["/healthz", "/_global-error"] })
    expect(robots.sitemap).toBe("https://serv.efolusi.com/sitemap.xml")
    const sitemap = (await import("../app/sitemap")).default()
    expect(sitemap.map((entry) => entry.url)).toEqual(["https://serv.efolusi.com/en", "https://serv.efolusi.com/id"])
    for (const entry of sitemap) {
      expect(entry.alternates?.languages).toEqual({ en: "https://serv.efolusi.com/en", id: "https://serv.efolusi.com/id", "x-default": "https://serv.efolusi.com/" })
    }
  })

  it("close every other host to crawlers, and advertise no page there", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://preview.example.test")
    vi.resetModules()
    const robots = (await import("../app/robots")).default()
    expect(robots.rules).toEqual({ userAgent: "*", disallow: "/" })
    expect(robots.sitemap).toBeUndefined()
    expect((await import("../app/sitemap")).default()).toEqual([])
  })
})
