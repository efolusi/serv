import { describe, expect, it } from "vitest"
import { COMPATIBILITY_URL } from "../lib/addresses"
import {
  BUILD_COMMANDS,
  CHECKED_COMMIT,
  CHECKED_VERSION,
  COPY,
  ENTRY_BOXES,
  GO_VERSION,
  GUESTBOOK_ENTRIES,
  HERO_UP,
  LANGS,
  S3_OBJECT_MIB,
  S3_PARTS_MIB,
  SIZE_COUNT,
  STEPS_PER_SECOND,
} from "../lib/landing/copy"
import { BOX_STEPS, leaves, servCommand, servCommandsIn, shape } from "./support"

// The commands of serv that the page shows, and the flags of the two it gives flags to. test/cli-source.test.ts
// reads the Go source and fails when either list here is wrong, so these lists are not trusted on their own.
const COMMANDS = ["up", "dev", "run", "key", "host", "deploy", "version"]
const FLAGS: Record<string, string[]> = { dev: ["-redis", "-postgres"], host: ["-rpc", "-contract", "-apps"] }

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
    expect(COPY.en.header.otherLanguage).toEqual({ code: "ID", name: "Bahasa Indonesia", lang: "id" })
    expect(COPY.id.header.otherLanguage).toEqual({ code: "EN", name: "English", lang: "en" })
  })

  it("names the version the checked commit prints, and never the commit, in both languages", () => {
    expect(CHECKED_COMMIT).toMatch(/^[0-9a-f]{7}$/)
    expect(CHECKED_VERSION).toBe("v0.22.0")
    for (const lang of LANGS) {
      expect(COPY[lang].hero.proof).toContain(CHECKED_VERSION)
      expect(COPY[lang].limits.lede).toContain(CHECKED_VERSION)
      // A commit hash is a lab note: it stays in the code and the tests, not in what a reader sees.
      for (const [path, value] of leaves(COPY[lang])) expect(value, `${lang} ${path}`).not.toMatch(/\b[0-9a-f]{7,40}\b|\bcommit\b/)
    }
  })

  it("writes the product name Serv with a capital in prose, and a command as typed, in code", () => {
    // `serv up` stays in code form; a file (serv.yaml) and an address (github.com/sgnd/serv) are names as written.
    const lowerName = /(?<![\w./@`-])serv(?![\w./@`-])/
    for (const lang of LANGS) {
      let named = 0
      for (const [path, value] of leaves(COPY[lang])) {
        const prose = value.replace(/`[^`]*`/g, " ")
        expect(prose, `${lang} ${path}`).not.toMatch(lowerName)
        named += (prose.match(/\bServ\b/g) ?? []).length
      }
      // The meta title, the home label, the headline paragraph, the footer column and more name it.
      expect(named, lang).toBeGreaterThanOrEqual(10)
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
    expect(HERO_UP.command).toBe("serv up")
    expect(HERO_UP.output?.[0]).toMatch(/^serv: guestbook: code deployed, /)
    // The run is on a chain in memory: no private key and no secret is on the page.
    expect([HERO_UP, ...BOX_STEPS].map((s) => [s.command, ...(s.output ?? [])].join("\n")).join("\n")).not.toMatch(/SERV_KEY=|0x[0-9a-fA-F]{20,}|PRIVATE KEY/)
  })

  it("keeps every address of a command on this computer", () => {
    const hosts = [HERO_UP, ...BOX_STEPS].flatMap((s) => [s.command, ...(s.output ?? [])]).flatMap((line) => [...line.matchAll(/https?:\/\/([^/:\s"]+)/g)].map((m) => m[1]))
    expect(new Set(hosts)).toEqual(new Set(["127.0.0.1", "shop.localhost", "github.com"]))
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
    /tidak ada harga/gi,
    /tanpa harga/gi,
    /token untuk dibeli/gi,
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

  it("says in both languages, as a plain fact, that it was checked on a local chain only and holds nothing of value", () => {
    expect(COPY.en.hero.proof).toBe(`Serv ${CHECKED_VERSION} is checked on a local chain only. Do not put anything of value on it.`)
    expect(COPY.id.hero.proof).toBe(`Serv ${CHECKED_VERSION} diperiksa di blockchain lokal saja. Jangan taruh apa pun yang berharga di dalamnya.`)
  })

  it("hedges nowhere: no early software, no list of what is not there yet", () => {
    // A part that is not built carries the Coming soon label instead (pages show the product as it ships).
    for (const lang of LANGS)
      for (const [path, value] of leaves(COPY[lang]))
        expect(value, `${lang} ${path}`).not.toMatch(/\bearly\b|tahap awal|not there yet|does not exist yet|is not built|no release|belum ada rilis|belum ada\b(?! (harga|token))|\bbaru diperiksa/i)
  })

  it("speaks as a company, not a lab notebook: no box says it was not run, no 'was tried'", () => {
    for (const lang of LANGS)
      for (const [path, value] of leaves(COPY[lang]))
        expect(value, `${lang} ${path}`).not.toMatch(/not run for this page|tidak dijalankan untuk halaman|from the readme|dari readme|was tried|were tried|baru go yang dicoba|dicoba tanpa diubah/i)
  })

  it("puts every part that is not built under the Coming soon label, after the limits of what is built", () => {
    expect(COPY.en.limits.soon).toBe("Coming soon")
    expect(COPY.id.limits.soon).toBe("Segera hadir")
    const soon = (lang: "en" | "id") => COPY[lang].limits.items.filter((item) => item.soon).map((item) => item.title)
    expect(soon("en")).toEqual([
      "A tagged release and an installer",
      "A public test network",
      "A network of nodes with stakes",
      "Disputes over the result of a Linux program",
      "Throwing away the keys of an app",
      "The judge for private apps",
      "MySQL, MongoDB, Kafka, RabbitMQ, NATS and SQS",
      "A custom domain with TLS",
      "Calls from an app to another computer",
      "Programs in Rust, C, PHP, Ruby, Java and .NET",
    ])
    expect(soon("id")).toHaveLength(soon("en").length)
    for (const lang of LANGS) {
      const items = COPY[lang].limits.items
      // The limits of what is built come first; a limit always says what it is in a body.
      const first = items.findIndex((item) => item.soon)
      expect(items.slice(first).every((item) => item.soon), lang).toBe(true)
      expect(items.slice(0, first).every((item) => Boolean(item.body)), lang).toBe(true)
    }
    const titles = (lang: "en" | "id") => COPY[lang].limits.items.map((item) => item.title)
    expect(titles("en")).toEqual(expect.arrayContaining(["Checked on a local chain", "Signatures are not post-quantum", "Limits of private apps"]))
    expect(titles("id")).toEqual(expect.arrayContaining(["Diperiksa di blockchain lokal", "Tanda tangan belum pascakuantum", "Batas aplikasi privat"]))
    // The rent is a limit of what exists, a test only, with no "can be rented".
    expect(COPY.en.limits.items.find((item) => item.title === "Paying for an app")?.body).toBe("Rent is paid by the hour in a stablecoin: a contract in the repository, checked on a local chain with a test token only, never with real money.")
    expect(COPY.id.limits.items.find((item) => item.title === "Membayar sebuah aplikasi")?.body).toBe("Sewa dibayar per jam dengan stablecoin: kontrak di repositori, hanya diperiksa di blockchain lokal dengan token uji, tidak pernah dengan uang sungguhan.")
    for (const lang of LANGS) for (const [path, value] of leaves(COPY[lang])) expect(value, `${lang} ${path}`).not.toMatch(/can be rented|bisa disewa/i)
  })

  it("says under Pricing that Serv is free under the AGPL, that a commercial licence exists, and that there is no token and no dashboard", () => {
    expect(COPY.en.pricing.title).toBe("Pricing")
    expect(COPY.id.pricing.title).toBe("Harga")
    expect(COPY.en.pricing.lede).toBe("Serv is free and open source under the AGPL-3.0, for any purpose, at home or at work.")
    expect(COPY.id.pricing.lede).toBe("Serv gratis dan sumber terbuka di bawah AGPL-3.0, untuk tujuan apa pun, di rumah atau di kantor.")
    expect(COPY.en.pricing.licence).toBe("Where the AGPL does not fit, a commercial licence is available.")
    expect(COPY.id.pricing.licence).toBe("Jika AGPL tidak cocok, tersedia lisensi komersial.")
    // The source sells a commercial licence (COMMERCIAL_LICENSE.md), so the page never says there is no price.
    for (const lang of LANGS) for (const [path, value] of leaves(COPY[lang])) expect(value, `${lang} ${path}`).not.toMatch(/no price|tidak ada harga|tanpa harga/i)
    expect(COPY.en.pricing.items).toEqual(["There is no token to buy and no hosted service.", "There is no dashboard."])
    expect(COPY.id.pricing.items).toEqual(["Tidak ada token untuk dibeli dan tidak ada layanan terkelola.", "Tidak ada dasbor."])
    // The rent of the repository is a test, not an offer: it stands under Limits, never under Pricing.
    for (const lang of LANGS) expect(COPY[lang].pricing.items.join(" "), lang).not.toMatch(/rent|sewa|stablecoin/i)
  })

  it("opens the Download section with getting Serv: built from source, and releases under Coming soon", () => {
    expect(COPY.en.get.title).toBe("Download Serv")
    expect(COPY.id.get.title).toBe("Unduh Serv")
    expect(COPY.en.get.title.startsWith(COPY.en.header.download)).toBe(true)
    expect(COPY.id.get.title.startsWith(COPY.id.header.download)).toBe(true)
    expect(COPY.en.get.lede).toBe("You get Serv by building it from source, with git and Go 1.27.5 or newer.")
    expect([COPY.en.get.releases, COPY.id.get.releases]).toEqual(["Releases", "Rilis"])
  })

  it("names the header as the header standard does: Product, Pricing, Docs (Compare waits for its page), GitHub and Download", () => {
    expect(COPY.en.header.nav).toEqual({ product: "Product", pricing: "Pricing", docs: "Docs" })
    expect(COPY.id.header.nav).toEqual({ product: "Produk", pricing: "Harga", docs: "Dokumentasi" })
    expect([COPY.en.header.github, COPY.en.header.download, COPY.en.header.openMenu, COPY.en.header.closeMenu]).toEqual(["GitHub", "Download", "Open menu", "Close menu"])
    expect([COPY.id.header.github, COPY.id.header.download, COPY.id.header.openMenu, COPY.id.header.closeMenu]).toEqual(["GitHub", "Unduh", "Buka menu", "Tutup menu"])
    expect(COPY.en.header.docsName).toBe("Docs, on GitHub")
    expect(COPY.id.header.docsName).toBe("Dokumentasi, di GitHub")
    // The name of a link holds its visible word (WCAG 2.5.3, label in name).
    for (const lang of LANGS) expect(COPY[lang].header.docsName.startsWith(COPY[lang].header.nav.docs)).toBe(true)
    expect(COPY.en.header.homeLabel).toBe("Serv home")
    expect(COPY.id.header.homeLabel).toBe("Beranda Serv")
  })

  it("says what is not proved, in the sentence that makes the claim", () => {
    // A statically linked program: Go runs, the other languages are coming soon. Compose: many files run, not all, and the list is linked.
    expect(COPY.en.runs.entries[1].body).toContain("Go programs run today; other languages are coming soon.")
    expect(COPY.id.runs.entries[1].body).toContain("Program Go sudah berjalan; bahasa lain segera hadir.")
    for (const lang of LANGS) expect(COPY[lang].runs.entries[2].more?.href, lang).toBe(COMPATIBILITY_URL)
    expect(COPY.en.runs.entries[2].body).toContain("an image has to exist for `linux/riscv64`, several keys and images are refused, the app can make no calls to the outside")
    expect(COPY.id.runs.entries[2].body).toContain("image-nya harus ada untuk `linux/riscv64`, beberapa kunci dan image ditolak, aplikasi tidak bisa memanggil dunia luar")
    expect(COPY.en.runs.entries[2].body).toContain("A compose file runs in part")
    expect(COPY.id.runs.entries[2].body).toContain("Berkas compose hanya berjalan sebagian")
  })

  it("never says that a compose file runs unchanged, or that any program does", () => {
    for (const lang of LANGS) {
      for (const [path, value] of leaves(COPY[lang])) {
        expect(value, `${lang} ${path}`).not.toMatch(/runs unchanged|run unchanged|berjalan tanpa diubah|any statically linked|program apa pun/i)
      }
    }
  })

  it("says that the court takes a stake, and that a network of staked nodes is coming soon", () => {
    const body = (lang: "en" | "id") => COPY[lang].limits.items.find((item) => item.title === (lang === "en" ? "Disputes" : "Sengketa"))?.body ?? ""
    expect(body("en")).toContain("takes a stake for each claim")
    expect(body("en")).not.toContain("Nodes have no stakes yet")
    expect(body("id")).toContain("mengambil stake untuk setiap klaim")
    expect(COPY.en.limits.items.find((item) => item.title === "A network of nodes with stakes")?.soon).toBe(true)
    expect(COPY.id.limits.items.find((item) => item.title === "Jaringan node dengan stake")?.soon).toBe(true)
  })

  it("names the licence as the LICENSE file does, and nothing more", () => {
    expect(COPY.en.get.licence).toContain("the GNU Affero General Public License, version 3.")
    expect(COPY.id.get.licence).toContain("GNU Affero General Public License versi 3.")
    expect(COPY.en.footer.project.links.map((l) => l.label)).toContain("Licence (GNU AGPL version 3)")
    expect(COPY.id.footer.project.links.map((l) => l.label)).toContain("Lisensi (GNU AGPL versi 3)")
    for (const lang of LANGS)
      for (const [path, value] of leaves(COPY[lang])) {
        expect(value, `${lang} ${path}`).not.toMatch(/\bMIT\b|\bApache\b/i)
        // The commercial licence is named under Pricing only, where its link is.
        if (!path.startsWith("pricing.licence")) expect(value, `${lang} ${path}`).not.toMatch(/commercial licen[cs]e|lisensi komersial/i)
      }
  })

  it("keeps the plain sentence about the node that runs a private app, beside the claim", () => {
    expect(COPY.en.private.lede).toContain("every node that runs the app is among them")
    expect(COPY.id.private.lede).toContain("setiap node yang menjalankan aplikasi itu termasuk di dalamnya")
  })
})

// A number on the page is a number of serv or of the standard, never a made-up one. Text inside a
// command or inline code is the command's own and is read by test/cli-source.test.ts.
describe("the numbers on the page", () => {
  const ALLOWED_NUMBERS = new Set([
    GO_VERSION,
    String(SIZE_COUNT),
    String(STEPS_PER_SECOND),
    String(S3_OBJECT_MIB), // the largest object of the S3 API
    String(S3_PARTS_MIB), // the size above which the aws command sends a file in parts
    "3.13", // Python 3.13
    "22", // Node.js 22
    "3", // version 3 of the licence
    String(GUESTBOOK_ENTRIES), // the entries serv up wrote for the guestbook, said in the hero's thread
  ])

  it.each(LANGS)("are the pinned constants and nothing else (%s)", (lang) => {
    const seen = new Set<string>()
    for (const [path, value] of leaves(COPY[lang])) {
      // A typed command is the command line's own text, read by test/cli-source.test.ts.
      if (path.includes(".steps.")) continue
      const prose = value.replace(/`[^`]*`/g, "")
      for (const match of prose.matchAll(/(?<![\w.-])\d+(?:\.\d+)*(?![\w-])/g)) {
        seen.add(match[0])
        expect(ALLOWED_NUMBERS.has(match[0]), `${lang} ${path}: ${match[0]}`).toBe(true)
      }
    }
    expect(seen.has(String(SIZE_COUNT))).toBe(true)
    expect(seen.has(String(STEPS_PER_SECOND))).toBe(true)
  })
})

// The page speaks as the product, not as a test report: no word of a trial run ("tried", "not run"), no note of where
// a sample came from, and no commit hash, anywhere a person reads on any page, in either language. A part that is not
// built yet carries its Coming soon label and nothing more. Command output (a box, the thread's run) is serv's own and
// is read by test/cli-source.test.ts; this reads every string of the copy, the labels and the notices included.
describe("the voice of every page", () => {
  // "baris perintah" (the command line, said in Indonesian) is not a name the product uses for itself: Serv is Serv.
  const REPORT = /\btried\b|\bnot run\b|\bdicoba\b|\bbelum dijalankan\b|from the readme|dari readme|baris perintah/i
  const HASH = /\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b/i

  it.each(LANGS)("has no word of a test report and no commit hash (%s)", (lang) => {
    for (const [path, value] of leaves(COPY[lang])) {
      expect(value, `${lang} ${path}`).not.toMatch(REPORT)
      expect(value, `${lang} ${path}`).not.toMatch(HASH)
    }
  })

  it("catches each word it is for", () => {
    for (const line of ["Not tried.", "Belum dicoba.", "It was not run here.", "Belum dijalankan.", "From the README, not run.", "Checked at 36d85b0.", "Baris perintahnya perangkat lunak bebas."]) {
      expect(REPORT.test(line) || HASH.test(line), line).toBe(true)
    }
    for (const line of ["I'll try it on a chain held in memory.", "Saya akan mencobanya dulu.", "Python 3.13 and Node.js 22", "127.0.0.1:7378"]) {
      expect(REPORT.test(line) || HASH.test(line), line).toBe(false)
    }
  })
})

