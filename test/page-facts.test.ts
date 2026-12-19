import { existsSync, readdirSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { COPY, LANGS, type Lang } from "../lib/landing/copy"
import { cliDir, haveCli, source } from "./cli-checkout"
import { FACTS } from "./page-facts"
import { leaves } from "./support"

// The page is held to test/page-facts.ts from both sides. These tests read no program of serv: the
// files of the checkout are read as text, and the tree as a list of paths.

/** Text of the page that makes no claim: names of controls, labels, links, errors, the footer's lists. */
const CHROME =
  /^(htmlLang|ogLocale|header\.|errors\.|notFound\.|footer\.(product|project|legal|rights|madeIn)|hero\.(before|accent|after|build|github|sampleLabel)|band\.(before|accent|after|build)|how\.(logTitle|replay)|runs\.title|runs\.entries\.\d+\.(labels|more)|private\.(keyTitle|keyLabel|readersLabel|sealedTitle|visibleTitle)|get\.(title|label|nextLabel|next|agentLead|agentLink)|faq\.title|faq\.items\.\d+\.more|limits\.title)/

const sentences = (value: string) => value.split(/(?<=[.!?])\s+/)

/** Every sentence of the prose of a language, as the page writes it. The headline is one sentence in three leaves. */
function pageSentences(lang: Lang): string[] {
  const all = Object.fromEntries(leaves(COPY[lang]))
  const out: string[] = []
  for (const [path, value] of Object.entries(all)) {
    if (CHROME.test(path)) continue
    out.push(...sentences(value))
  }
  out.push(all["hero.before"] + all["hero.accent"] + all["hero.after"])
  return out.sort()
}

const factSentences = (lang: Lang) => FACTS.flatMap((fact) => fact.say.map((pair) => pair[lang === "en" ? 0 : 1])).sort()

describe("the claims of the page", () => {
  it("have a key each, and a place in the source or a way they were checked", () => {
    expect(new Set(FACTS.map((fact) => fact.key)).size).toBe(FACTS.length)
    for (const fact of FACTS) {
      expect(fact.say.length, fact.key).toBeGreaterThan(0)
      expect(fact.src.length > 0 || Boolean(fact.by), `${fact.key} has neither a phrase of the source nor a note on how it was checked`).toBe(true)
    }
  })

  it("keep to a few that no phrase of the source carries", () => {
    // Each is an absence or a fact of the brand; the others are all tied to a phrase.
    const bySayingOnly = FACTS.filter((fact) => fact.src.length === 0).map((fact) => fact.key)
    expect(bySayingOnly).toEqual(["no-release-no-service-no-token", "limits-at-the-checked-commit"])
  })

  it.each(LANGS)("are exactly the sentences of the page, no more and no fewer (%s)", (lang) => {
    // A sentence that is changed, added or taken out on the page leaves one side without its partner.
    expect(pageSentences(lang)).toEqual(factSentences(lang))
  })

  it("keep every sentence whole: one full stop, at the end", () => {
    for (const lang of LANGS) {
      for (const sentence of pageSentences(lang)) expect(sentence.slice(0, -1), `${lang}: ${sentence}`).not.toMatch(/[.!?] /)
    }
  })

  it("are the same count in both languages, pair by pair", () => {
    for (const fact of FACTS) for (const pair of fact.say) expect(pair[0] !== "" && pair[1] !== "", fact.key).toBe(true)
    expect(pageSentences("en").length).toBe(pageSentences("id").length)
  })
})

// A word that would make a sentence an offer: a price, a token, a managed service, an investment, a rent.
const OFFER = {
  en: /\b(price|prices|pricing|token|tokens|hosted|managed|dashboard|invest\w*|earn\w*|yield|profit\w*|mainnet|buy|subscription|sign ?up|free trial|airdrop|apy|stablecoin|rent|rented)\b/i,
  id: /\b(harga|token|terkelola|dasbor|investasi|imbal|keuntungan|mainnet|beli|berlangganan|mendaftar|stablecoin|disewa|sewa)\b/i,
} as const
const NEGATION = {
  en: /\b(no|not|never|without|only)\b/i,
  id: /\b(belum|tidak|tanpa|hanya|bukan)\b/i,
} as const

describe("no sentence offers what serv does not sell", () => {
  it.each(LANGS)("a sentence that names a price, a token, a hosted service, an investment or a rent denies or limits it (%s)", (lang) => {
    for (const fact of FACTS) {
      for (const pair of fact.say) {
        const sentence = pair[lang === "en" ? 0 : 1]
        const names = OFFER[lang].test(sentence)
        if (names) {
          expect(fact.denies, `${lang}: "${sentence}" names an offer without being marked as a denial`).toBe(true)
          expect(NEGATION[lang].test(sentence), `${lang}: "${sentence}" names an offer and denies or limits nothing`).toBe(true)
        }
      }
    }
  })

  it.each(LANGS)("no label, button, link text or error names an offer either: only the denials do (%s)", (lang) => {
    // The sentences above cover the prose; this covers every other string of the copy, such as the label of a button.
    const denials = new Set(FACTS.filter((fact) => fact.denies).flatMap((fact) => fact.say.map((pair) => pair[lang === "en" ? 0 : 1])))
    for (const [path, value] of leaves(COPY[lang])) {
      for (const sentence of sentences(value)) {
        if (OFFER[lang].test(sentence)) expect(denials.has(sentence), `${lang} ${path}: "${sentence}"`).toBe(true)
      }
    }
  })

  it.each(LANGS)("the page has no sum of money, no price list and no call to pay or to join (%s)", (lang) => {
    const text = pageSentences(lang).join(" ")
    expect(text).not.toMatch(/[$€£]\s?\d|\b(USD|EUR|IDR|ETH|BTC|USDC|USDT)\b|\bRp ?\d|\d\s?%/)
    expect(text).not.toMatch(/\b(pay now|get started|join|waitlist|early access|bayar sekarang|gabung|daftar tunggu|akses awal)\b/i)
  })

  it("every fact marked as a denial has a sentence that names an offer, so the mark is not a way round the rule", () => {
    for (const fact of FACTS.filter((entry) => entry.denies)) {
      for (const lang of LANGS) {
        expect(fact.say.some((pair) => OFFER[lang].test(pair[lang === "en" ? 0 : 1])), `${fact.key} (${lang})`).toBe(true)
      }
    }
  })

  it("the denials that the page makes are all there, in both languages", () => {
    const say = (lang: Lang) => pageSentences(lang).join(" ")
    expect(say("en")).toContain("There is no release, no hosted service and no token.")
    expect(say("en")).toContain("There is no price, no token to buy and no hosted service.")
    expect(say("en")).toContain("There is no dashboard.")
    expect(say("id")).toContain("Belum ada rilis, layanan terkelola, maupun token.")
    expect(say("id")).toContain("Belum ada harga, token untuk dibeli, atau layanan terkelola.")
    expect(say("id")).toContain("Dasbor belum ada.")
  })
})

const run = haveCli ? describe : describe.skip

run("the source of serv at the checked commit carries every claim", () => {
  // The docs wrap their lines: a phrase is read with every run of white space as one space.
  const flat = (text: string) => text.replace(/\s+/g, " ")

  it.each(FACTS.flatMap((fact) => fact.src.map((src) => [fact.key, src[0], src[1]] as const)))("%s: %s says «%s»", (_key, file, phrase) => {
    expect(existsSync(`${cliDir}/${file}`), `${file} is not in the source`).toBe(true)
    expect(flat(source(file))).toContain(flat(phrase))
  })

  it("has no path that a claim of an absence says is not there", () => {
    const paths = readdirSync(cliDir, { recursive: true, encoding: "utf8" }).filter((path) => !path.startsWith(".git"))
    expect(paths.length).toBeGreaterThan(100)
    for (const fact of FACTS) {
      for (const pattern of fact.none ?? []) {
        const hits = paths.filter((path) => new RegExp(pattern, "i").test(path))
        expect(hits, `${fact.key}: /${pattern}/`).toEqual([])
      }
    }
  })
})
