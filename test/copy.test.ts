import { describe, expect, it } from "vitest"
import { COMPATIBILITY_URL, DESIGN_URL, FOUNDRY_URL, ISSUES_URL, LICENSE_URL, SKILL_URL } from "../lib/addresses"
import {
  BUILD_COMMANDS,
  CHAIN_LINES,
  CHECKED_COMMIT,
  COPY,
  DEPLOY_STEPS,
  ENTRY_BOXES,
  GO_VERSION,
  GUESTBOOK_ENTRIES,
  GUESTBOOK_SITE_FILES,
  HERO_UP,
  LANGS,
  RUN_COMMANDS,
  S3_OBJECT_MIB,
  S3_PARTS_MIB,
  SIZE_COUNT,
  REQUEST_SECONDS,
  REQUEST_STEPS_MILLIONS,
} from "../lib/landing/copy"
import { BOX_STEPS, leaves, servCommand, servCommandsIn, shape } from "./support"

// The commands of serv that the page shows, and the flags of the two it gives flags to. test/cli-source.test.ts
// reads the Go source and fails when either list here is wrong, so these lists are not trusted on their own.
const COMMANDS = ["up", "dev", "run", "key", "host", "node", "deploy", "version"]
const FLAGS: Record<string, string[]> = { dev: ["-redis", "-postgres"], host: ["-rpc", "-contract", "-apps"], deploy: ["-node"] }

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

  it("names no version of Serv while serv has no tag, and never the commit, in both languages", () => {
    // A version with no tag behind it points at nothing a reader can fetch: the next clone of main may print the same
    // number with other code. The JSON-LD leaves softwareVersion out for the same reason (test/json-ld.test.ts).
    expect(CHECKED_COMMIT).toMatch(/^[0-9a-f]{7}$/)
    for (const lang of LANGS) {
      for (const [path, value] of leaves(COPY[lang])) {
        expect(value, `${lang} ${path}`).not.toMatch(/\bv\d+\.\d+|\bServ \d/)
        // A commit hash is a lab note: it stays in the code and the tests, not in what a reader sees.
        expect(value, `${lang} ${path}`).not.toMatch(/\b[0-9a-f]{7,40}\b|\bcommit\b/)
      }
    }
    expect(COPY.en.hero.proof).toBe("Serv is checked on a local chain only. Do not put anything of value on it.")
    expect(COPY.en.limits.lede).toBe("The limits of Serv, and the parts that are coming soon.")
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

  it("builds serv in one sequence: clone, build and install, put it on the PATH, the first command", () => {
    expect(BUILD_COMMANDS).toEqual([
      "git clone https://github.com/sgnd/serv",
      "cd serv",
      "go install ./cmd/serv",
      'export PATH="$(go env GOPATH)/bin:$PATH"',
      "serv version",
    ])
    expect(RUN_COMMANDS).toEqual(["cd examples/guestbook", "serv up"])
    expect(COPY.en.get.lede).toContain(`Go ${GO_VERSION}`)
    expect(COPY.id.get.lede).toContain(`Go ${GO_VERSION}`)
  })

  it("calls serv one way everywhere: the bare command on the PATH, never a path to a built file", () => {
    // Three ways to build and three ways to call it were one finding of a newcomer: every box now uses `serv ...`.
    // A command that starts with a path to a built file (./serv, ../../serv), `go run` of the command or a build into the
    // checkout is a second way to call it; `go install ./cmd/serv` is the one build, and it puts serv on the PATH.
    for (const step of BOX_STEPS) expect(step.command, step.command).not.toMatch(/^\.{1,2}\/[\w./]*serv\b|go run .*cmd\/serv|go build -o serv/)
    expect(BOX_STEPS.filter((step) => /\bcmd\/serv\b/.test(step.command)).map((step) => step.command)).toEqual(["go install ./cmd/serv"])
    expect(servCommand("./serv version")).toBeUndefined()
    expect(servCommand("serv version")).toBe("serv version")
    for (const lang of LANGS) for (const [path, value] of leaves(COPY[lang])) expect(value, `${lang} ${path}`).not.toMatch(/`\.{1,2}\/[^`]*serv/)
  })

  it("shows serv deploy with a real call and says what its words mean", () => {
    expect(DEPLOY_STEPS.map((step) => step.command)).toEqual(["serv deploy -node http://127.0.0.1:7377 app.wasm"])
    expect(COPY.en.get.deploy.body).toContain("The services address is an address of its own, on this computer only")
    expect(COPY.en.get.deploy.body).toContain("`-node` names that address, `http://127.0.0.1:7377` unless it is given, and the file after it is the new code.")
    expect(COPY.id.get.deploy.body).toContain("Alamat layanan adalah alamat tersendiri sebuah node, hanya di komputer ini")
  })

  it("sets up a local chain as numbered steps: Foundry with its link, the chain block, where the key comes from, the first run", () => {
    expect(CHAIN_LINES).toEqual(["chain:", "  rpc: http://127.0.0.1:8545", '  contract: ""'])
    expect(FOUNDRY_URL).toBe("https://github.com/foundry-rs/foundry")
    for (const lang of LANGS) {
      const steps = COPY[lang].get.chain.steps
      expect(steps, lang).toHaveLength(5)
      expect(steps[0], lang).toMatch(/Foundry.*`anvil`/)
      expect(steps[1], lang).toContain("`serv.yaml`")
      expect(steps[2], lang).toMatch(/`SERV_KEY`.*`anvil`/)
      expect(steps[3], lang).toContain("`serv up`")
      expect(steps[4], lang).toContain("`contract`")
    }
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
    expect(COPY.en.hero.proof).toBe("Serv is checked on a local chain only. Do not put anything of value on it.")
    expect(COPY.id.hero.proof).toBe("Serv diperiksa di blockchain lokal saja. Jangan taruh apa pun yang berharga di dalamnya.")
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
      "Packages from pip and npm, and frameworks",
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
    // The rent is a cost of what exists, a test only, with no "can be rented": it stands under Pricing, with every cost.
    for (const lang of LANGS) for (const [path, value] of leaves(COPY[lang])) expect(value, `${lang} ${path}`).not.toMatch(/can be rented|bisa disewa/i)
  })

  it("gives every part that is coming soon a line that says what comes", () => {
    for (const lang of LANGS) for (const item of COPY[lang].limits.items.filter((entry) => entry.soon)) expect(item.body, `${lang}: ${item.title}`).toBeTruthy()
  })

  it("names under Coming soon what the cards say is coming soon: the other languages, and pip, npm and frameworks", () => {
    const soon = COPY.en.limits.items.filter((item) => item.soon).map((item) => item.title)
    expect(COPY.en.runs.entries[1].body).toContain("programs in Rust, C, PHP, Ruby, Java and .NET are coming soon")
    expect(soon).toContain("Programs in Rust, C, PHP, Ruby, Java and .NET")
    expect(COPY.en.runs.entries[2].body).toContain("packages from pip or npm, and frameworks, are coming soon")
    expect(soon).toContain("Packages from pip and npm, and frameworks")
  })

  it("lists every cost under Pricing: free under the AGPL, a commercial licence, gas for writes, rent as a test contract, nothing for users, no token, no dashboard, no hosted service", () => {
    expect(COPY.en.pricing.title).toBe("Pricing")
    expect(COPY.id.pricing.title).toBe("Harga")
    expect(COPY.en.pricing.lede).toBe("Serv is free and open source under the AGPL-3.0, for any purpose, at home or at work.")
    expect(COPY.id.pricing.lede).toBe("Serv gratis dan sumber terbuka di bawah AGPL-3.0, untuk tujuan apa pun, di rumah atau di kantor.")
    expect(COPY.en.pricing.licence).toBe("Where the AGPL does not fit, a commercial licence is available.")
    expect(COPY.id.pricing.licence).toBe("Jika AGPL tidak cocok, tersedia lisensi komersial.")
    // The source sells a commercial licence (COMMERCIAL_LICENSE.md), so the page never says there is no price.
    for (const lang of LANGS) for (const [path, value] of leaves(COPY[lang])) expect(value, `${lang} ${path}`).not.toMatch(/no price|tidak ada harga|tanpa harga/i)
    expect(COPY.en.pricing.items).toEqual([
      "Every write to a chain is a transaction, and the account in `SERV_KEY` pays its gas; reads are answered from memory and cost nothing.",
      "Rent is paid by the hour in a stablecoin: a contract in the repository, checked on a local chain with a test token only, never with real money.",
      "The people who use an app pay nothing and need no wallet.",
      "There is no token to buy and no dashboard.",
      "There is no hosted service; the commercial licence file allows PT Efolusi Dunia Teknologi to build paid products and services on Serv, such as a cloud service.",
    ])
    expect(COPY.id.pricing.items).toHaveLength(COPY.en.pricing.items.length)
    // One list of every cost: the rent stands here and nowhere else on the page.
    for (const lang of LANGS) {
      const rent = leaves(COPY[lang]).filter(([, value]) => /stablecoin/i.test(value)).map(([path]) => path)
      expect(rent, lang).toEqual(["pricing.items.1"])
    }
  })

  it("names the way to get Serv by what it is, building from source, in the header, the hero, the section and the footer", () => {
    // Nothing can be downloaded until there is a release, so no label promises a download.
    expect(COPY.en.get.title).toBe("Build Serv from source")
    expect(COPY.id.get.title).toBe("Bangun Serv dari kode sumber")
    for (const lang of LANGS) {
      const c = COPY[lang]
      const label = c.header.download
      expect(c.hero.build, lang).toBe(label)
      expect(c.footer.product.links.find((link) => link.href === "#get")?.label, lang).toBe(label)
      for (const [path, value] of leaves(c)) {
        // The S3 API "uploads and downloads files" (mengunduh): a verb of the aws command, not a label of Serv.
        if (path === "runs.entries.5.body") continue
        expect(value, `${lang} ${path}`).not.toMatch(/download|unduh/i)
      }
    }
    expect(COPY.en.get.lede).toBe("You get Serv by building it from source, with git and Go 1.27.5 or newer.")
    expect([COPY.en.get.releases, COPY.id.get.releases]).toEqual(["Releases", "Rilis"])
  })

  it("says which systems Serv is built and tested on, as the README and the design say", () => {
    expect(COPY.en.get.systems).toBe(
      "CI builds and tests Serv on Linux, on amd64 and arm64. A node that runs WebAssembly apps needs amd64 with SSE4.1, or arm64; Linux programs run on any processor. Other systems are not tested in CI.",
    )
    expect(COPY.id.get.systems.endsWith("Sistem lain tidak diuji di CI.")).toBe(true)
    // The README names no other system: the page claims none, and says so.
    for (const lang of LANGS) for (const [path, value] of leaves(COPY[lang])) expect(value, `${lang} ${path}`).not.toMatch(/macOS|Windows/)
  })

  it("explains the first picture in a caption: what it shows, and that an agent is optional", () => {
    expect(COPY.en.hero.thread.caption).toContain("AI agent")
    expect(COPY.en.hero.thread.caption).toContain("Serv needs no agent")
    expect(COPY.id.hero.thread.caption).toContain("Serv tidak memerlukan agen")
  })

  it("says the counts of the sample as serv wrote them: the code, then the files of the site in their entries", () => {
    expect(COPY.en.hero.thread.checked).toBe(`Serv checked the code before it wrote anything, then wrote the code, and the ${GUESTBOOK_SITE_FILES} files of the site in ${GUESTBOOK_ENTRIES} entries.`)
    expect(HERO_UP.output?.[1]).toBe(`serv: guestbook: site of ${GUESTBOOK_SITE_FILES} files, ${GUESTBOOK_ENTRIES} entries written`)
  })

  it("counts the kinds of app the lead names, and names each", () => {
    expect(COPY.en.runs.lede.startsWith("Three kinds of app run today: Go compiled to WebAssembly, a Linux program, and a container image or a compose file.")).toBe(true)
    expect(COPY.id.runs.lede.startsWith("Tiga jenis aplikasi sudah berjalan:")).toBe(true)
    expect(COPY.en.runs.entries.slice(0, 3).map((entry) => entry.title)).toEqual(["Go compiled to WebAssembly", "A Linux program", "Container images and compose files"])
  })

  it("names the header as the header standard does: Product, Pricing, Docs (Compare waits for its page), GitHub and Download", () => {
    expect(COPY.en.header.nav).toEqual({ product: "Product", pricing: "Pricing", docs: "Docs" })
    expect(COPY.id.header.nav).toEqual({ product: "Produk", pricing: "Harga", docs: "Dokumentasi" })
    expect([COPY.en.header.github, COPY.en.header.download, COPY.en.header.openMenu, COPY.en.header.closeMenu]).toEqual(["GitHub", "Build from source", "Open menu", "Close menu"])
    expect([COPY.id.header.github, COPY.id.header.download, COPY.id.header.openMenu, COPY.id.header.closeMenu]).toEqual(["GitHub", "Bangun dari kode sumber", "Buka menu", "Tutup menu"])
    // The Docs link says what it opens: the README on GitHub, which holds the guide and links the two docs.
    expect(COPY.en.header.docsName).toBe("Docs, the README on GitHub")
    expect(COPY.id.header.docsName).toBe("Dokumentasi, README di GitHub (bahasa Inggris)")
    // The same, as the text a sighted reader sees: the tooltip in the bar, the words after Docs in the phone menu.
    expect([COPY.en.header.docsTip, COPY.id.header.docsTip]).toEqual(["The README on GitHub", "README di GitHub (bahasa Inggris)"])
    // The name of a link holds its visible word (WCAG 2.5.3, label in name).
    for (const lang of LANGS) expect(COPY[lang].header.docsName.startsWith(COPY[lang].header.nav.docs)).toBe(true)
    expect(COPY.en.header.homeLabel).toBe("Serv home")
    expect(COPY.id.header.homeLabel).toBe("Beranda Serv")
  })

  it("says what is not proved, in the sentence that makes the claim", () => {
    // A statically linked program: Go runs, the other languages are coming soon. Compose: many files run, not all, and the list is linked.
    expect(COPY.en.runs.entries[1].body).toContain("Go programs run today; Python and Node.js run from a container image, below;")
    expect(COPY.id.runs.entries[1].body).toContain("Program Go sudah berjalan; Python dan Node.js berjalan dari image kontainer, di bawah;")
    // Node.js runs as the package of Alpine: no official image of it exists for the processor (docs/compatibility.md).
    expect(COPY.en.runs.entries[2].body).toContain("Node.js 22 as the package of Alpine 3.22, since no official Node.js image exists for `linux/riscv64`")
    expect(COPY.en.runs.entries[2].body).not.toMatch(/Images of Python 3\.13 and Node\.js 22 run as they are/)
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

  it("explains the court in plain words: the stake, the claim, the court contract and bare machine code; staked nodes are coming soon", () => {
    const body = (lang: "en" | "id") => COPY[lang].limits.items.find((item) => item.title === (lang === "en" ? "Disputes" : "Sengketa"))?.body ?? ""
    expect(body("en")).toContain("with a stake, an amount it puts down, and that post is a claim")
    expect(body("en")).toContain("the court contract, which has no owner, takes that step itself")
    expect(body("en")).toContain("bare machine code only: a program for Serv's RISC-V machine that runs without Linux")
    expect(body("en")).not.toContain("Nodes have no stakes yet")
    expect(body("id")).toContain("stake, yaitu sejumlah dana yang dipertaruhkannya")
    expect(COPY.en.limits.items.find((item) => item.title === "A network of nodes with stakes")?.soon).toBe(true)
    expect(COPY.id.limits.items.find((item) => item.title === "Jaringan node dengan stake")?.soon).toBe(true)
  })

  it("names the licence as the LICENSE file does, and nothing more", () => {
    expect(COPY.en.get.licence).toContain("the GNU Affero General Public License, version 3.")
    expect(COPY.id.get.licence).toContain("GNU Affero General Public License versi 3.")
    expect(COPY.en.footer.project.links.map((l) => l.label)).toContain("Licence (GNU AGPL version 3)")
    expect(COPY.id.footer.project.links.map((l) => l.label)).toContain("Lisensi (GNU AGPL versi 3, bahasa Inggris)")
    for (const lang of LANGS)
      for (const [path, value] of leaves(COPY[lang])) {
        expect(value, `${lang} ${path}`).not.toMatch(/\bMIT\b|\bApache\b/i)
        // The commercial licence is named under Pricing only, where its link is.
        if (!path.startsWith("pricing.")) expect(value, `${lang} ${path}`).not.toMatch(/commercial licen[cs]e|lisensi komersial/i)
      }
  })

  it("says the hosted service as the commercial licence file has it: none, and a cloud service is a use the company may make", () => {
    expect(COPY.en.pricing.items.at(-1)).toContain("such as a cloud service")
    expect(COPY.id.pricing.items.at(-1)).toContain("misalnya layanan cloud")
    // Never the old "no hosted service" alone, which the licence file seemed to contradict.
    for (const lang of LANGS) expect(COPY[lang].pricing.items.join(" "), lang).not.toMatch(/no token to buy and no hosted service|tidak ada layanan terkelola\./i)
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
    String(REQUEST_STEPS_MILLIONS), // the steps a request may take
    ...REQUEST_SECONDS.map(String), // and about how long they take
    String(S3_OBJECT_MIB), // the largest object of the S3 API
    String(S3_PARTS_MIB), // the size above which the aws command sends a file in parts
    "3.13", // Python 3.13
    "22", // Node.js 22
    "3.22", // Alpine 3.22, whose package of Node.js 22 runs
    "3", // version 3 of the licence
    String(GUESTBOOK_SITE_FILES), // the files of the guestbook's site, said in the hero's thread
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
    expect(seen.has(String(REQUEST_STEPS_MILLIONS))).toBe(true)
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

  it("says server and database in Indonesian, as the shared glossary does", () => {
    for (const [path, value] of leaves(COPY.id)) expect(value, `id ${path}`).not.toMatch(/peladen|basis[ -]?data|pangkalan data/i)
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

// The Indonesian page links files that are in English (the README, the docs, the skill, the licences, the issues):
// each such link says so, "(bahasa Inggris)", so a reader knows before the click. The English page needs no mark.
describe("links to files in English", () => {
  const ENGLISH = "bahasa Inggris"
  it("say so on the Indonesian page, and only there", () => {
    const id = COPY.id
    const marked = [
      id.header.docsName,
      id.header.docsTip,
      id.runs.entries[2].more?.label ?? "",
      id.pricing.licenceLink,
      id.get.agentLink,
      id.get.chain.foundry,
      ...id.footer.project.links.filter((link) => [ISSUES_URL, COMPATIBILITY_URL, DESIGN_URL, SKILL_URL, LICENSE_URL].includes(link.href)).map((link) => link.label),
    ]
    expect(marked).toHaveLength(11)
    for (const label of marked) expect(label, label).toContain(ENGLISH)
    for (const [path, value] of leaves(COPY.en)) expect(value, path).not.toMatch(/\(English\)|bahasa Inggris/)
  })

  it("leave the links to Indonesian pages unmarked: the terms and privacy of Efolusi in Indonesian", () => {
    for (const link of COPY.id.footer.legal.links) expect(link.label).not.toContain(ENGLISH)
  })
})

describe("the meta description", () => {
  it("says the same in both languages: an app, its database and its files", () => {
    expect(COPY.en.meta.description).toContain("an app, its database and its files")
    expect(COPY.id.meta.description).toContain("aplikasi, database-nya, dan berkasnya")
  })
})

