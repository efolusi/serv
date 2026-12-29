/**
 * All text of the landing page, in English and Indonesian.
 *
 * COPY RULE: every claim here is backed by the source, the docs or the output of the command line
 * (the sgnd/serv repository, REPO_URL) at CHECKED_COMMIT. There is no release and no tag, so the page names
 * no version and never the commit (a version without a tag points at nothing a reader can fetch). When the
 * commit moves, the page is read again against the new source,
 * then CHECKED_COMMIT and the `ref:` of .github/workflows/ci.yml move together (test/ci.test.ts keeps
 * the two in step). Nothing planned is advertised as existing: a part that is not built yet stands in
 * the "limits" section with a "Coming soon" label (`soon`), and a limit of what is built is said plainly.
 *
 * Each sentence of the page is pinned to the place in that source that carries its fact:
 * test/page-facts.ts is the list, test/page-facts.test.ts checks that every sentence below is in it,
 * in both languages, and (with SERV_CLI_DIR) that the source says it. A sentence that is not in the
 * list fails the test, so a claim cannot be added without a source.
 *
 * Both languages share one type, so a missing key fails the type check. Backticks in a string render
 * as inline code (see Inline in components/features/landing/words.tsx). The product name is Serv, with a
 * capital, in prose and in both languages; a command stays `serv` in code form, as it is typed, and a file
 * name such as serv.yaml is written as it is. A sentence ends in a full stop and
 * has no full stop inside it, so the list can split the text at ". ".
 */

import {
  CONTACT_EMAIL,
  COMPATIBILITY_URL,
  DESIGN_URL,
  EFOLUSI_URL,
  ISSUES_URL,
  LICENSE_URL,
  PLATFORM_PRIVACY_URL,
  PLATFORM_TERMS_URL,
  REPO_URL,
  SKILL_URL,
} from "../addresses"
import { CLI_HOLDER, LEGAL_ENTITY } from "../legal"

export type Lang = "en" | "id"

export const LANGS: readonly Lang[] = ["en", "id"]

export const PATHS: Record<Lang, string> = { en: "/", id: "/id" }

/** The commit of serv whose source, docs and output the page was checked against. */
export const CHECKED_COMMIT = "5b80134"

/**
 * Numbers the page states in its sentences. test/cli-source.test.ts reads each from the source or the
 * docs of the checked commit. Numbers inside a command or a sample are the command's own.
 */
export const GO_VERSION = "1.27.5"
export const SIZE_COUNT = 130
/** How long a request of a Linux program may take: so many million steps, in about so many to so many seconds. */
export const REQUEST_STEPS_MILLIONS = 500
export const REQUEST_SECONDS = [10, 20] as const
/** The largest object the S3 API of a node takes, and the size above which the `aws` command sends a file in parts. */
export const S3_OBJECT_MIB = 16
export const S3_PARTS_MIB = 8

type Step = { command: string; output?: readonly string[] }
export type { Step }

/** A command a person types and what it printed. A step without output printed nothing, or runs on. */
const step = (command: string, ...output: string[]): Step => ({ command, ...(output.length ? { output } : {}) })

/**
 * How a person gets serv today, in one sequence: there is no release, so it is built from source. The first three
 * lines are the README's own ("Try it"); `go install` writes the program to the bin folder of `go env GOPATH` when
 * GOBIN is not set (`go help install`), so the fourth line puts that folder on the PATH, and every later command
 * of the page is the bare `serv ...` that the README's later examples use too.
 */
export const BUILD_COMMANDS = [
  "git clone https://github.com/sgnd/serv",
  "cd serv",
  "go install ./cmd/serv",
  'export PATH="$(go env GOPATH)/bin:$PATH"',
  "serv version",
] as const
export const RUN_COMMANDS = ["cd examples/guestbook", "serv up"] as const

/** The chain block of serv.yaml for a local chain: README, "On an EVM chain". */
export const CHAIN_LINES = ["chain:", "  rpc: http://127.0.0.1:8545", '  contract: ""'] as const

/** `serv deploy` with its one flag at its default, and the file the command's own message names (cmd/serv/main.go). */
export const DEPLOY_STEPS: readonly Step[] = [step("serv deploy -node http://127.0.0.1:7377 app.wasm")]

/**
 * What `serv up` wrote for the site of the guestbook example: the counts of its second line below. Each file of
 * the site is two entries, its blob and its place in the site (DeploySite in internal/node/node.go). The code is
 * written apart from these, in entries of its own (the first line).
 */
export const GUESTBOOK_SITE_FILES = 3
export const GUESTBOOK_ENTRIES = 6

/**
 * A real run of `serv up` in examples/guestbook on a chain held in memory (no real chain, no key): the try
 * of the agent in the hero's thread. The words are serv's own, so they are the same in both languages. The
 * hash of the code is shortened at the ellipsis. The byte count and the hash are those of one build: each
 * build gives its own, also with the same Go (Go 1.27.4 on macOS gave 2935307, 2935446 and 2935447 bytes in
 * three builds). The words and the count of entries are the same.
 */
export const HERO_UP: Step = step(
  "serv up",
  "serv: guestbook: code deployed, 2935307 bytes, hash f3a59148…444263d5",
  `serv: guestbook: site of ${GUESTBOOK_SITE_FILES} files, ${GUESTBOOK_ENTRIES} entries written`,
  'serv: http://127.0.0.1:7378, app "guestbook", chain in memory (lost on exit)',
)

/** The file of the example, without its comments: examples/guestbook/serv.yaml. */
export const FILE_LINES = [
  "apps:",
  "  guestbook:",
  "    listen: 127.0.0.1:7378",
  "    build: [go, build, -trimpath, -buildmode=c-shared, -o, guestbook.wasm, .]",
  "    build_env: [GOOS=wasip1, GOARCH=wasm]",
  "    code: guestbook.wasm",
  "    site: site",
] as const
export const FILE_STEPS: readonly Step[] = [step("serv up")]

/** A Go program that prints one line, built for Linux on RISC-V and run in Serv's own machine. */
export const LINUX_STEPS: readonly Step[] = [
  step("GOOS=linux GOARCH=riscv64 CGO_ENABLED=0 go build -o app ."),
  step(
    "serv run app",
    "hello from a program in serv's machine",
    "steps: 518927",
    "hash:  ede682f8…4010052c",
    "state: exited with code 0",
  ),
]
/** From the README, "A compose file". Not run for the page. */
export const COMPOSE_STEPS: readonly Step[] = [step("cd examples/compose"), step("serv up")]

/** The services by hand, on a node of `serv dev`. Outputs are what the node answered. */
export const SQL_STEPS: readonly Step[] = [
  step("serv dev"),
  step(`curl -d '{"sql":"CREATE TABLE note (id INTEGER PRIMARY KEY, text TEXT)"}' http://127.0.0.1:7377/_serv/sql`, '{"changes":0,"last_insert_rowid":0}'),
  step(`curl -d '{"sql":"INSERT INTO note (text) VALUES (?)","args":["hello"]}' http://127.0.0.1:7377/_serv/sql`, '{"changes":1,"last_insert_rowid":1}'),
  step(`curl -d '{"sql":"SELECT * FROM note"}' http://127.0.0.1:7377/_serv/sql/query`, '{"columns":["id","text"],"rows":[[1,"hello"]]}'),
]
export const KV_STEPS: readonly Step[] = [
  step("curl -X PUT -d 'hello' http://127.0.0.1:7377/_serv/kv/greeting"),
  step("curl http://127.0.0.1:7377/_serv/kv/greeting", "hello"),
]
export const REDIS_STEPS: readonly Step[] = [
  step("serv dev -redis 127.0.0.1:6379"),
  step("redis-cli set greeting hello", "OK"),
  step("redis-cli get greeting", "hello"),
]
/** From the README, "Postgres". Not run for the page. */
export const POSTGRES_STEPS: readonly Step[] = [
  step("serv dev -postgres 127.0.0.1:5432"),
  step(`psql "host=127.0.0.1 port=5432 sslmode=disable" -c "CREATE TABLE notes (id INTEGER PRIMARY KEY, body TEXT)"`),
]

/** From the README, "Who can read an app". Not run for the page. */
export const KEY_STEPS: readonly Step[] = [step("serv key")]
export const READERS_LINES = ["apps:", "  shop:", "    readers: [node-of-a-friend.pub]"] as const

/** From the README, "Many apps in one node". Not run for the page. */
export const HOST_STEPS: readonly Step[] = [
  step("printf 'shop\\nblog 0x...\\n' > apps.txt"),
  step("serv host -rpc <url> -contract 0x... -apps apps.txt"),
  step("curl http://shop.localhost:7378/"),
]

/**
 * A box on the page: a typed session or the lines of a file. `keeps`: a command of the box runs on and
 * the lines after it go in a second terminal; that is said under the box. Boxes whose lines come
 * from the README are named so in a comment beside their steps.
 */
export type BoxSpec = { steps: readonly Step[]; keeps?: boolean } | { file: readonly string[] }

/** From the README, "The services of an app": one object put into a bucket over the S3 API. */
export const S3_STEPS: readonly Step[] = [step("curl -X PUT -d 'meow' http://127.0.0.1:7377/_serv/s3/photos/cat.txt")]

/** The boxes of each entry of "What runs today", in the order of `runs.entries`. */
export const ENTRY_BOXES: readonly (readonly BoxSpec[])[] = [
  [{ file: FILE_LINES }, { steps: FILE_STEPS }],
  [{ steps: LINUX_STEPS }],
  [{ steps: COMPOSE_STEPS }],
  [{ steps: SQL_STEPS, keeps: true }, { steps: KV_STEPS }],
  [{ steps: REDIS_STEPS, keeps: true }, { steps: POSTGRES_STEPS, keeps: true }],
  [{ steps: S3_STEPS }],
  [{ steps: HOST_STEPS, keeps: true }],
]
/** The boxes of "Naming a reader". */
export const PRIVATE_BOXES: readonly BoxSpec[] = [{ steps: KEY_STEPS }, { file: READERS_LINES }]

type Item = { title: string; body: string }
/** A limit of what is built (a body), or a part that is not built yet (`soon`: shown with the Coming soon label). */
type Limit = { title: string; body?: string; soon?: true }
type Link = { label: string; href: string }
type Entry = { title: string; body: string; labels: readonly string[]; more?: Link }
type Card = { title: string; body: string; href: string }

export type Copy = {
  htmlLang: string
  ogLocale: string
  /** `card` is the tagline printed on the social card. */
  meta: { title: string; description: string; card: string }
  header: {
    homeLabel: string
    skipLabel: string
    navLabel: string
    /**
     * The header of every Efolusi product site: Product, Pricing, Compare, Docs. Compare is left out until
     * Serv has a page that compares it: the header links to nothing that does not exist.
     */
    nav: { product: string; pricing: string; docs: string }
    /** The language tool: a globe and the code of the language it switches to. Its name is "<name> (<code>)". */
    otherLanguage: { code: string; name: string; lang: Lang }
    themeToLight: string
    themeToDark: string
    github: string
    /** The name of the Docs link: its word, and what it opens (the README on GitHub, which links the two docs). */
    docsName: string
    /** What the Docs link opens, shown as its tooltip in the bar and after its word in the phone menu. */
    docsTip: string
    /**
     * The label of the filled tool at the end of the header, the Download place of the header standard. It says
     * what it does: there is no release to download, so it leads to building Serv from source (`#get`).
     */
    download: string
    openMenu: string
    closeMenu: string
  }
  hero: {
    before: string
    accent: string
    after: string
    sub: string
    build: string
    github: string
    proof: string
    /**
     * The picture of the hero: a Meridian Thread. A person asks their AI agent, which uses the Serv skill of
     * the repository, to put the guestbook on Serv; the agent tries it on a chain held in memory (HERO_UP),
     * asks before it writes to a chain, as the skill tells it to, and shows the app answering.
     */
    thread: {
      label: string
      person: string
      agent: string
      ask: string
      tried: string
      checked: string
      /** The summary of the `serv up` call: where it ran. */
      upWhere: string
      /** The label over the output of the call (Meridian's own is in English only). */
      result: string
      confirm: string
      confirmBody: string
      approved: string
      written: string
      /** The caption under the thread: what the picture shows, and that Serv needs no agent. */
      caption: string
    }
  }
  /** The row of four cards under the hero, in the tones cocoa, copper, sand and olive; each leads to its section. */
  cards: readonly Card[]
  how: {
    title: string
    lede: string
    logTitle: string
    log: readonly string[]
    replay: string
    nodes: readonly Item[]
    facts: readonly Item[]
  }
  runs: { title: string; lede: string; entries: readonly Entry[] }
  private: {
    title: string
    lede: string
    sealedTitle: string
    sealed: readonly string[]
    sealedNote: string
    visibleTitle: string
    visible: readonly string[]
    keyTitle: string
    keyLabel: string
    readersLabel: string
    note: string
  }
  limits: { title: string; lede: string; soon: string; items: readonly Limit[] }
  /**
   * What Serv costs, every cost in one list, where the header's Pricing goes. `licence` says the commercial licence
   * of the source exists; `licenceLink` names the link to it; `items` are the costs and the denials.
   */
  pricing: { title: string; lede: string; licence: string; licenceLink: string; items: readonly string[] }
  /**
   * Building Serv from source, in one sequence. `releases` names the release mark beside the Coming soon badge.
   * `systems` says where it is built and tested. `chain` is the setup of a local chain as numbered steps, with the
   * Foundry link and the label of the serv.yaml block. `deploy` says how a running node takes new code.
   */
  get: {
    title: string
    lede: string
    releases: string
    label: string
    next: string
    nextLabel: string
    note: string
    systems: string
    chain: { title: string; steps: readonly string[]; foundry: string; fileLabel: string }
    deploy: { title: string; body: string; label: string }
    licence: string
    agentLead: string
    agentLink: string
  }
  /** What is said under a box: see BoxSpec. */
  session: { keeps: string }
  errors: { title: string; body: string; retry: string; reload: string }
  notFound: { title: string; body: string; home: string }
  band: { before: string; accent: string; after: string }
  footer: {
    tag: string
    product: { title: string; links: readonly Link[] }
    project: { title: string; links: readonly Link[] }
    legal: { title: string; links: readonly Link[] }
    /**
     * The person-and-company line of every product site, in the form of efolusi/cops at its newest release v0.4.11
     * (lib/site/i18n.ts, footer.rights): "© year company. cli holder, licence. marks" (rightsLine below).
     */
    cli: string
    licence: string
    marks: string
    madeIn: string
  }
}

const en: Copy = {
  htmlLang: "en",
  ogLocale: "en_US",
  meta: {
    title: "Serv · Run apps from a chain instead of a server",
    description:
      "Open-source software that runs an app, its database and its files from an ordered log on an EVM chain. Checked on a local chain only.",
    card: "Run apps from a chain instead of a server",
  },
  header: {
    homeLabel: "Serv home",
    skipLabel: "Skip to content",
    navLabel: "Page sections",
    nav: { product: "Product", pricing: "Pricing", docs: "Docs" },
    otherLanguage: { code: "ID", name: "Bahasa Indonesia", lang: "id" },
    themeToLight: "Switch to light theme",
    themeToDark: "Switch to dark theme",
    github: "GitHub",
    docsName: "Docs, the README on GitHub",
    docsTip: "The README on GitHub",
    download: "Build from source",
    openMenu: "Open menu",
    closeMenu: "Close menu",
  },
  hero: {
    before: "Run an app and its database from ",
    accent: "a chain",
    after: " instead of a server you keep alive.",
    sub: "Every write goes into an ordered log on an EVM chain. Any computer that runs Serv replays that log into the same app, the same database and the same files.",
    build: "Build from source",
    github: "View the source on GitHub",
    proof: "Serv is checked on a local chain only. Do not put anything of value on it.",
    thread: {
      label: "You ask your AI agent to put the guestbook on Serv",
      person: "You",
      agent: "Your agent",
      ask: "Put my guestbook on Serv: the site, the Go code and its data.",
      tried: "I'll try it on a chain held in memory.",
      checked: `Serv checked the code before it wrote anything, then wrote the code, and the ${GUESTBOOK_SITE_FILES} files of the site in ${GUESTBOOK_ENTRIES} entries.`,
      upWhere: "in examples/guestbook",
      result: "Result",
      confirm: "Write it to the chain in serv.yaml?",
      confirmBody: "Every write costs gas, and what goes on a chain stays there for good.",
      approved: "You said yes.",
      written: "Written. Your node replays the log and serves the guestbook at `127.0.0.1:7378`.",
      caption:
        "The picture shows an AI agent that uses the Serv skill and runs `serv up` for you. Serv needs no agent: you can type the same commands yourself.",
    },
  },
  cards: [
    {
      title: "No server to keep alive",
      body: "The app, its code and its data live in one ordered log on the chain. Any computer that runs Serv can serve it.",
      href: "#how",
    },
    {
      title: "The services an app needs",
      body: "SQL, key-value storage, a cache, a queue and files, with Redis and Postgres clients.",
      href: "#runs",
    },
    {
      title: "Start from a compose file",
      body: "`serv up` reads a `docker-compose.yml`, and its services become one app.",
      href: "#runs",
    },
    {
      title: "Private unless you say public",
      body: "Only the owner of an app and the readers the owner names can open what it writes.",
      href: "#private",
    },
  ],
  how: {
    title: "A log on the chain, replayed by any node",
    lede: "For each app, Serv keeps one ordered list of writes on an EVM chain: the code of the app, its files and every request that changes something. A node, any computer that runs Serv, reads the list from the start and works out the state of the app and its services.",
    logTitle: "On the chain, for one app",
    log: [
      "The code of the app",
      "A file of its site",
      "A request that changes something",
      "A value for key-value storage",
      "A job pushed to a queue",
    ],
    replay: "Replayed in order by",
    nodes: [
      { title: "A node on one computer", body: "The app and its services, built from the log." },
      { title: "A node on another", body: "The same, built from the same log, with an account of its own." },
    ],
    facts: [
      {
        title: "Any node replaces any other",
        body: "A node keeps nothing that the chain cannot give back. Checked on a local chain: a second node with another account read the chain and reached the same state root.",
      },
      { title: "Reads come from memory", body: "A read is answered from the memory of a node. Only writes cost gas and wait for a block." },
      {
        title: "History is checked",
        body: "A node checks every entry against the head hash kept in the contract, so the log cannot be rewritten unseen. A failed request changes nothing, on every node alike.",
      },
    ],
  },
  runs: {
    title: "What runs today",
    lede: "Three kinds of app run today: Go compiled to WebAssembly, a Linux program, and a container image or a compose file. Each gets SQL, key-value storage, a cache, a queue and files, all kept in the log. One node can also serve many apps that are on the chain.",
    entries: [
      {
        title: "Go compiled to WebAssembly",
        body: "`serv up` reads a file that names the app, its code and its static site. The app uses the Serv SDK: a `GET` is a question that the node answers from its state, and every other method is written to the chain first. Run `serv up` again after a change: only files and code that changed are written.",
        labels: ["The serv.yaml of the guestbook example", "Command: bring up the app"],
      },
      {
        title: "A Linux program",
        body: "A statically linked program for 64-bit RISC-V, such as a Go server built on `net/http`. Go programs run today; Python and Node.js run from a container image, below; programs in Rust, C, PHP, Ruby, Java and .NET are coming soon. It runs in Serv's own machine, which answers the system calls itself. A program can bring its files along: the app is then a package, the program with the files and folders it finds when it runs. In `serv.yaml`, `files:` names the folder and `serv up` packs it with the code; an archive made with `tar` works the same. What the program writes is stored for the app and lies over the files of the package.",
        labels: ["Commands: build a Go program for Linux on RISC-V, then run it in Serv's machine"],
      },
      {
        title: "Container images and compose files",
        body: "From an ordinary Dockerfile, or a `docker-compose.yml` whose services become one app. Python 3.13 runs from its official image as it is, and Node.js 22 as the package of Alpine 3.22, since no official Node.js image exists for `linux/riscv64`; packages from pip or npm, and frameworks, are coming soon. `postgres` is the official image, run as it is; `redis` is the one Serv has itself. Docker builds the images for `linux/riscv64`, and is not needed after that. A compose file runs in part: an image has to exist for `linux/riscv64`, several keys and images are refused, the app can make no calls to the outside, and work between requests does not happen. The example takes about a minute and a half to start.",
        labels: ["Commands: bring up the compose example"],
        more: { label: "What works, key by key (docs)", href: COMPATIBILITY_URL },
      },
      {
        title: "SQL, key-value, cache, queue and files",
        body: "A SQLite database inside the state machine, over HTTP, and the rest on the same address, `127.0.0.1:7377` by default in `serv dev`. Every node ends with the same database file, byte for byte. SQL whose result could differ between nodes is refused: `random()`, the date and time functions, `PRAGMA`, `ATTACH`.",
        labels: ["Commands: start a node, create a table, insert a row, read it back", "Commands: write a value, read it back"],
      },
      {
        title: "Redis and Postgres clients",
        body: "A node started with `-redis` or `-postgres` answers Redis clients or Postgres drivers on a local address. Neither asks for a password. A Linux program inside an app reaches both with the client or the driver it already uses, at `DATABASE_URL` and `REDIS_URL`. Inside an app, the Postgres driver has real transactions with `BEGIN`, `COMMIT`, `ROLLBACK` and savepoints; when another connection wrote in between, `COMMIT` fails with `40001` and the program tries again. Strings, hashes, sets, sorted sets, lists, counters, expiry and transactions work in Redis; streams, publish and subscribe, scripts and `BLPOP` do not yet. The Postgres SQL is SQLite's, so `\\d` and the Postgres catalogs are not there, and a client from outside has no transaction that spans more than one statement. For the real server, use the official `postgres` image in a compose file.",
        labels: ["Commands: start a node with Redis, set and get a value", "Commands: start a node with Postgres, create a table with psql"],
      },
      {
        title: "The S3 API",
        body: `A node also answers the S3 API, at \`/_serv/s3\` of its services address, in path style. The \`aws\` command makes a bucket, uploads and downloads files, lists them and removes them. An object holds up to ${S3_OBJECT_MIB} MiB, and putting the same object again writes nothing. Uploads in parts do not work yet, so raise the \`multipart_threshold\` of the \`aws\` command for a file above ${S3_PARTS_MIB} MiB. Copies, tags, versions, access keys and private objects do not work yet, and \`aws s3 sync\` sends every file each time.`,
        labels: ["Command: put one object in a bucket"],
      },
      {
        title: "Many apps in one node",
        body: "`serv host` runs one node for many apps that are on the chain, each at its own name. The apps are listed in a file, one on a line, with the account each belongs to when that is not the account of the node. Add a line and that app starts; take one out and it stops, and the other apps go on. While the chain does not answer, reading goes on and writing waits. All apps of a node write with one account, one transaction after the other.",
        labels: ["Commands: list two apps in a file, run one node for them, open one of them"],
      },
    ],
  },
  private: {
    title: "Private unless the owner says public",
    lede: "What an app writes to the chain is sealed. Only the owner and the readers the owner names can open it, and every node that runs the app is among them.",
    sealedTitle: "Sealed on the chain",
    sealed: ["The code of the app and its files", "Its variables", "Every request that changes something, with its cookies"],
    sealedNote: "Entries are sealed with XChaCha20-Poly1305. Each reader gets the key sealed with ML-KEM-768 and X25519 together.",
    visibleTitle: "Still visible on the chain",
    visible: [
      "When something is written, and by which account",
      `About how large it is, filled up to about ${SIZE_COUNT} sizes`,
      "That the app exists, how many readers it has, and when they change",
      "That a reading key is the same one as in another app",
    ],
    keyTitle: "Naming a reader",
    keyLabel: "Command: print the public reading key of this computer",
    readersLabel: "serv.yaml: the readers of an app",
    note: "A friend prints their key with `serv key` and you put it under `readers:`. An app that everybody may read and check says `public: true`; an app is private from its first entry on, or never. Keep a copy of the reading key file that the first `serv up` on a chain makes: without it, and without a node that can still read the app, its data is lost for good.",
  },
  limits: {
    title: "Limits, and what is coming soon",
    lede: "The limits of Serv, and the parts that are coming soon.",
    soon: "Coming soon",
    items: [
      {
        title: "Checked on a local chain",
        body: "Everything was checked on a local EVM chain, with no more than two nodes and no load. Until the operator network exists, you run the nodes.",
      },
      {
        title: "Signatures are not post-quantum",
        body: "Accounts sign with the chain's own scheme, secp256k1, which a quantum computer can break. The keys that seal private apps are hybrid post-quantum. Signatures can change only after the chains support a new scheme.",
      },
      {
        title: "Limits of private apps",
        body: "A reader the owner takes off can still open entries until every node has read the new key, a few seconds.",
      },
      {
        title: "Slow computing, writes that cost gas",
        body: `A program runs in Serv's own RISC-V machine, far slower than a real processor: ${REQUEST_STEPS_MILLIONS} million instructions take about ${REQUEST_SECONDS[0]} to ${REQUEST_SECONDS[1]} seconds. Every write is a transaction that costs gas and waits for a block, so a busy write path does not fit.`,
      },
      {
        title: "Disputes",
        body: "A node can answer for the result of a program on the chain: it posts the hash of the result with a stake, an amount it puts down, and that post is a claim. Another node that ran the same program and got another result challenges it; the two halve the run until one step is left, and the court contract, which has no owner, takes that step itself. The wrong side loses its stake. The court judges bare machine code only: a program for Serv's RISC-V machine that runs without Linux.",
      },
      { title: "A tagged release and an installer", body: "The format of the log has changed between versions and may change again.", soon: true },
      { title: "A public test network", body: "A chain that anyone can use to try Serv, beside a local chain.", soon: true },
      { title: "A network of nodes with stakes", body: "Anyone may run a node, with a stake: it runs the app, serves its pages and posts the hash of its state to the chain.", soon: true },
      { title: "Disputes over the result of a Linux program", body: "A wrong result of a Linux program is proven wrong on the chain, as a wrong result of bare machine code is.", soon: true },
      { title: "Throwing away the keys of an app", body: "Throwing away the data key of a private app, the key its entries are sealed with.", soon: true },
      { title: "The judge for private apps", body: "The judge of one step on the chain, for an app whose entries are sealed.", soon: true },
      { title: "MySQL, MongoDB, Kafka, RabbitMQ, NATS and SQS", body: "A compose file with an image of MySQL, MongoDB or RabbitMQ is refused until then.", soon: true },
      { title: "A custom domain with TLS", body: "An app at a name of your own domain, with TLS; `serv host` serves the app shop at `shop.localhost` and the port of the node.", soon: true },
      { title: "Calls from an app to another computer", body: "Every node must see the same answer to such a call, so it needs a design of its own; an app reaches only its own services, programs and containers.", soon: true },
      { title: "Programs in Rust, C, PHP, Ruby, Java and .NET", body: "Built for Linux on 64-bit RISC-V, statically linked or with the C library of their image, as a Go program is.", soon: true },
      { title: "Packages from pip and npm, and frameworks", body: "Flask, Django and FastAPI for Python, Express and Next.js for Node.js.", soon: true },
    ],
  },
  pricing: {
    title: "Pricing",
    lede: "Serv is free and open source under the AGPL-3.0, for any purpose, at home or at work.",
    licence: "Where the AGPL does not fit, a commercial licence is available.",
    licenceLink: "Read the commercial licence",
    items: [
      "Every write to a chain is a transaction, and the account in `SERV_KEY` pays its gas; reads are answered from memory and cost nothing.",
      "Rent is paid by the hour in a stablecoin: a contract in the repository, checked on a local chain with a test token only, never with real money.",
      "The people who use an app pay nothing and need no wallet.",
      "There is no token to buy and no dashboard.",
      `There is no hosted service; the commercial licence file allows ${LEGAL_ENTITY} to build paid products and services on Serv, such as a cloud service.`,
    ],
  },
  get: {
    title: "Build Serv from source",
    lede: `You get Serv by building it from source, with git and Go ${GO_VERSION} or newer.`,
    releases: "Releases",
    label: "Commands: clone, build and install, put it on the PATH, print the version",
    next: "Then run the guestbook:",
    nextLabel: "Commands: run the guestbook example",
    note: "Its page opens at `http://127.0.0.1:7378`.",
    systems: "CI builds and tests Serv on Linux, on amd64 and arm64. A node that runs WebAssembly apps needs amd64 with SSE4.1, or arm64; Linux programs run on any processor. Other systems are not tested in CI.",
    chain: {
      title: "On a local chain",
      steps: [
        "Install Foundry and start a local chain with `anvil`.",
        "Add the chain to `serv.yaml`, as below: the `rpc` address of `anvil` and an empty `contract`.",
        "Set `SERV_KEY` to the private key of an account that `anvil` prints when it starts: that account pays the gas of every write, and the accounts of `anvil` hold no value anywhere.",
        "Run `serv up`: the first run puts the log contract on the chain and prints its address.",
        "Write that address into `contract`: with an empty `contract`, every `serv up` puts a new log contract on the chain.",
      ],
      foundry: "Foundry on GitHub",
      fileLabel: "serv.yaml: a local chain",
    },
    deploy: {
      title: "New code for a running node",
      body: "`serv deploy` gives a running node, at its services address, new code for its app: WebAssembly, a Linux program for RISC-V, a package or the archive of a container image. The services address is an address of its own, on this computer only, where a node takes requests for its services and new code: `serv dev` opens it at `127.0.0.1:7377`, and `serv node` and `serv up` open it when `-services` or `services:` names it. `-node` names that address, `http://127.0.0.1:7377` unless it is given, and the file after it is the new code. The node writes it to the chain, and every node of the app then runs it. Code that the check of a node refuses is refused first, with the reason, and the node gets nothing.",
      label: "Command: give a running node the code in app.wasm",
    },
    licence: "The source is on GitHub, and the `LICENSE` file in the repository is the GNU Affero General Public License, version 3.",
    agentLead: "For AI agents:",
    agentLink: "the Serv skill in the repository",
  },
  session: {
    keeps: "Keeps running. Use a second terminal for the rest.",
  },
  errors: {
    title: "Something went wrong",
    body: "An unexpected error occurred. Try again, or reload the page.",
    retry: "Try again",
    reload: "Reload the page",
  },
  notFound: {
    title: "This page is not here",
    body: "The link may be old, or the page may have moved.",
    home: "Go to Serv",
  },
  band: {
    before: "Read the ",
    accent: "source",
    after: ".",
  },
  footer: {
    tag: "Open-source software that runs apps from a chain.",
    product: {
      title: "Serv",
      links: [
        { label: "How it works", href: "#how" },
        { label: "Runs today", href: "#runs" },
        { label: "Private apps", href: "#private" },
        { label: "Limits", href: "#limits" },
        { label: "Build from source", href: "#get" },
      ],
    },
    project: {
      title: "Project",
      links: [
        { label: "Source on GitHub", href: REPO_URL },
        { label: "Open issues", href: ISSUES_URL },
        { label: "What runs today (docs)", href: COMPATIBILITY_URL },
        { label: "Design notes (docs)", href: DESIGN_URL },
        { label: "Agent skill", href: SKILL_URL },
        { label: "Licence (GNU AGPL version 3)", href: LICENSE_URL },
        { label: "More Efolusi products", href: EFOLUSI_URL },
        { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
      ],
    },
    legal: {
      title: "Legal",
      links: [
        { label: "Terms of service (Efolusi)", href: PLATFORM_TERMS_URL.en },
        { label: "Privacy policy (Efolusi)", href: PLATFORM_PRIVACY_URL.en },
      ],
    },
    cli: "The Serv command line ©",
    licence: "free software under AGPL-3.0",
    marks: "Logos of other products belong to their owners.",
    madeIn: "Made in Indonesia",
  },
}

const id: Copy = {
  htmlLang: "id",
  ogLocale: "id_ID",
  meta: {
    title: "Serv · Jalankan aplikasi dari blockchain tanpa server",
    description:
      "Perangkat lunak sumber terbuka yang menjalankan aplikasi, database-nya, dan berkasnya dari log berurutan di blockchain EVM. Diperiksa di blockchain lokal saja.",
    card: "Jalankan aplikasi dari blockchain tanpa server",
  },
  header: {
    homeLabel: "Beranda Serv",
    skipLabel: "Lewati ke konten",
    navLabel: "Bagian halaman",
    nav: { product: "Produk", pricing: "Harga", docs: "Dokumentasi" },
    otherLanguage: { code: "EN", name: "English", lang: "en" },
    themeToLight: "Ganti ke tema terang",
    themeToDark: "Ganti ke tema gelap",
    github: "GitHub",
    docsName: "Dokumentasi, README di GitHub (bahasa Inggris)",
    docsTip: "README di GitHub (bahasa Inggris)",
    download: "Bangun dari kode sumber",
    openMenu: "Buka menu",
    closeMenu: "Tutup menu",
  },
  hero: {
    before: "Jalankan aplikasi dan database-nya dari ",
    accent: "blockchain",
    after: " tanpa server yang harus dijaga.",
    sub: "Setiap penulisan masuk ke log berurutan di blockchain EVM. Komputer mana pun yang menjalankan Serv memutar ulang log itu menjadi aplikasi, database, dan berkas yang sama.",
    build: "Bangun dari kode sumber",
    github: "Lihat kode sumber di GitHub",
    proof: "Serv diperiksa di blockchain lokal saja. Jangan taruh apa pun yang berharga di dalamnya.",
    thread: {
      label: "Anda meminta agen AI Anda menaruh guestbook di Serv",
      person: "Anda",
      agent: "Agen Anda",
      ask: "Taruh guestbook saya di Serv: situsnya, kode Go-nya, dan datanya.",
      tried: "Saya akan mencobanya dulu di blockchain yang disimpan di memori.",
      checked: `Serv memeriksa kodenya sebelum menulis apa pun, lalu menulis kodenya, dan ${GUESTBOOK_SITE_FILES} berkas situsnya dalam ${GUESTBOOK_ENTRIES} entri.`,
      upWhere: "di examples/guestbook",
      result: "Hasil",
      confirm: "Tulis ke blockchain di serv.yaml?",
      confirmBody: "Setiap penulisan memakan gas, dan apa yang masuk ke blockchain tetap di sana selamanya.",
      approved: "Anda menyetujuinya.",
      written: "Sudah ditulis. Node Anda memutar ulang log dan melayani guestbook di `127.0.0.1:7378`.",
      caption:
        "Gambar ini menunjukkan agen AI yang memakai skill Serv dan menjalankan `serv up` untuk Anda. Serv tidak memerlukan agen: Anda bisa mengetik sendiri perintah yang sama.",
    },
  },
  cards: [
    {
      title: "Tanpa server yang harus dijaga",
      body: "Aplikasi, kodenya, dan datanya tinggal di satu log berurutan di blockchain. Komputer mana pun yang menjalankan Serv bisa melayaninya.",
      href: "#how",
    },
    {
      title: "Layanan yang dibutuhkan aplikasi",
      body: "SQL, penyimpanan key-value, cache, antrean, dan berkas, dengan klien Redis dan Postgres.",
      href: "#runs",
    },
    {
      title: "Mulai dari berkas compose",
      body: "`serv up` membaca `docker-compose.yml`, dan layanannya menjadi satu aplikasi.",
      href: "#runs",
    },
    {
      title: "Privat, kecuali Anda menyatakan publik",
      body: "Hanya pemilik aplikasi dan pembaca yang disebut pemilik yang bisa membuka apa yang ditulisnya.",
      href: "#private",
    },
  ],
  how: {
    title: "Log di blockchain, diputar ulang oleh node mana pun",
    lede: "Untuk setiap aplikasi, Serv menyimpan satu daftar penulisan berurutan di blockchain EVM: kode aplikasi, berkasnya, dan setiap permintaan yang mengubah sesuatu. Node, yaitu komputer mana pun yang menjalankan Serv, membaca daftar itu dari awal dan menghitung keadaan aplikasi beserta layanannya.",
    logTitle: "Di blockchain, untuk satu aplikasi",
    log: [
      "Kode aplikasi",
      "Sebuah berkas situsnya",
      "Permintaan yang mengubah sesuatu",
      "Sebuah nilai untuk penyimpanan key-value",
      "Sebuah tugas yang dimasukkan ke antrean",
    ],
    replay: "Diputar ulang berurutan oleh",
    nodes: [
      { title: "Node di satu komputer", body: "Aplikasi dan layanannya, disusun dari log." },
      { title: "Node di komputer lain", body: "Hal yang sama, disusun dari log yang sama, dengan akun sendiri." },
    ],
    facts: [
      {
        title: "Node mana pun bisa menggantikan yang lain",
        body: "Node tidak menyimpan apa pun yang tidak bisa dikembalikan blockchain. Diperiksa di blockchain lokal: node kedua dengan akun lain membaca blockchain dan mencapai akar keadaan (state root) yang sama.",
      },
      { title: "Pembacaan dari memori", body: "Pembacaan dijawab dari memori sebuah node. Hanya penulisan yang memakan gas dan menunggu sebuah blok." },
      {
        title: "Riwayat diperiksa",
        body: "Node memeriksa setiap entri terhadap hash kepala yang tersimpan di kontrak, jadi log tidak bisa ditulis ulang tanpa terlihat. Permintaan yang gagal tidak mengubah apa pun, di setiap node.",
      },
    ],
  },
  runs: {
    title: "Yang sudah berjalan",
    lede: "Tiga jenis aplikasi sudah berjalan: Go yang dikompilasi ke WebAssembly, program Linux, serta image kontainer atau berkas compose. Masing-masing mendapat SQL, penyimpanan key-value, cache, antrean, dan berkas, semuanya disimpan di log. Satu node juga bisa melayani banyak aplikasi yang ada di blockchain.",
    entries: [
      {
        title: "Go yang dikompilasi ke WebAssembly",
        body: "`serv up` membaca berkas yang menyebut aplikasi, kodenya, dan situs statisnya. Aplikasi memakai SDK Serv: `GET` adalah pertanyaan yang dijawab node dari keadaannya, dan setiap metode lain ditulis ke blockchain lebih dulu. Jalankan `serv up` lagi setelah ada perubahan: hanya berkas dan kode yang berubah yang ditulis.",
        labels: ["Berkas serv.yaml contoh guestbook", "Perintah: jalankan aplikasinya"],
      },
      {
        title: "Program Linux",
        body: "Program RISC-V 64-bit yang ditautkan secara statis, misalnya server Go berbasis `net/http`. Program Go sudah berjalan; Python dan Node.js berjalan dari image kontainer, di bawah; program Rust, C, PHP, Ruby, Java, dan .NET segera hadir. Program berjalan di mesin milik Serv sendiri, yang menjawab sendiri panggilan sistemnya. Program bisa membawa berkasnya sendiri: aplikasinya lalu menjadi paket, berisi program beserta berkas dan folder yang ditemukannya saat berjalan. Di `serv.yaml`, `files:` menyebut foldernya dan `serv up` mengemasnya bersama kode; arsip yang dibuat dengan `tar` juga bisa dipakai. Apa yang ditulis program disimpan untuk aplikasinya dan berada di atas berkas paket.",
        labels: ["Perintah: bangun program Go untuk Linux di RISC-V, lalu jalankan di mesin Serv"],
      },
      {
        title: "Image kontainer dan berkas compose",
        body: "Dari Dockerfile biasa, atau `docker-compose.yml` yang layanannya menjadi satu aplikasi. Python 3.13 berjalan dari image resminya apa adanya, dan Node.js 22 sebagai paket Alpine 3.22, karena image resmi Node.js tidak ada untuk `linux/riscv64`; paket pip atau npm, dan kerangka kerja, segera hadir. `postgres` adalah image resmi yang dijalankan apa adanya; `redis` adalah yang dimiliki Serv sendiri. Docker membuat image untuk `linux/riscv64`, dan tidak diperlukan lagi sesudahnya. Berkas compose hanya berjalan sebagian: image-nya harus ada untuk `linux/riscv64`, beberapa kunci dan image ditolak, aplikasi tidak bisa memanggil dunia luar, dan pekerjaan di antara permintaan tidak berjalan. Contohnya perlu sekitar satu setengah menit untuk mulai.",
        labels: ["Perintah: jalankan contoh compose"],
        more: { label: "Yang berjalan, kunci demi kunci (dokumen, bahasa Inggris)", href: COMPATIBILITY_URL },
      },
      {
        title: "SQL, key-value, cache, antrean, dan berkas",
        body: "Database SQLite di dalam mesin keadaan, lewat HTTP, dan sisanya di alamat yang sama, secara bawaan `127.0.0.1:7377` pada `serv dev`. Setiap node berakhir dengan berkas database yang sama, byte demi byte. SQL yang hasilnya bisa berbeda antarnode ditolak: `random()`, fungsi tanggal dan waktu, `PRAGMA`, `ATTACH`.",
        labels: ["Perintah: mulai node, buat tabel, tambah baris, baca kembali", "Perintah: tulis nilai, baca kembali"],
      },
      {
        title: "Klien Redis dan Postgres",
        body: "Node yang dimulai dengan `-redis` atau `-postgres` menjawab klien Redis atau driver Postgres di alamat lokal. Keduanya tidak meminta kata sandi. Program Linux di dalam aplikasi menjangkau keduanya dengan klien atau driver yang sudah dipakainya, di `DATABASE_URL` dan `REDIS_URL`. Di dalam aplikasi, driver Postgres punya transaksi sungguhan dengan `BEGIN`, `COMMIT`, `ROLLBACK`, dan savepoint; jika koneksi lain menulis di antaranya, `COMMIT` gagal dengan `40001` dan program mengulanginya. String, hash, set, sorted set, list, penghitung, masa berlaku, dan transaksi berfungsi di Redis; stream, publish dan subscribe, skrip, dan `BLPOP` belum. SQL Postgres-nya adalah SQL SQLite, jadi `\\d` dan katalog Postgres tidak ada, dan klien dari luar tidak punya transaksi yang mencakup lebih dari satu pernyataan. Untuk server Postgres sungguhan, pakai image resmi `postgres` dalam berkas compose.",
        labels: ["Perintah: mulai node dengan Redis, simpan dan ambil nilai", "Perintah: mulai node dengan Postgres, buat tabel dengan psql"],
      },
      {
        title: "API S3",
        body: `Node juga menjawab API S3, di \`/_serv/s3\` pada alamat layanannya, dengan gaya path. Perintah \`aws\` membuat bucket, mengunggah dan mengunduh berkas, menampilkan daftarnya, dan menghapusnya. Objek berisi paling banyak ${S3_OBJECT_MIB} MiB, dan menaruh objek yang sama lagi tidak menulis apa pun. Unggahan per bagian belum berfungsi, jadi naikkan \`multipart_threshold\` perintah \`aws\` untuk berkas di atas ${S3_PARTS_MIB} MiB. Salinan, tag, versi, kunci akses, dan objek privat belum berfungsi, dan \`aws s3 sync\` mengirim setiap berkas setiap kali.`,
        labels: ["Perintah: taruh satu objek di bucket"],
      },
      {
        title: "Banyak aplikasi dalam satu node",
        body: "`serv host` menjalankan satu node untuk banyak aplikasi yang sudah ada di blockchain, masing-masing di namanya sendiri. Aplikasinya ditulis dalam sebuah berkas, satu per baris, beserta akun pemiliknya jika itu bukan akun node tersebut. Tambahkan satu baris dan aplikasi itu mulai; hapus satu baris dan aplikasi itu berhenti, sementara aplikasi lain terus berjalan. Selama blockchain tidak menjawab, pembacaan tetap berjalan dan penulisan menunggu. Semua aplikasi di sebuah node menulis dengan satu akun, transaksinya satu per satu, bergantian.",
        labels: ["Perintah: tulis dua aplikasi dalam berkas, jalankan satu node untuk keduanya, buka salah satunya"],
      },
    ],
  },
  private: {
    title: "Privat, kecuali pemilik menyatakan publik",
    lede: "Apa yang ditulis aplikasi ke blockchain disegel. Hanya pemilik dan pembaca yang disebut pemilik yang bisa membukanya, dan setiap node yang menjalankan aplikasi itu termasuk di dalamnya.",
    sealedTitle: "Disegel di blockchain",
    sealed: ["Kode aplikasi dan berkasnya", "Variabelnya", "Setiap permintaan yang mengubah sesuatu, beserta cookie-nya"],
    sealedNote: "Entri disegel dengan XChaCha20-Poly1305. Setiap pembaca menerima kuncinya yang disegel dengan ML-KEM-768 dan X25519 bersama-sama.",
    visibleTitle: "Tetap terlihat di blockchain",
    visible: [
      "Kapan sesuatu ditulis, dan oleh akun mana",
      `Kira-kira seberapa besar, dibulatkan ke atas ke sekitar ${SIZE_COUNT} ukuran`,
      "Bahwa aplikasi itu ada, berapa pembacanya, dan kapan mereka berubah",
      "Bahwa sebuah kunci baca sama dengan kunci di aplikasi lain",
    ],
    keyTitle: "Menyebut pembaca",
    keyLabel: "Perintah: cetak kunci baca publik komputer ini",
    readersLabel: "serv.yaml: pembaca sebuah aplikasi",
    note: "Pembaca mencetak kuncinya dengan `serv key`, lalu pemilik menaruhnya di bawah `readers:`. Aplikasi yang boleh dibaca dan diperiksa siapa saja memakai `public: true`; aplikasi privat sejak entri pertamanya, atau tidak sama sekali. Simpan salinan berkas kunci baca yang dibuat `serv up` pertama di sebuah blockchain: tanpa berkas itu dan tanpa node yang masih bisa membaca aplikasinya, datanya hilang selamanya.",
  },
  limits: {
    title: "Batasan, dan yang segera hadir",
    lede: "Batasan Serv, dan bagian yang segera hadir.",
    soon: "Segera hadir",
    items: [
      {
        title: "Diperiksa di blockchain lokal",
        body: "Semuanya diperiksa di blockchain EVM lokal, dengan paling banyak dua node dan tanpa beban. Sampai jaringan operator ada, Anda sendiri yang menjalankan node.",
      },
      {
        title: "Tanda tangan belum pascakuantum",
        body: "Akun menandatangani dengan skema bawaan blockchain, secp256k1, yang bisa dibobol komputer kuantum. Kunci yang menyegel aplikasi privat sudah hibrida pascakuantum. Skema tanda tangan hanya bisa diganti setelah blockchain mendukung skema baru.",
      },
      {
        title: "Batas aplikasi privat",
        body: "Pembaca yang dicabut pemilik masih bisa membuka entri sampai setiap node membaca kunci baru, beberapa detik.",
      },
      {
        title: "Komputasi lambat, penulisan memakan gas",
        body: `Program berjalan di mesin RISC-V milik Serv, jauh lebih lambat daripada prosesor sungguhan: ${REQUEST_STEPS_MILLIONS} juta instruksi perlu sekitar ${REQUEST_SECONDS[0]} sampai ${REQUEST_SECONDS[1]} detik. Setiap penulisan adalah transaksi yang memakan gas dan menunggu sebuah blok, jadi jalur tulis yang sibuk tidak cocok.`,
      },
      {
        title: "Sengketa",
        body: "Node bisa bertanggung jawab atas hasil sebuah program di blockchain: node itu mengirim hash hasilnya beserta stake, yaitu sejumlah dana yang dipertaruhkannya, dan kiriman itu adalah klaim. Node lain yang menjalankan program yang sama dan mendapat hasil lain menantangnya; keduanya membelah dua jalannya program sampai tersisa satu langkah, dan kontrak pengadilan, yang tidak punya pemilik, menjalankan langkah itu sendiri. Pihak yang salah kehilangan stake-nya. Pengadilan hanya mengadili kode mesin mentah: program untuk mesin RISC-V milik Serv yang berjalan tanpa Linux.",
      },
      { title: "Rilis bertag dan pemasang", body: "Format log sudah berubah antarversi dan bisa berubah lagi.", soon: true },
      { title: "Jaringan uji publik", body: "Blockchain yang bisa dipakai siapa saja untuk mencoba Serv, selain blockchain lokal.", soon: true },
      { title: "Jaringan node dengan stake", body: "Siapa saja boleh menjalankan node, dengan stake: node itu menjalankan aplikasi, melayani halamannya, dan mengirim hash keadaannya ke blockchain.", soon: true },
      { title: "Sengketa atas hasil program Linux", body: "Hasil program Linux yang salah dibuktikan salah di blockchain, seperti hasil kode mesin mentah yang salah.", soon: true },
      { title: "Membuang kunci sebuah aplikasi", body: "Membuang kunci data aplikasi privat, yaitu kunci yang menyegel entrinya.", soon: true },
      { title: "Hakim untuk aplikasi privat", body: "Hakim satu langkah di blockchain, untuk aplikasi yang entrinya disegel.", soon: true },
      { title: "MySQL, MongoDB, Kafka, RabbitMQ, NATS, dan SQS", body: "Berkas compose dengan image MySQL, MongoDB, atau RabbitMQ ditolak sampai saat itu.", soon: true },
      { title: "Domain sendiri dengan TLS", body: "Aplikasi di nama domain Anda sendiri, dengan TLS; `serv host` melayani aplikasi shop di `shop.localhost` dan port node itu.", soon: true },
      { title: "Panggilan dari aplikasi ke komputer lain", body: "Setiap node harus melihat jawaban yang sama atas panggilan seperti itu, jadi panggilan ini perlu rancangan sendiri; aplikasi hanya menjangkau layanan, program, dan kontainernya sendiri.", soon: true },
      { title: "Program Rust, C, PHP, Ruby, Java, dan .NET", body: "Dibangun untuk Linux di RISC-V 64-bit, ditautkan secara statis atau dengan pustaka C dari image-nya, seperti program Go.", soon: true },
      { title: "Paket pip dan npm, serta kerangka kerja", body: "Flask, Django, dan FastAPI untuk Python, Express dan Next.js untuk Node.js.", soon: true },
    ],
  },
  pricing: {
    title: "Harga",
    lede: "Serv gratis dan sumber terbuka di bawah AGPL-3.0, untuk tujuan apa pun, di rumah atau di kantor.",
    licence: "Jika AGPL tidak cocok, tersedia lisensi komersial.",
    licenceLink: "Baca lisensi komersial (bahasa Inggris)",
    items: [
      "Setiap penulisan ke blockchain adalah transaksi, dan akun di `SERV_KEY` membayar gas-nya; pembacaan dijawab dari memori dan tidak dikenai biaya.",
      "Sewa dibayar per jam dengan stablecoin: kontrak di repositori, hanya diperiksa di blockchain lokal dengan token uji, tidak pernah dengan uang sungguhan.",
      "Orang yang memakai aplikasi tidak membayar apa pun dan tidak memerlukan dompet.",
      "Tidak ada token untuk dibeli dan tidak ada dasbor.",
      `Tidak ada layanan terkelola; berkas lisensi komersial mengizinkan ${LEGAL_ENTITY} membangun produk dan layanan berbayar di atas Serv, misalnya layanan cloud.`,
    ],
  },
  get: {
    title: "Bangun Serv dari kode sumber",
    lede: `Serv didapat dengan membangunnya dari kode sumber, dengan git dan Go ${GO_VERSION} atau lebih baru.`,
    releases: "Rilis",
    label: "Perintah: kloning, bangun dan pasang, taruh di PATH, cetak versi",
    next: "Lalu jalankan guestbook:",
    nextLabel: "Perintah: jalankan contoh guestbook",
    note: "Halamannya terbuka di `http://127.0.0.1:7378`.",
    systems: "CI membangun dan menguji Serv di Linux, pada amd64 dan arm64. Node yang menjalankan aplikasi WebAssembly memerlukan amd64 dengan SSE4.1, atau arm64; program Linux berjalan di prosesor apa pun. Sistem lain tidak diuji di CI.",
    chain: {
      title: "Di blockchain lokal",
      steps: [
        "Pasang Foundry, lalu jalankan blockchain lokal dengan `anvil`.",
        "Tambahkan blockchain itu ke `serv.yaml`, seperti di bawah: alamat `rpc` milik `anvil` dan `contract` yang kosong.",
        "Isi `SERV_KEY` dengan kunci privat sebuah akun yang dicetak `anvil` saat mulai: akun itu membayar gas setiap penulisan, dan akun `anvil` tidak bernilai apa pun di mana pun.",
        "Jalankan `serv up`: saat pertama kali dijalankan, perintah ini menaruh kontrak log di blockchain dan mencetak alamatnya.",
        "Tulis alamat itu di `contract`: dengan `contract` yang kosong, setiap `serv up` menaruh kontrak log baru di blockchain.",
      ],
      foundry: "Foundry di GitHub (bahasa Inggris)",
      fileLabel: "serv.yaml: blockchain lokal",
    },
    deploy: {
      title: "Kode baru untuk node yang sedang berjalan",
      body: "`serv deploy` memberi node yang sedang berjalan, di alamat layanannya, kode baru untuk aplikasinya: WebAssembly, program Linux untuk RISC-V, paket, atau arsip image kontainer. Alamat layanan adalah alamat tersendiri sebuah node, hanya di komputer ini, tempat node menerima permintaan untuk layanannya dan kode baru: `serv dev` membukanya di `127.0.0.1:7377`, sedangkan `serv node` dan `serv up` membukanya jika `-services` atau `services:` menyebutnya. `-node` menyebut alamat itu, `http://127.0.0.1:7377` jika tidak diberikan, dan berkas sesudahnya adalah kode baru. Node itu menulisnya ke blockchain, lalu setiap node aplikasi itu menjalankannya. Kode yang ditolak pemeriksaan node sudah ditolak lebih dulu, beserta alasannya, dan node tidak menerima apa pun.",
      label: "Perintah: beri node yang sedang berjalan kode di app.wasm",
    },
    licence: "Kode sumbernya ada di GitHub, dan berkas `LICENSE` di repositori adalah GNU Affero General Public License versi 3.",
    agentLead: "Untuk agen AI:",
    agentLink: "skill Serv di repositori (bahasa Inggris)",
  },
  session: {
    keeps: "Terus berjalan. Pakai terminal kedua untuk sisanya.",
  },
  errors: {
    title: "Terjadi kesalahan",
    body: "Terjadi kesalahan yang tidak terduga. Coba lagi, atau muat ulang halaman.",
    retry: "Coba lagi",
    reload: "Muat ulang halaman",
  },
  notFound: {
    title: "Halaman ini tidak ada",
    body: "Tautannya mungkin sudah lama, atau halamannya sudah dipindahkan.",
    home: "Ke beranda Serv",
  },
  band: {
    before: "Baca ",
    accent: "kode sumbernya",
    after: ".",
  },
  footer: {
    tag: "Perangkat lunak sumber terbuka untuk menjalankan aplikasi dari blockchain.",
    product: {
      title: "Serv",
      links: [
        { label: "Cara kerja", href: "#how" },
        { label: "Yang sudah berjalan", href: "#runs" },
        { label: "Aplikasi privat", href: "#private" },
        { label: "Batasan", href: "#limits" },
        { label: "Bangun dari kode sumber", href: "#get" },
      ],
    },
    project: {
      title: "Proyek",
      links: [
        { label: "Kode sumber di GitHub", href: REPO_URL },
        { label: "Isu terbuka (bahasa Inggris)", href: ISSUES_URL },
        { label: "Yang sudah berjalan (dokumen, bahasa Inggris)", href: COMPATIBILITY_URL },
        { label: "Catatan rancangan (dokumen, bahasa Inggris)", href: DESIGN_URL },
        { label: "Skill agen (bahasa Inggris)", href: SKILL_URL },
        { label: "Lisensi (GNU AGPL versi 3, bahasa Inggris)", href: LICENSE_URL },
        { label: "Produk Efolusi lainnya", href: EFOLUSI_URL },
        { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
      ],
    },
    legal: {
      title: "Legal",
      links: [
        { label: "Ketentuan layanan (Efolusi)", href: PLATFORM_TERMS_URL.id },
        { label: "Kebijakan privasi (Efolusi)", href: PLATFORM_PRIVACY_URL.id },
      ],
    },
    cli: "Command line Serv ©",
    licence: "perangkat lunak bebas di bawah AGPL-3.0",
    marks: "Logo produk lain milik pemiliknya.",
    madeIn: "Dibuat di Indonesia",
  },
}

export const COPY: Record<Lang, Copy> = { en, id }

/** The person-and-company line at the foot of the page, in the form of efolusi/cops v0.4.11 (footer.cli above). */
export function rightsLine(lang: Lang, year: number): string {
  const f = COPY[lang].footer
  return `© ${year} ${LEGAL_ENTITY}. ${f.cli} ${CLI_HOLDER}, ${f.licence}. ${f.marks}`
}
