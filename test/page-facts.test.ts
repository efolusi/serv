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
  /^(htmlLang|ogLocale|header\.|errors\.|notFound\.|footer\.(product|project|legal|cli|licence|marks|madeIn)|hero\.(before|accent|after|build|github|thread\.(label|person|agent|upWhere|result|approved))|cards\.\d+\.href|band\.(before|accent|after)|how\.(logTitle|replay)|runs\.title|runs\.entries\.\d+\.(labels|more)|private\.(keyTitle|keyLabel|readersLabel|sealedTitle|visibleTitle)|get\.(title|releases|label|nextLabel|next|agentLead|agentLink|chain\.(title|foundry|fileLabel)|deploy\.(title|label))|limits\.(title|soon)|pricing\.(title|licenceLink))/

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

/** The text between backticks: a command, a flag, a file, an address. */
const codeSpans = (text: string) => [...text.matchAll(/`([^`]+)`/g)].map((m) => m[1])
/** Every word, with the dots, hyphens and slashes inside it: `ML-KEM-768`, `1.27`, `v0.21.0`, `linux/riscv64`. */
const wordsOf = (text: string) => text.match(/[\p{L}\p{N}](?:[\p{L}\p{N}.\-/]*[\p{L}\p{N}])?/gu) ?? []
/** The words outside code that name something exactly: a digit or a capital inside them (secp256k1, EVM, SQLite, RISC-V). */
const namesOf = (text: string) => wordsOf(text.replace(/`[^`]*`/g, " ")).filter((word) => /\d/.test(word) || /.\p{Lu}/u.test(word))
/** Number words of each language, read as the same value. */
const NUMBER_WORDS: Record<Lang, Record<string, string>> = {
  en: {
    one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10",
    eleven: "11", twelve: "12", twenty: "20", hundred: "e2", thousand: "e3", million: "e6", billion: "e9",
    first: "1st", second: "2nd", third: "3rd", half: "1/2",
  },
  id: {
    satu: "1", dua: "2", tiga: "3", empat: "4", lima: "5", enam: "6", tujuh: "7", delapan: "8", sembilan: "9", sepuluh: "10",
    sebelas: "11", ratus: "e2", seratus: "e2", ribu: "e3", seribu: "e3", juta: "e6", miliar: "e9",
    pertama: "1st", kedua: "2nd", ketiga: "3rd", setengah: "1/2",
  },
}
/** The numbers a text states outside code: digits as written, and number words as their value. */
function numbersOf(text: string, lang: Lang): string[] {
  let prose = text.replace(/`[^`]*`/g, " ")
  // "dua puluh" is one number, 20: read word by word it would be a 2.
  if (lang === "id") prose = prose.replace(/\b(\p{L}+) puluh\b/giu, (all, unit: string) => (NUMBER_WORDS.id[unit.toLowerCase()] ? `${NUMBER_WORDS.id[unit.toLowerCase()]}0` : all))
  const words = wordsOf(prose)
  return words.flatMap((word) => {
    if (/^\d+(?:[.,]\d+)*$/.test(word)) return [word]
    const value = NUMBER_WORDS[lang][word.toLowerCase()]
    return value ? [value] : []
  })
}

const factSentences =(lang: Lang) => FACTS.flatMap((fact) => fact.say.map((pair) => pair[lang === "en" ? 0 : 1])).sort()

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
    expect(bySayingOnly).toEqual(["no-release-no-token-no-dashboard", "limits-lede"])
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

  it.each(LANGS)("name no number, scheme, version or command that the source phrases of their fact do not (%s)", (lang) => {
    // A sentence and its entry here can be changed together; this ties what a sentence names to the
    // phrases of the source, which test the source itself. The Indonesian sentence is held to the same
    // English phrases: names, code and digits are the same in both languages, and number words are read as digits.
    const missing: string[] = []
    for (const fact of FACTS) {
      const backing = [...fact.src.map((src) => src[1]), fact.by ?? ""].join("\n")
      const known = { words: new Set(wordsOf(backing)), numbers: new Set(numbersOf(backing, "en")) }
      for (const pair of fact.say) {
        const sentence = pair[lang === "en" ? 0 : 1]
        for (const code of codeSpans(sentence)) if (!backing.includes(code)) missing.push(`${fact.key}: \`${code}\` in "${sentence}"`)
        for (const word of namesOf(sentence)) if (!known.words.has(word)) missing.push(`${fact.key}: ${word} in "${sentence}"`)
        for (const number of numbersOf(sentence, lang)) if (!known.numbers.has(number)) missing.push(`${fact.key}: ${number} in "${sentence}"`)
      }
    }
    expect(missing).toEqual([])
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
/**
 * The only sentences of the page that may name an offer, word for word. Each denies it or limits it; a
 * negation word somewhere in a sentence is not enough, since "Buy the token, no fees." has one too.
 * The pairs are in the same order in both languages.
 */
const DENIALS: Record<Lang, readonly string[]> = {
  en: [
    "There is no token to buy and no dashboard.",
    "There is no hosted service; the commercial licence file allows PT Efolusi Dunia Teknologi to build paid products and services on Serv, such as a cloud service.",
    "Rent is paid by the hour in a stablecoin: a contract in the repository, checked on a local chain with a test token only, never with real money.",
  ],
  id: [
    "Tidak ada token untuk dibeli dan tidak ada dasbor.",
    "Tidak ada layanan terkelola; berkas lisensi komersial mengizinkan PT Efolusi Dunia Teknologi membangun produk dan layanan berbayar di atas Serv, misalnya layanan cloud.",
    "Sewa dibayar per jam dengan stablecoin: kontrak di repositori, hanya diperiksa di blockchain lokal dengan token uji, tidak pernah dengan uang sungguhan.",
  ],
}

describe("no sentence offers what serv does not sell", () => {
  it.each(LANGS)("every string that names a price, a token, a hosted service, an investment or a rent is one of the pinned denials (%s)", (lang) => {
    // This covers the prose and every other string of the copy, such as the label of a button.
    const denials = new Set(DENIALS[lang])
    for (const [path, value] of leaves(COPY[lang])) {
      // The name of the header link and of the section that holds these denials (the header standard names it Pricing).
      if (path === "header.nav.pricing" || path === "pricing.title") continue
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

  it.each(LANGS)("every pinned denial is a sentence of the page and names an offer, so the list holds nothing else (%s)", (lang) => {
    const page = new Set(pageSentences(lang))
    for (const denial of DENIALS[lang]) {
      expect(page.has(denial), `${lang}: "${denial}" is not on the page`).toBe(true)
      expect(OFFER[lang].test(denial), `${lang}: "${denial}" names no offer`).toBe(true)
    }
  })

  it("pins the same denials in both languages, pair by pair", () => {
    expect(DENIALS.en.length).toBe(DENIALS.id.length)
    for (const [index, denial] of DENIALS.en.entries()) {
      const fact = FACTS.find((entry) => entry.say.some((pair) => pair[0] === denial))
      expect(fact?.say.find((pair) => pair[0] === denial)?.[1], denial).toBe(DENIALS.id[index])
    }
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
