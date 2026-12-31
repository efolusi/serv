import { describe, expect, it } from "vitest"
import { GET as getEnglishPage, dynamic as englishDynamic } from "../app/en.md/route"
import { GET as getIndonesianPage, dynamic as indonesianDynamic } from "../app/id.md/route"
import { GET as getLlms, dynamic as llmsDynamic } from "../app/llms.txt/route"
import { GET as getLlmsFull, dynamic as llmsFullDynamic } from "../app/llms-full.txt/route"
import { COPY, type Lang } from "../lib/landing/copy"
import { leaves, BOX_STEPS } from "./support"

// /llms.txt, /llms-full.txt and the Markdown copies of the pages answer as the routes do on the site: the same Response the build prerenders.
// Each is held to the page's own copy, so a later change of the page cannot leave them saying something else,
// and they cannot say what the page does not.
const en = COPY.en

async function answer(get: () => Response) {
  const res = get()
  return { res, text: await res.text() }
}

/**
 * What the page shows as text and a Markdown text of it lacks, by its path in the copy. Left out: the header and its
 * controls, the button words of the hero, the two labels inside the hero's tool call, the metadata, and the error and
 * 404 pages.
 */
function missingFrom(text: string, lang: Lang): string[] {
  const shown = ["hero", "cards", "how", "runs", "private", "limits", "pricing", "get", "session", "band", "footer"]
  const hidden = new Set(["hero.build", "hero.thread.upWhere", "hero.thread.result"])
  return leaves(COPY[lang])
    .filter(([path]) => shown.includes(path.split(".")[0]) && !hidden.has(path) && !/\.href$/.test(path))
    .filter(([, value]) => !text.includes(value))
    .map(([path]) => path)
}

/** The lines of a Markdown text that are prose: not blank, not a heading, not a list of links, not a code fence. */
function proseLines(text: string): string[] {
  let inCode = false
  return text.split("\n").filter((line) => {
    if (line.startsWith("```")) {
      inCode = !inCode
      return false
    }
    return !inCode && line !== "" && !line.startsWith("#") && !/^- \[[^\]]+\]\([^)]+\)/.test(line)
  })
}

describe("GET /llms.txt", () => {
  it("answers 200 as plain UTF-8 text, prerendered at build time", async () => {
    const { res } = await answer(getLlms)
    expect(res.status).toBe(200)
    expect(res.headers.get("content-type")).toBe("text/plain; charset=utf-8")
    expect(llmsDynamic).toBe("force-static")
  })

  it("starts as llmstxt.org asks: the H1, then the summary line", async () => {
    const { text } = await answer(getLlms)
    const lines = text.split("\n")
    expect(lines[0]).toBe("# Serv")
    expect(lines[1]).toBe("")
    expect(lines[2]).toBe(
      "> Open-source software that runs an app, its database and its files from an ordered log on an EVM chain. Checked on a local chain only.",
    )
  })

  it("links the Markdown copy of both pages, the full text, the source, the skill and the skills index", async () => {
    const { text } = await answer(getLlms)
    for (const link of [
      "](https://serv.efolusi.com/en.md)",
      "](https://serv.efolusi.com/id.md)",
      "](https://serv.efolusi.com/llms-full.txt)",
      "](https://github.com/sgnd/serv)",
      "](https://github.com/sgnd/serv/blob/main/skills/serv/SKILL.md)",
      "](https://github.com/sgnd/serv/blob/main/LICENSE)",
      "](https://github.com/sgnd/serv/blob/main/COMMERCIAL_LICENSE.md)",
      "](https://serv.efolusi.com/.well-known/agent-skills/index.json)",
    ]) {
      expect(text, link).toContain(link)
    }
    expect(text.match(/^## .+$/gm)).toEqual(["## Pages", "## Project", "## For AI agents", "## Coming soon"])
  })

  it("keeps every part that is not built yet under Coming soon, and no other", async () => {
    const { text } = await answer(getLlms)
    const soon = text.split("## Coming soon\n")[1].split("\n\n")[0].split("\n")
    expect(soon).toEqual(en.limits.items.filter((item) => item.soon).map((item) => `- ${item.title}`))
    expect(soon).toContain("- A tagged release and an installer")
    expect(soon).toHaveLength(11)
  })

  it("says nothing in prose that the page does not say, apart from who made it", async () => {
    const { text } = await answer(getLlms)
    const copy = new Set(leaves(en).map(([, value]) => value))
    const extra = proseLines(text).filter((line) => !copy.has(line.replace(/^> /, "")) && !copy.has(line.replace(/^- /, "")))
    expect(extra).toEqual(["Made and published by Sugeng Agung Suganda."])
  })
})

describe("GET /llms-full.txt", () => {
  it("answers 200 as plain UTF-8 text, prerendered at build time", async () => {
    const { res } = await answer(getLlmsFull)
    expect(res.status).toBe(200)
    expect(res.headers.get("content-type")).toBe("text/plain; charset=utf-8")
    expect(llmsFullDynamic).toBe("force-static")
  })

  it("is the English page and points to the Indonesian one", async () => {
    const { text } = await answer(getLlmsFull)
    expect(text.split("\n")[0]).toBe("# Serv")
    expect(text).toContain("This file is the full text of https://serv.efolusi.com/en. The page in Indonesian is https://serv.efolusi.com/id.")
    expect(text).not.toContain(COPY.id.hero.sub)
  })

  it("carries every text of the page, in the order the page shows its sections", async () => {
    const { text } = await answer(getLlmsFull)
    expect(missingFrom(text, "en")).toEqual([])
    const order = [en.how.title, en.runs.title, en.private.title, en.limits.title, en.pricing.title, en.get.title].map((title) => text.indexOf(`## ${title}`))
    expect(order.every((at) => at > 0)).toBe(true)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
  })

  it("carries every command and every line of output the page shows, in code blocks", async () => {
    const { text } = await answer(getLlmsFull)
    for (const step of BOX_STEPS) {
      expect(text, step.command).toContain(`$ ${step.command}`)
      for (const line of step.output ?? []) expect(text, line).toContain(line)
    }
  })

  it("marks each part that is not built yet as Coming soon, and nothing that is built", async () => {
    const { text } = await answer(getLlmsFull)
    for (const item of en.limits.items) {
      if (item.soon) expect(text).toContain(`### ${item.title} (Coming soon)`)
      else expect(text).toContain(`### ${item.title}\n`)
    }
    expect(text.match(/\(Coming soon\)$/gm)).toHaveLength(11)
    expect(text).toContain("Releases: Coming soon")
  })
})

describe("GET /en.md and /id.md", () => {
  const PAGES: Array<[Lang, () => Response, string]> = [
    ["en", getEnglishPage, englishDynamic],
    ["id", getIndonesianPage, indonesianDynamic],
  ]

  it.each(PAGES)("answers 200 as UTF-8 Markdown, prerendered, with the page as its canonical address (%s)", async (lang, get, dynamic) => {
    const { res } = await answer(get)
    expect(res.status).toBe(200)
    expect(res.headers.get("content-type")).toBe("text/markdown; charset=utf-8")
    expect(res.headers.get("link")).toBe(`<https://serv.efolusi.com/${lang}>; rel="canonical"`)
    expect(dynamic).toBe("force-static")
  })

  it.each(PAGES)("starts with the title and the description of the page, then carries every text of it (%s)", async (lang, get) => {
    const { text } = await answer(get)
    const { title, description } = COPY[lang].meta
    expect(text.startsWith(`---\ntitle: "${title}"\ndescription: "${description}"\n---\n\n# Serv\n\n## `)).toBe(true)
    expect(missingFrom(text, lang)).toEqual([])
    for (const step of BOX_STEPS) expect(text, step.command).toContain(`$ ${step.command}`)
  })

  it("is in the language of its page: no lead of the other language, and its section links stay on its page", async () => {
    const english = (await answer(getEnglishPage)).text
    const indonesian = (await answer(getIndonesianPage)).text
    expect(english).not.toContain(COPY.id.hero.sub)
    expect(indonesian).not.toContain(COPY.en.hero.sub)
    expect(english).toContain("](https://serv.efolusi.com/en#how)")
    expect(indonesian).toContain("](https://serv.efolusi.com/id#how)")
    expect(indonesian).not.toContain("https://serv.efolusi.com/en#")
  })
})

describe("both files", () => {
  it("name no price, currency or token to buy beyond what the page denies", async () => {
    for (const get of [getLlms, getLlmsFull]) {
      const { text } = await answer(get)
      expect(text).not.toMatch(/\b(USD|IDR|Rp)\b|\$\s?\d|per month|\/mo\b/)
      expect(text).toContain("free and open source under the AGPL-3.0")
    }
  })

  it("link only to this site, the source of serv, Efolusi and its mailbox", async () => {
    for (const get of [getLlms, getLlmsFull]) {
      const { text } = await answer(get)
      const hosts = new Set([...text.matchAll(/\]\(([^)]+)\)/g)].map((m) => (m[1].startsWith("mailto:") ? "mailto" : new URL(m[1]).hostname)))
      expect([...hosts].filter((host) => !["serv.efolusi.com", "github.com", "efolusi.com", "mailto"].includes(host))).toEqual([])
    }
  })
})
