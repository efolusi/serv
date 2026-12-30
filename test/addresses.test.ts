import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import { LandingPage } from "../components/features/landing/landing-page"
import * as addresses from "../lib/addresses"
import { COPY, LANGS } from "../lib/landing/copy"
import { leaves } from "./support"

// Every link of the page goes to a host that exists. A host is on this list only after it was asked
// for and answered on 2026-12-19: every github.com address of lib/addresses.ts answered 200, and so did
// efolusi.com/en/terms, /id/terms, /en/privacy and /id/privacy (efolusi.com itself answered 307 to its
// language page); serv.efolusi.com is this site and has no record until its first deploy. A new host
// is a decision: add it here with the check.
const HOSTS = new Set([
  "serv.efolusi.com", // this site
  "efolusi.com", // the company, the terms and the privacy policy
  "github.com", // the source, the issues, the licence, the docs, the agent skill, Foundry (answered 200 on 2026-12-30)
  "static.cloudflareinsights.com", // Cloudflare Web Analytics beacon, allowed by the CSP
  "cloudflareinsights.com", // where the beacon posts, allowed by the CSP
])
// The address of the user's own computer, in a command or a sample: 127.0.0.1, or a name under .localhost
// (`serv host` serves the app shop at shop.localhost), which always means this computer (RFC 6761). It is never a link.
const isOwnComputer = (host: string) => host === "127.0.0.1" || host.endsWith(".localhost")
// An address as it stands in text can carry the punctuation after it: serv prints `http://127.0.0.1:7378, app …`.
const isOwnAddress = (url: string) => url.startsWith("http://") && isOwnComputer(new URL(url.replace(/[,.;:)\]']+$/, "")).hostname)
// Hosts the product does not have, or never had, that lead a visitor nowhere: an app host and a sign-in
// host (serv has no app and no account on this site), a wallet or token site, and an old domain.
const NO_HOSTS = /app\.serv\.|my\.efolusi\.com|sso\.efolusi\.com|serv\.xyz|efolusi\.dev|uniswap|opensea|coinmarketcap|coingecko|etherscan/i

const ROOTS = ["app", "components", "lib", "next.config.mjs", "wrangler.jsonc"]

function files(path: string): string[] {
  if (statSync(path).isFile()) return [path]
  return readdirSync(path).flatMap((name) => files(join(path, name)))
}
const scanned = () => ROOTS.flatMap(files).filter((file) => /\.(tsx?|mjs|jsonc|svg|css)$/.test(file))

/** Hosts named by an absolute address in a text. A bare "x.y" in prose is not one. */
function hostsIn(text: string): string[] {
  return [...text.matchAll(/https?:\/\/([a-z0-9.-]+[a-z0-9])/gi)].map((m) => m[1].toLowerCase())
}

describe("addresses", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it("sends every address of the copy to a host that answers, or to this computer inside a command", () => {
    for (const lang of LANGS) {
      for (const [path, value] of leaves(COPY[lang])) {
        for (const host of hostsIn(value)) expect(HOSTS.has(host) || isOwnComputer(host), `${lang} ${path}: ${host}`).toBe(true)
      }
    }
  })

  it.each(LANGS)("links only to an https address of a listed host, a section of the page, a page of the site or a mailbox (%s)", (lang) => {
    const markup = renderToStaticMarkup(createElement(LandingPage, { lang }))
    const hrefs = [...markup.matchAll(/href="([^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, "&"))
    expect(hrefs.length).toBeGreaterThan(25)
    for (const href of hrefs) {
      if (href.startsWith("#") || href === "/" || href === "/id" || href === "/en" || href.startsWith("mailto:")) continue
      expect(href, href).toMatch(/^https:\/\//)
      expect(HOSTS.has(new URL(href).hostname), href).toBe(true)
    }
    // A link to this computer is a command, never an anchor.
    expect(hrefs.flatMap(hostsIn).filter(isOwnComputer)).toEqual([])
  })

  it("sends every address the source names to a host on the list", () => {
    const unknown = scanned().flatMap((file) =>
      hostsIn(readFileSync(file, "utf8"))
        // The xmlns of an SVG, the schema of a config file, the vocabulary of the JSON-LD and the schema of the
        // agent skills index name a standard, not a link.
        .filter((host) => !["www.w3.org", "json.schemastore.org", "schema.org", "schemas.agentskills.io"].includes(host))
        .filter((host) => !HOSTS.has(host) && !isOwnComputer(host))
        .map((host) => `${file}: ${host}`),
    )
    expect(unknown).toEqual([])
  })

  it("names no host the product does not have", () => {
    const hits = scanned().filter((file) => NO_HOSTS.test(readFileSync(file, "utf8")))
    expect(hits).toEqual([])
    expect(NO_HOSTS.test("my.efolusi.com")).toBe(true)
    expect(NO_HOSTS.test("etherscan.io")).toBe(true)
  })

  it("keeps every address in one file: the other files read from lib/addresses.ts", () => {
    const spelled = scanned()
      .filter((file) => !file.startsWith("lib/addresses.ts") && file !== "next.config.mjs" && file !== "wrangler.jsonc" && !file.endsWith(".svg"))
      .filter((file) => /https?:\/\/(github\.com|efolusi\.com)/.test(readFileSync(file, "utf8")))
    // copy.ts spells the clone address a person types and nothing else of the kind.
    expect(spelled).toEqual(["lib/landing/copy.ts"])
    const written = readFileSync("lib/landing/copy.ts", "utf8").match(/https?:\/\/[^\s"`')]+/g)
    expect(written?.filter((url) => !isOwnAddress(url))).toEqual(["https://github.com/sgnd/serv"])
  })

  it("reads an address of this computer with the punctuation after it, and no other host as one", () => {
    for (const url of ["http://127.0.0.1:7378,", "http://shop.localhost:7378/.", "http://127.0.0.1);"]) expect(isOwnAddress(url), url).toBe(true)
    for (const url of ["http://127.0.0.1.example.com,", "http://shop.localhost.example.com/", "https://github.com,"]) expect(isOwnAddress(url), url).toBe(false)
  })

  it("shows hi@efolusi.com as the one contact address", () => {
    const text = scanned()
      .map((file) => readFileSync(file, "utf8"))
      .join("\n")
    expect([...new Set(text.match(/[\w.-]+@efolusi\.com/g))]).toEqual(["hi@efolusi.com"])
    expect(addresses.CONTACT_EMAIL).toBe("hi@efolusi.com")
  })

  it("links the Efolusi terms and privacy policy in the language of the page", () => {
    expect(COPY.en.footer.legal.links.map((l) => l.href)).toEqual([addresses.PLATFORM_TERMS_URL.en, addresses.PLATFORM_PRIVACY_URL.en])
    expect(COPY.id.footer.legal.links.map((l) => l.href)).toEqual([addresses.PLATFORM_TERMS_URL.id, addresses.PLATFORM_PRIVACY_URL.id])
  })

  it("links the source, the issues, the two docs, the agent skill and the licence of sgnd/serv, on its main branch", () => {
    expect(addresses.REPO_URL).toBe("https://github.com/sgnd/serv")
    expect(addresses.ISSUES_URL).toBe("https://github.com/sgnd/serv/issues")
    expect(addresses.COMPATIBILITY_URL).toBe("https://github.com/sgnd/serv/blob/main/docs/compatibility.md")
    expect(addresses.DESIGN_URL).toBe("https://github.com/sgnd/serv/blob/main/docs/design.md")
    expect(addresses.SKILL_URL).toBe("https://github.com/sgnd/serv/blob/main/skills/serv/SKILL.md")
    expect(addresses.LICENSE_URL).toBe("https://github.com/sgnd/serv/blob/main/LICENSE")
  })

  it("keeps the site address on serv.efolusi.com when no override is set", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "")
    vi.resetModules()
    const { siteOrigin, isProductionHost } = await import("../lib/seo/hosts")
    expect(siteOrigin()).toBe("https://serv.efolusi.com")
    expect(isProductionHost()).toBe(true)
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000")
    expect(siteOrigin()).toBe("http://localhost:3000")
    expect(isProductionHost()).toBe(false)
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "not a url")
    expect(siteOrigin()).toBe("https://serv.efolusi.com")
  })
})
