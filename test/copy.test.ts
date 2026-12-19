import { describe, expect, it } from "vitest"
import { COMPATIBILITY_URL } from "../lib/addresses"
import {
  BUILD_COMMANDS,
  CHECKED_COMMIT,
  CHECKED_VERSION,
  COPY,
  ENTRY_BOXES,
  GO_VERSION,
  HERO_STEPS,
  LANGS,
  SIZE_COUNT,
  STEPS_PER_SECOND,
} from "../lib/landing/copy"
import { BOX_STEPS, leaves, servCommand, servCommandsIn, shape } from "./support"

// The commands of serv that the page shows, and the flags of the two it gives flags to. test/cli-source.test.ts
// reads the Go source and fails when either list here is wrong, so these lists are not trusted on their own.
const COMMANDS = ["up", "dev", "run", "key", "version"]
const FLAGS: Record<string, string[]> = { dev: ["-redis", "-postgres"] }

describe("copy", () => {
  it("has the same shape in English and Indonesian", () => {
    expect(shape("id")).toEqual(shape("en"))
  })

  it("keeps the commands the same in both languages", () => {
    expect(servCommandsIn("id")).toEqual(servCommandsIn("en"))
    // The boxes are one list for both languages (ENTRY_BOXES): each language names each of them.
    COPY.en.runs.entries.forEach((entry, index) => {
      expect(entry.labels.length, `en entry ${index}`).toBe(ENTRY_BOXES[index].length)
      expect(COPY.id.runs.entries[index].labels.length, `id entry ${index}`).toBe(ENTRY_BOXES[index].length)
    })
    expect(ENTRY_BOXES.length).toBe(COPY.en.runs.entries.length)
  })

  it.each(LANGS)("has no em dash or en dash (%s)", (lang) => {
    for (const [path, value] of leaves(COPY[lang])) expect(value, `${lang} ${path}`).not.toMatch(/[\u2013\u2014]/)
  })

  it.each(LANGS)("leaves no stray backtick (%s)", (lang) => {
    for (const [path, value] of leaves(COPY[lang])) expect((value.match(/`/g) ?? []).length % 2, `${lang} ${path}`).toBe(0)
  })

  it("names its own language and the other one", () => {
    expect(COPY.en.htmlLang).toBe("en")
    expect(COPY.id.htmlLang).toBe("id")
    expect(COPY.en.header.otherLanguage).toEqual({ label: "Bahasa Indonesia", lang: "id" })
    expect(COPY.id.header.otherLanguage).toEqual({ label: "English", lang: "en" })
  })

  it("says in both languages which commit it was checked against, and the version that commit prints", () => {
    expect(CHECKED_COMMIT).toMatch(/^[0-9a-f]{7}$/)
    expect(CHECKED_VERSION).toBe("v0.21.0")
    for (const lang of LANGS) {
      expect(COPY[lang].hero.proof).toContain(CHECKED_COMMIT)
      expect(COPY[lang].hero.proof).toContain(CHECKED_VERSION)
      expect(COPY[lang].limits.lede).toContain(CHECKED_COMMIT)
    }
  })

  it("starts no sentence with the product name, which is written in lower case", () => {
    for (const lang of LANGS) {
      for (const [path, value] of leaves(COPY[lang])) {
        // A title, a heading and a label are names, not sentences: only text that ends like one is read.
        if (!/[.!?]$/.test(value)) continue
        expect(value, `${lang} ${path}`).not.toMatch(/(^|[.!?] )serv\b/)
      }
    }
  })

  it("keeps a description and a title of a length a search result shows", () => {
    for (const lang of LANGS) {
      expect(COPY[lang].meta.description.length).toBeLessThanOrEqual(165)
      expect(COPY[lang].meta.title.length).toBeLessThanOrEqual(70)
    }
  })
})

describe("the commands on the page", () => {
  it("shows enough of them, and every serv command is one serv has", () => {
    const lines = servCommandsIn("en")
    expect(lines.length).toBeGreaterThan(8)
    for (const line of lines) {
      const [, command, ...rest] = line.split(" ")
      expect(COMMANDS, line).toContain(command)
      for (const flag of rest.filter((word) => /^-[a-z]/.test(word))) expect(FLAGS[command] ?? [], line).toContain(flag)
    }
  })

  it("never types the prompt into a command", () => {
    for (const step of BOX_STEPS) expect(step.command, step.command).not.toMatch(/^\$ /)
  })

  it("builds serv the way its README does today, with no release to download", () => {
    expect(BUILD_COMMANDS).toEqual([
      "git clone https://github.com/sgnd/serv.git",
      "cd serv && go build -o serv ./cmd/serv",
      "./serv version",
    ])
    expect(servCommand("./serv version")).toBe("serv version")
    expect(COPY.en.get.lede).toContain(`Go ${GO_VERSION}`)
    expect(COPY.id.get.lede).toContain(`Go ${GO_VERSION}`)
  })

  it("shows a sample that is serv's own words, and that never prints a key", () => {
    expect(HERO_STEPS[0].command).toBe("serv up")
    expect(HERO_STEPS[0].output?.[0]).toMatch(/^serv: guestbook: code deployed, /)
    // The run is on a chain in memory: no private key and no secret is on the page.
    expect(BOX_STEPS.map((s) => [s.command, ...(s.output ?? [])].join("\n")).join("\n")).not.toMatch(/SERV_KEY=|0x[0-9a-fA-F]{20,}|PRIVATE KEY/)
  })

  it("keeps every address of a command on this computer", () => {
    const hosts = BOX_STEPS.flatMap((s) => [s.command, ...(s.output ?? [])]).flatMap((line) => [...line.matchAll(/https?:\/\/([^/:\s"]+)/g)].map((m) => m[1]))
    expect(new Set(hosts)).toEqual(new Set(["127.0.0.1", "github.com"]))
  })
})

// The page may state only what serv does. These are the promises a page about infrastructure and a chain
// must not make: a guarantee, a gain, a speed, a price, an offering. The sentences that deny them are
// taken out first.
describe("no sentence promises more than serv does", () => {
  const ALLOWED = [
    /not tried yet/gi,
    /belum dicoba/gi,
    /no price,? no token/gi,
    /no price, no token to buy/gi,
    /belum ada harga/gi,
    /token untuk dibeli/gi,
    /There is no release, no hosted service and no token\./g,
    /Belum ada rilis, layanan terkelola, maupun token\./g,
    /No to all three\./g,
    /Ketiganya tidak ada\./g,
    /a stablecoin/gi,
    /stablecoin/gi,
    /token uji/gi,
    /test token/gi,
    /does not fit/gi,
  ]
  const PROMISES = {
    en: /\b(safe|safely|secure[sd]?|security|unhackable|guarantee\w*|protect\w*|prevent\w*|cheap\w*|cheaper|faster|fast|instant\w*|scal\w+|reliab\w+|zero[- ]downtime|uptime|100%|bulletproof|enterprise[- ]grade|military|earn\w*|yield|invest\w*|profit\w*|returns?|airdrop|stak(?:e|ing)s? (?:to|and) earn)\b/i,
    id: /\b(aman|mengamankan|melindungi|perlindungan|menjamin|jaminan|mencegah|murah|lebih cepat|cepat|instan|andal|keuntungan|investasi|imbal|100%|antipeluru)\b/i,
  } as const
  const BUZZ = /\b(seamless\w*|powerful|revolutionary|cutting[- ]edge|next[- ]generation|effortless\w*|supercharge\w*|ai[- ]powered|game[- ]changer|trustless|decentrali[sz]ed|web3|to the moon)\b|revolusioner|canggih|terdepan|inovatif|tanpa kepercayaan|terdesentralisasi/i

  function plain(lang: "en" | "id") {
    return leaves(COPY[lang]).map(([path, value]) => [path, ALLOWED.reduce((text, rule) => text.replace(rule, ""), value)] as const)
  }

  it.each(LANGS)("says nothing of safety, speed, cost, earning or a guarantee (%s)", (lang) => {
    for (const [path, value] of plain(lang)) {
      // The words of the stack ("security" of a contract) are not on the page: nothing is excused but the denials above.
      expect(value, `${lang} ${path}`).not.toMatch(PROMISES[lang])
    }
  })

  it.each(LANGS)("uses no marketing buzzword and none of the words of a coin offering (%s)", (lang) => {
    for (const [path, value] of plain(lang)) expect(value, `${lang} ${path}`).not.toMatch(BUZZ)
  })

  it("says in both languages that it is early, local only, without a release, a price or a token", () => {
    expect(COPY.en.hero.proof).toContain("Early software, checked on a local chain only")
    expect(COPY.id.hero.proof).toContain("baru diperiksa di blockchain lokal")
    expect(COPY.en.hero.proof).toContain("There is no release, no hosted service and no token. Do not put anything of value on it.")
    expect(COPY.id.hero.proof).toContain("Belum ada rilis, layanan terkelola, maupun token. Jangan taruh apa pun yang berharga di dalamnya.")
    expect(COPY.en.limits.lede).toContain("Early software on a real chain can lose your data or your money.")
    expect(COPY.id.limits.lede).toContain("Perangkat lunak tahap awal di blockchain sungguhan bisa menghilangkan data atau uang.")
    const titles = (lang: "en" | "id") => COPY[lang].limits.items.map((item) => item.title)
    expect(titles("en")).toEqual(
      expect.arrayContaining(["Local chain only", "Signatures are not post-quantum", "Limits of private apps", "No release, no price, no token, no dashboard"]),
    )
    expect(titles("id")).toEqual(
      expect.arrayContaining(["Hanya blockchain lokal", "Tanda tangan belum pascakuantum", "Batas aplikasi privat", "Belum ada rilis, harga, token, atau dasbor"]),
    )
  })

  it("says that there is no dashboard, in both languages", () => {
    expect(COPY.en.limits.items.find((item) => item.title.startsWith("No release"))?.body).toContain("There is no dashboard.")
    expect(COPY.id.limits.items.find((item) => item.title.startsWith("Belum ada rilis"))?.body).toContain("Dasbor belum ada.")
  })

  it("says what is not proved, in the sentence that makes the claim", () => {
    // A statically linked program: only Go was tried. Compose: many files run, not all, and the list is linked.
    expect(COPY.en.runs.entries[1].body).toContain("Only Go was tried.")
    expect(COPY.id.runs.entries[1].body).toContain("Baru Go yang dicoba.")
    for (const lang of LANGS) expect(COPY[lang].runs.entries[2].more?.href, lang).toBe(COMPATIBILITY_URL)
    expect(COPY.en.runs.entries[2].body).toContain("an image has to exist for `linux/riscv64`, several keys and images are refused, the app can make no calls to the outside")
    expect(COPY.id.runs.entries[2].body).toContain("image-nya harus ada untuk `linux/riscv64`, beberapa kunci dan image ditolak, aplikasi tidak bisa memanggil dunia luar")
    expect(COPY.en.runs.entries[2].body).toContain("Many compose files run, not all")
    expect(COPY.id.runs.entries[2].body).toContain("Banyak berkas compose berjalan, tetapi tidak semua")
  })

  it("never says that a compose file runs unchanged, or that any program does", () => {
    for (const lang of LANGS) {
      for (const [path, value] of leaves(COPY[lang])) {
        expect(value, `${lang} ${path}`).not.toMatch(/runs unchanged|run unchanged|berjalan tanpa diubah|any statically linked|program apa pun/i)
      }
    }
  })

  it("says that the court takes a stake, and that what is missing is a network of staked nodes", () => {
    const body = (lang: "en" | "id") => COPY[lang].limits.items.find((item) => item.title === (lang === "en" ? "Disputes" : "Sengketa"))?.body ?? ""
    expect(body("en")).toContain("takes a stake for each claim")
    expect(body("en")).toContain("A network of nodes with stakes does not exist yet.")
    expect(body("en")).not.toContain("Nodes have no stakes yet")
    expect(body("id")).toContain("mengambil stake untuk setiap klaim")
    expect(body("id")).toContain("Jaringan node dengan stake belum ada.")
  })

  it("names the licence as the LICENSE file does, and nothing more", () => {
    expect(COPY.en.get.licence).toContain("the GNU Affero General Public License, version 3.")
    expect(COPY.id.get.licence).toContain("GNU Affero General Public License versi 3.")
    expect(COPY.en.footer.project.links.map((l) => l.label)).toContain("Licence (GNU AGPL version 3)")
    expect(COPY.id.footer.project.links.map((l) => l.label)).toContain("Lisensi (GNU AGPL versi 3)")
    for (const lang of LANGS) for (const [path, value] of leaves(COPY[lang])) expect(value, `${lang} ${path}`).not.toMatch(/commercial licen[cs]e|lisensi komersial|\bMIT\b|\bApache\b/i)
  })

  it("keeps the plain sentence about the node that runs a private app, beside the claim", () => {
    expect(COPY.en.private.lede).toContain("every node that runs the app is one of them")
    expect(COPY.id.private.lede).toContain("setiap node yang menjalankan aplikasi itu adalah salah satunya")
  })
})

// A number on the page is a number of serv or of the standard, never a made-up one. Text inside a
// command or inline code is the command's own and is read by test/cli-source.test.ts.
describe("the numbers on the page", () => {
  const ALLOWED_NUMBERS = new Set([
    GO_VERSION,
    String(SIZE_COUNT),
    String(STEPS_PER_SECOND),
    "3.13", // Python 3.13
    "22", // Node.js 22
    "3", // version 3 of the licence
  ])

  it.each(LANGS)("are the pinned constants and nothing else (%s)", (lang) => {
    const seen = new Set<string>()
    for (const [path, value] of leaves(COPY[lang])) {
      // A typed command is the command line's own text, read by test/cli-source.test.ts.
      if (path.includes(".steps.")) continue
      const prose = value.replace(/`[^`]*`/g, "")
      for (const match of prose.matchAll(/(?<![\w.-])\d+(?:\.\d+)?(?![\w-])/g)) {
        seen.add(match[0])
        expect(ALLOWED_NUMBERS.has(match[0]), `${lang} ${path}: ${match[0]}`).toBe(true)
      }
    }
    expect(seen.has(String(SIZE_COUNT))).toBe(true)
    expect(seen.has(String(STEPS_PER_SECOND))).toBe(true)
  })
})
