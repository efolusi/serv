/**
 * All text of the landing page, in English and Indonesian.
 *
 * COPY RULE: every claim here is backed by the source, the docs or the output of the command line
 * (the sgnd/serv repository, REPO_URL) at CHECKED_COMMIT. There is no release and no tag, so the page
 * names a commit, not a release. When the commit moves, the page is read again against the new source,
 * then CHECKED_COMMIT and the `ref:` of .github/workflows/ci.yml move together (test/ci.test.ts keeps
 * the two in step). Nothing planned is advertised as existing: what is not built yet is said on the
 * page (the "limits" section).
 *
 * Each sentence of the page is pinned to the place in that source that carries its fact:
 * test/page-facts.ts is the list, test/page-facts.test.ts checks that every sentence below is in it,
 * in both languages, and (with SERV_CLI_DIR) that the source says it. A sentence that is not in the
 * list fails the test, so a claim cannot be added without a source.
 *
 * Both languages share one type, so a missing key fails the type check. Backticks in a string render
 * as inline code (see Inline in components/features/landing/words.tsx). A sentence does not start with
 * the product name: it is written in lower case, as the command is. A sentence ends in a full stop and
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

export type Lang = "en" | "id"

export const LANGS: readonly Lang[] = ["en", "id"]

export const PATHS: Record<Lang, string> = { en: "/", id: "/id" }

/** The commit of serv whose source, docs and output the page was checked against. */
export const CHECKED_COMMIT = "b20a23e"
/** What `serv version` prints at that commit. */
export const CHECKED_VERSION = "v0.21.0"

/**
 * Numbers the page states in its sentences. test/cli-source.test.ts reads each from the source or the
 * docs of the checked commit. Numbers inside a command or a sample are the command's own.
 */
export const GO_VERSION = "1.27"
export const SIZE_COUNT = 130
export const STEPS_PER_SECOND = 10

type Step = { command: string; output?: readonly string[] }
export type { Step }

/** A command a person types and what it printed. A step without output printed nothing, or runs on. */
const step = (command: string, ...output: string[]): Step => ({ command, ...(output.length ? { output } : {}) })

/** How a person gets serv today: there is no release, so it is built from source. */
export const BUILD_COMMANDS = [
  "git clone https://github.com/sgnd/serv.git",
  "cd serv && go build -o serv ./cmd/serv",
  "./serv version",
] as const
export const RUN_COMMANDS = ["cd examples/guestbook", "../../serv up"] as const

/**
 * A real run of the guestbook example on a chain held in memory (no real chain, no key): `serv up` in
 * examples/guestbook, then two requests to the app. The words are serv's own and the app's, so they are
 * the same in both languages. The hash of the code is shortened at the ellipsis. The code is 2935307
 * bytes with Go 1.27.4 on macOS (another Go gives other numbers; the words are the same).
 */
export const HERO_STEPS: readonly Step[] = [
  step(
    "serv up",
    "serv: guestbook: code deployed, 2935307 bytes, hash f3a59148…444263d5",
    "serv: guestbook: site of 3 files, 6 entries written",
    'serv: http://127.0.0.1:7378, app "guestbook", chain in memory (lost on exit)',
  ),
  step('curl -d "hello from the chain" http://127.0.0.1:7378/sign', "1"),
  step("curl http://127.0.0.1:7378/list", "1797670358 0000000000000000000000000000000000000000 hello from the chain"),
]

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

/** A Go program that prints one line, built for Linux on RISC-V and run in serv's own machine. */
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

/**
 * A box on the page: a typed session or the lines of a file. `keeps`: the first command runs on and
 * the next lines of the box go in a second terminal. `unrun`: the lines come from the README and were not run for
 * the page. Both are said under the box.
 */
export type BoxSpec = { steps: readonly Step[]; keeps?: boolean; unrun?: boolean } | { file: readonly string[] }

/** The boxes of each entry of "What runs today", in the order of `runs.entries`. Entries without one are lists. */
export const ENTRY_BOXES: readonly (readonly BoxSpec[])[] = [
  [{ file: FILE_LINES }, { steps: FILE_STEPS }],
  [{ steps: LINUX_STEPS }],
  [{ steps: COMPOSE_STEPS, unrun: true }],
  [{ steps: SQL_STEPS, keeps: true }, { steps: KV_STEPS }],
  [{ steps: REDIS_STEPS, keeps: true }, { steps: POSTGRES_STEPS, keeps: true, unrun: true }],
]
/** The boxes of "Naming a reader". */
export const PRIVATE_BOXES: readonly BoxSpec[] = [{ steps: KEY_STEPS, unrun: true }, { file: READERS_LINES }]

type Item = { title: string; body: string }
type Link = { label: string; href: string }
type Entry = { title: string; body: string; labels: readonly string[]; more?: Link }

export type Copy = {
  htmlLang: string
  ogLocale: string
  /** `card` is the tagline printed on the social card. */
  meta: { title: string; description: string; card: string }
  header: {
    homeLabel: string
    skipLabel: string
    navLabel: string
    nav: { how: string; runs: string; private: string; limits: string; get: string }
    otherLanguage: { label: string; lang: Lang }
    themeToLight: string
    themeToDark: string
  }
  hero: {
    before: string
    accent: string
    after: string
    sub: string
    build: string
    github: string
    proof: string
    sampleLabel: string
    sampleNote: string
  }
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
  limits: { title: string; lede: string; items: readonly Item[] }
  get: { title: string; lede: string; label: string; next: string; nextLabel: string; note: string; licence: string; agentLead: string; agentLink: string }
  /** What is said under a box: see BoxSpec. */
  session: { keeps: string; unrun: string }
  errors: { title: string; body: string; retry: string; reload: string }
  notFound: { title: string; body: string; home: string }
  band: { before: string; accent: string; after: string; build: string }
  footer: {
    tag: string
    product: { title: string; links: readonly Link[] }
    project: { title: string; links: readonly Link[] }
    legal: { title: string; links: readonly Link[] }
    rights: string
    madeIn: string
  }
}

const en: Copy = {
  htmlLang: "en",
  ogLocale: "en_US",
  meta: {
    title: "serv · Run apps from a chain instead of a server",
    description:
      "Open-source software that runs an app, its database and its files from an ordered log on an EVM chain. Early: checked on a local chain only, no release yet.",
    card: "Run apps from a chain instead of a server",
  },
  header: {
    homeLabel: "serv home",
    skipLabel: "Skip to content",
    navLabel: "Page sections",
    nav: { how: "How it works", runs: "Runs today", private: "Private apps", limits: "Limits", get: "Build it" },
    otherLanguage: { label: "Bahasa Indonesia", lang: "id" },
    themeToLight: "Switch to light theme",
    themeToDark: "Switch to dark theme",
  },
  hero: {
    before: "Run an app and its database from ",
    accent: "a chain",
    after: " instead of a server you keep alive.",
    sub: "Every write goes into an ordered log on an EVM chain. Any computer that runs serv replays that log into the same app, the same database and the same files.",
    build: "Build it from source",
    github: "View the source on GitHub",
    proof: `Early software, checked on a local chain only, against commit ${CHECKED_COMMIT} (${CHECKED_VERSION}). There is no release, no hosted service and no token. Do not put anything of value on it.`,
    sampleLabel: "A real run on a chain held in memory",
    sampleNote: "The guestbook example from the repository. The hash is shortened at the ellipsis.",
  },
  how: {
    title: "A log on the chain, replayed by any node",
    lede: "For each app, serv keeps one ordered list of writes on an EVM chain: the code of the app, its files and every request that changes something. A node, any computer that runs serv, reads the list from the start and works out the state of the app and its services.",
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
    lede: "Four kinds of app, and the services each gets: SQL, key-value storage, a cache, a queue and files, all kept in the log.",
    entries: [
      {
        title: "Go compiled to WebAssembly",
        body: "`serv up` reads a file that names the app, its code and its static site. The app uses the serv SDK: a `GET` is a question that the node answers from its state, and every other method is written to the chain first. Run `serv up` again after a change: only files and code that changed are written.",
        labels: ["The serv.yaml of the guestbook example", "Command: bring up the app"],
      },
      {
        title: "A Linux program",
        body: "A statically linked program for 64-bit RISC-V, such as a Go server built on `net/http`. Only Go was tried. It runs in serv's own machine, which answers the system calls itself. Its hash is shortened at the ellipsis.",
        labels: ["Commands: build a Go program for Linux on RISC-V, then run it in serv's machine"],
      },
      {
        title: "Container images and compose files",
        body: "From an ordinary Dockerfile, or a `docker-compose.yml` whose services become one app. Python 3.13 and Node.js 22 were tried, unchanged; packages from pip or npm, and frameworks, were not. `postgres` is the official image, run as it is; `redis` is the one serv has itself. Docker builds the images for `linux/riscv64`, and is not needed after that. Many compose files run, not all: an image has to exist for `linux/riscv64`, several keys and images are refused, the app can make no calls to the outside, and work between requests does not happen. The example takes about a minute and a half to start.",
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
        body: "A node started with `-redis` or `-postgres` answers Redis clients or Postgres drivers on a local address. Neither asks for a password. Strings, hashes, sets, sorted sets, lists, counters, expiry and transactions work in Redis; streams, publish and subscribe, scripts and `BLPOP` do not yet. The Postgres SQL is SQLite's, so `\\d` and the Postgres catalogs are not there, and a client has no transaction that spans more than one statement. For the real server, use the official `postgres` image in a compose file.",
        labels: ["Commands: start a node with Redis, set and get a value", "Commands: start a node with Postgres, create a table with psql"],
      },
    ],
  },
  private: {
    title: "Private unless the owner says public",
    lede: "What an app writes to the chain is sealed. Only the owner and the readers the owner names can open it, and every node that runs the app is one of them.",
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
    title: "What it does not do yet",
    lede: `Early software on a real chain can lose your data or your money. These are the limits at commit ${CHECKED_COMMIT}.`,
    items: [
      {
        title: "Local chain only",
        body: "Everything was checked on a local EVM chain, with no more than two nodes and no load. There is no public test network and no network of node operators. Someone must run the nodes: until then, that is you.",
      },
      {
        title: "Signatures are not post-quantum",
        body: "Accounts sign with the chain's own scheme, secp256k1, which a quantum computer can break. The keys that seal private apps are hybrid post-quantum. Signatures can change only after the chains support a new scheme.",
      },
      {
        title: "Limits of private apps",
        body: "A reader the owner takes off can still open entries until every node has read the new key, a few seconds. Throwing the keys of an app away is not built, and neither is the judge for private apps.",
      },
      {
        title: "Slow computing, writes that cost gas",
        body: `A program runs in serv's own RISC-V machine at about ${STEPS_PER_SECOND} million steps a second, far slower than a real processor. Every write is a transaction that costs gas and waits for a block, so a busy write path does not fit.`,
      },
      {
        title: "Disputes",
        body: "A court contract takes a stake for each claim and can prove a wrong result of bare machine code wrong on the chain. A Linux program runs in the machine, but the contract does not know Linux mode yet, so its result cannot be disputed. A network of nodes with stakes does not exist yet.",
      },
      {
        title: "Not there yet",
        body: "MySQL, MongoDB, Kafka, RabbitMQ, NATS and SQS. A custom domain with TLS. Calls from an app to another computer. Programs in Rust, C, PHP, Ruby, Java and .NET were not tried.",
      },
      {
        title: "No release, no price, no token, no dashboard",
        body: "There is no git tag and no release. The format of the log has changed between versions and may change again. An app can be rented by the hour in a stablecoin through a contract in the repository, checked on a local chain with a test token only. There is no price, no token to buy and no hosted service. There is no dashboard.",
      },
    ],
  },
  get: {
    title: "Build it from source",
    lede: `There is no release and no installer yet. You need git and Go ${GO_VERSION} or newer.`,
    label: "Commands: clone, build, print the version",
    next: "Then run the guestbook:",
    nextLabel: "Commands: run the guestbook example",
    note: "Its page opens at `http://127.0.0.1:7378`. To use a chain, start a local one with `anvil` from Foundry and name it under `chain:` in `serv.yaml`; the private key of the account that pays for writes is read from `SERV_KEY`.",
    licence: "The source is on GitHub, and the `LICENSE` file in the repository is the GNU Affero General Public License, version 3.",
    agentLead: "For AI agents:",
    agentLink: "the serv skill in the repository",
  },
  session: {
    keeps: "Keeps running. Use a second terminal for the rest.",
    unrun: "From the README. Not run for this page.",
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
    home: "Go to serv",
  },
  band: {
    before: "Read the ",
    accent: "source",
    after: ", or build it now.",
    build: "Build from source",
  },
  footer: {
    tag: "Open-source software that runs apps from a chain, made by Efolusi.",
    product: {
      title: "serv",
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
    rights: "All rights reserved.",
    madeIn: "Made in Indonesia",
  },
}

const id: Copy = {
  htmlLang: "id",
  ogLocale: "id_ID",
  meta: {
    title: "serv · Jalankan aplikasi dari blockchain tanpa peladen",
    description:
      "Perangkat lunak sumber terbuka yang menjalankan aplikasi dan basis datanya dari log berurutan di blockchain EVM. Masih awal: baru diperiksa di blockchain lokal.",
    card: "Jalankan aplikasi dari blockchain tanpa peladen",
  },
  header: {
    homeLabel: "Beranda serv",
    skipLabel: "Lewati ke konten",
    navLabel: "Bagian halaman",
    nav: { how: "Cara kerja", runs: "Yang sudah berjalan", private: "Aplikasi privat", limits: "Batasan", get: "Cara membangun" },
    otherLanguage: { label: "English", lang: "en" },
    themeToLight: "Ganti ke tema terang",
    themeToDark: "Ganti ke tema gelap",
  },
  hero: {
    before: "Jalankan aplikasi dan basis datanya dari ",
    accent: "blockchain",
    after: " tanpa peladen yang harus dijaga.",
    sub: "Setiap penulisan masuk ke log berurutan di blockchain EVM. Komputer mana pun yang menjalankan serv memutar ulang log itu menjadi aplikasi, basis data, dan berkas yang sama.",
    build: "Bangun dari kode sumber",
    github: "Lihat kode sumber di GitHub",
    proof: `Perangkat lunak tahap awal, baru diperiksa di blockchain lokal, terhadap commit ${CHECKED_COMMIT} (${CHECKED_VERSION}). Belum ada rilis, layanan terkelola, maupun token. Jangan taruh apa pun yang berharga di dalamnya.`,
    sampleLabel: "Hasil nyata di blockchain yang disimpan di memori",
    sampleNote: "Contoh guestbook dari repositori. Hash dipersingkat pada tanda elipsis.",
  },
  how: {
    title: "Log di blockchain, diputar ulang oleh node mana pun",
    lede: "Untuk setiap aplikasi, serv menyimpan satu daftar penulisan berurutan di blockchain EVM: kode aplikasi, berkasnya, dan setiap permintaan yang mengubah sesuatu. Node, yaitu komputer mana pun yang menjalankan serv, membaca daftar itu dari awal dan menghitung keadaan aplikasi beserta layanannya.",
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
      { title: "Pembacaan dari memori", body: "Pembacaan dijawab dari memori sebuah node. Hanya penulisan yang memakan gas dan menunggu satu blok." },
      {
        title: "Riwayat diperiksa",
        body: "Node memeriksa setiap entri terhadap hash kepala yang tersimpan di kontrak, jadi log tidak bisa ditulis ulang tanpa terlihat. Permintaan yang gagal tidak mengubah apa pun, di setiap node.",
      },
    ],
  },
  runs: {
    title: "Yang sudah berjalan",
    lede: "Empat jenis aplikasi, dan layanan yang didapat masing-masing: SQL, penyimpanan key-value, cache, antrean, dan berkas, semuanya disimpan di log.",
    entries: [
      {
        title: "Go yang dikompilasi ke WebAssembly",
        body: "`serv up` membaca satu berkas yang menyebut aplikasi, kodenya, dan situs statisnya. Aplikasi memakai SDK serv: `GET` adalah pertanyaan yang dijawab node dari keadaannya, dan setiap metode lain ditulis ke blockchain lebih dulu. Jalankan `serv up` lagi setelah ada perubahan: hanya berkas dan kode yang berubah yang ditulis.",
        labels: ["Berkas serv.yaml contoh guestbook", "Perintah: jalankan aplikasinya"],
      },
      {
        title: "Program Linux",
        body: "Program RISC-V 64-bit yang ditautkan secara statis, misalnya peladen Go berbasis `net/http`. Baru Go yang dicoba. Program berjalan di mesin milik serv sendiri, yang menjawab sendiri panggilan sistemnya. Hash-nya dipersingkat pada tanda elipsis.",
        labels: ["Perintah: bangun program Go untuk Linux di RISC-V, lalu jalankan di mesin serv"],
      },
      {
        title: "Image kontainer dan berkas compose",
        body: "Dari Dockerfile biasa, atau `docker-compose.yml` yang layanannya menjadi satu aplikasi. Python 3.13 dan Node.js 22 dicoba tanpa diubah; paket pip atau npm, dan kerangka kerja, belum dicoba. `postgres` adalah image resmi yang dijalankan apa adanya; `redis` adalah yang dimiliki serv sendiri. Docker membuat image untuk `linux/riscv64`, dan tidak diperlukan lagi sesudahnya. Banyak berkas compose berjalan, tetapi tidak semua: image-nya harus ada untuk `linux/riscv64`, beberapa kunci dan image ditolak, aplikasi tidak bisa memanggil dunia luar, dan pekerjaan di antara dua permintaan tidak berjalan. Contohnya perlu sekitar satu setengah menit untuk mulai.",
        labels: ["Perintah: jalankan contoh compose"],
        more: { label: "Yang berjalan, kunci demi kunci (dokumen)", href: COMPATIBILITY_URL },
      },
      {
        title: "SQL, key-value, cache, antrean, dan berkas",
        body: "Basis data SQLite di dalam mesin keadaan, lewat HTTP, dan sisanya di alamat yang sama, secara bawaan `127.0.0.1:7377` pada `serv dev`. Setiap node berakhir dengan berkas basis data yang sama, byte demi byte. SQL yang hasilnya bisa berbeda antarnode ditolak: `random()`, fungsi tanggal dan waktu, `PRAGMA`, `ATTACH`.",
        labels: ["Perintah: mulai node, buat tabel, tambah baris, baca kembali", "Perintah: tulis nilai, baca kembali"],
      },
      {
        title: "Klien Redis dan Postgres",
        body: "Node yang dimulai dengan `-redis` atau `-postgres` menjawab klien Redis atau driver Postgres di alamat lokal. Keduanya tidak meminta kata sandi. String, hash, set, sorted set, list, penghitung, masa berlaku, dan transaksi berfungsi di Redis; stream, publish dan subscribe, skrip, dan `BLPOP` belum. SQL Postgres-nya adalah SQL SQLite, jadi `\\d` dan katalog Postgres tidak ada, dan klien tidak punya transaksi yang mencakup lebih dari satu pernyataan. Untuk peladen Postgres sungguhan, pakai image resmi `postgres` dalam berkas compose.",
        labels: ["Perintah: mulai node dengan Redis, simpan dan ambil nilai", "Perintah: mulai node dengan Postgres, buat tabel dengan psql"],
      },
    ],
  },
  private: {
    title: "Privat, kecuali pemilik menyatakan publik",
    lede: "Apa yang ditulis aplikasi ke blockchain disegel. Hanya pemilik dan pembaca yang disebut pemilik yang bisa membukanya, dan setiap node yang menjalankan aplikasi itu adalah salah satunya.",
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
    title: "Yang belum bisa dilakukan",
    lede: `Perangkat lunak tahap awal di blockchain sungguhan bisa menghilangkan data atau uang. Berikut batasannya pada commit ${CHECKED_COMMIT}.`,
    items: [
      {
        title: "Hanya blockchain lokal",
        body: "Semuanya diperiksa di blockchain EVM lokal, dengan paling banyak dua node dan tanpa beban. Belum ada jaringan uji publik dan belum ada jaringan operator node. Seseorang harus menjalankan node: untuk sekarang, orang itu adalah Anda sendiri.",
      },
      {
        title: "Tanda tangan belum pascakuantum",
        body: "Akun menandatangani dengan skema bawaan blockchain, secp256k1, yang bisa dibobol komputer kuantum. Kunci yang menyegel aplikasi privat sudah hibrida pascakuantum. Tanda tangan baru bisa berganti setelah blockchain mendukung skema baru.",
      },
      {
        title: "Batas aplikasi privat",
        body: "Pembaca yang dicabut pemilik masih bisa membuka entri sampai setiap node membaca kunci baru, beberapa detik. Membuang kunci sebuah aplikasi belum ada, begitu juga hakim untuk aplikasi privat.",
      },
      {
        title: "Komputasi lambat, penulisan memakan gas",
        body: `Program berjalan di mesin RISC-V milik serv dengan sekitar ${STEPS_PER_SECOND} juta langkah per detik, jauh lebih lambat daripada prosesor sungguhan. Setiap penulisan adalah transaksi yang memakan gas dan menunggu satu blok, jadi jalur tulis yang sibuk tidak cocok.`,
      },
      {
        title: "Sengketa",
        body: "Kontrak pengadilan mengambil stake untuk setiap klaim dan bisa membuktikan di blockchain bahwa hasil kode mesin mentah salah. Program Linux berjalan di mesin itu, tetapi kontraknya belum mengenal mode Linux, sehingga hasilnya belum bisa disengketakan. Jaringan node dengan stake belum ada.",
      },
      {
        title: "Belum ada",
        body: "MySQL, MongoDB, Kafka, RabbitMQ, NATS, dan SQS. Domain sendiri dengan TLS. Panggilan dari aplikasi ke komputer lain. Program Rust, C, PHP, Ruby, Java, dan .NET belum dicoba.",
      },
      {
        title: "Belum ada rilis, harga, token, atau dasbor",
        body: "Belum ada tag git dan rilis. Format log sudah berubah antarversi dan bisa berubah lagi. Aplikasi bisa disewa per jam dengan stablecoin lewat kontrak di repositori, hanya diperiksa di blockchain lokal dengan token uji. Belum ada harga, token untuk dibeli, atau layanan terkelola. Dasbor belum ada.",
      },
    ],
  },
  get: {
    title: "Bangun dari kode sumber",
    lede: `Belum ada rilis dan belum ada pemasang. Yang diperlukan: git dan Go ${GO_VERSION} atau lebih baru.`,
    label: "Perintah: kloning, bangun, cetak versi",
    next: "Lalu jalankan guestbook:",
    nextLabel: "Perintah: jalankan contoh guestbook",
    note: "Halamannya terbuka di `http://127.0.0.1:7378`. Untuk memakai blockchain, jalankan blockchain lokal dengan `anvil` dari Foundry dan sebut di bawah `chain:` pada `serv.yaml`; kunci privat akun yang membayar penulisan dibaca dari `SERV_KEY`.",
    licence: "Kode sumbernya ada di GitHub, dan berkas `LICENSE` di repositori adalah GNU Affero General Public License versi 3.",
    agentLead: "Untuk agen AI:",
    agentLink: "skill serv di repositori",
  },
  session: {
    keeps: "Terus berjalan. Pakai terminal kedua untuk sisanya.",
    unrun: "Dari README. Tidak dijalankan untuk halaman ini.",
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
    home: "Ke beranda serv",
  },
  band: {
    before: "Baca ",
    accent: "kode sumbernya",
    after: ", atau bangun sekarang.",
    build: "Bangun dari kode sumber",
  },
  footer: {
    tag: "Perangkat lunak sumber terbuka untuk menjalankan aplikasi dari blockchain, dibuat oleh Efolusi.",
    product: {
      title: "serv",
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
        { label: "Isu terbuka", href: ISSUES_URL },
        { label: "Yang sudah berjalan (dokumen)", href: COMPATIBILITY_URL },
        { label: "Catatan rancangan (dokumen)", href: DESIGN_URL },
        { label: "Skill agen", href: SKILL_URL },
        { label: "Lisensi (GNU AGPL versi 3)", href: LICENSE_URL },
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
    rights: "Seluruh hak dilindungi.",
    madeIn: "Dibuat di Indonesia",
  },
}

export const COPY: Record<Lang, Copy> = { en, id }
