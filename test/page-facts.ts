/**
 * What the page says, sentence by sentence, and where in serv it is true.
 *
 * Every prose sentence of lib/landing/copy.ts is here, in both languages, next to the places of the
 * source of serv at CHECKED_COMMIT that carry its fact (`src`: a file and a phrase the file contains).
 * test/page-facts.test.ts holds the page to this list from both sides:
 *   - the sentences of the page and the sentences here are the same set, so a sentence that is changed,
 *     added or dropped on the page fails until its fact is looked at again;
 *   - with SERV_CLI_DIR, every phrase is found in its file, so a fact that the source does not carry fails;
 *   - every number, scheme and command a sentence names, in either language, is in one of its phrases
 *     (or in `by`), so a sentence and its entry here cannot be changed together to a new number;
 *   - a sentence that names a price, a token, a hosted service or a rent is one of the denials pinned
 *     word for word in the test: nothing on the page reads as an offer.
 * A fact that no phrase can carry (an absence, or a fact of the brand) says how it was checked in `by`;
 * `none` lists patterns that no path of the source tree may match, for an absence the tree can show.
 *
 * The two sentences of a pair are the same claim in each language: change both together.
 */

export type Src = readonly [file: string, phrase: string]
export type Fact = {
  key: string
  say: readonly (readonly [en: string, id: string])[]
  src: readonly Src[]
  /** How a fact that a phrase of the source cannot carry was checked. */
  by?: string
  /** Patterns (as text) that no path of the source tree may match. */
  none?: readonly string[]
}

export const FACTS: readonly Fact[] = [
  {
    key: "headline",
    say: [
      ["Run an app and its database from a chain instead of a server you keep alive.", "Jalankan aplikasi dan basis datanya dari blockchain tanpa peladen yang harus dijaga."],
      ["Serv · Run apps from a chain instead of a server", "Serv · Jalankan aplikasi dari blockchain tanpa peladen"],
      ["Run apps from a chain instead of a server", "Jalankan aplikasi dari blockchain tanpa peladen"],
    ],
    src: [
      ["README.md", "with a blockchain as their home instead of a server you keep alive"],
    ],
  },
  {
    key: "ordered-log-on-evm-chain",
    say: [
      ["Every write goes into an ordered log on an EVM chain.", "Setiap penulisan masuk ke log berurutan di blockchain EVM."],
      ["Open-source software that runs an app, its database and its files from an ordered log on an EVM chain.", "Perangkat lunak sumber terbuka yang menjalankan aplikasi dan basis datanya dari log berurutan di blockchain EVM."],
    ],
    src: [
      ["README.md", "Serv keeps one ordered log of writes per app on the chain"],
      ["README.md", "EVM chains first"],
      ["README.md", "Every app on a node has a SQL database (SQLite)."],
      ["docs/compatibility.md", "| Files of a program | works |"],
      ["LICENSE", "GNU AFFERO GENERAL PUBLIC LICENSE"],
    ],
  },
  {
    key: "any-computer-replays",
    say: [
      ["Any computer that runs Serv replays that log into the same app, the same database and the same files.", "Komputer mana pun yang menjalankan Serv memutar ulang log itu menjadi aplikasi, basis data, dan berkas yang sama."],
      ["A node, any computer that runs Serv, reads the list from the start and works out the state of the app and its services.", "Node, yaitu komputer mana pun yang menjalankan Serv, membaca daftar itu dari awal dan menghitung keadaan aplikasi beserta layanannya."],
    ],
    src: [
      ["README.md", "A node, any computer running `serv`, replays the log into the state of the app and its services."],
    ],
  },
  {
    key: "what-the-log-holds",
    say: [
      ["A log on the chain, replayed by any node", "Log di blockchain, diputar ulang oleh node mana pun"],
      ["For each app, Serv keeps one ordered list of writes on an EVM chain: the code of the app, its files and every request that changes something.", "Untuk setiap aplikasi, Serv menyimpan satu daftar penulisan berurutan di blockchain EVM: kode aplikasi, berkasnya, dan setiap permintaan yang mengubah sesuatu."],
      ["The code of the app", "Kode aplikasi"],
      ["A file of its site", "Sebuah berkas situsnya"],
      ["A request that changes something", "Permintaan yang mengubah sesuatu"],
      ["A value for key-value storage", "Sebuah nilai untuk penyimpanan key-value"],
      ["A job pushed to a queue", "Sebuah tugas yang dimasukkan ke antrean"],
    ],
    src: [
      ["README.md", "Serv keeps one ordered log of writes per app on the chain, the app's code included."],
      ["README.md", "EVM chains first"],
      ["docs/compatibility.md", "| Static site | works | Files as blobs in the log, served by any node |"],
      ["docs/compatibility.md", "**A request that changes something is written to the log with its body and these headers"],
      ["README.md", "A write is an entry of the log"],
      ["docs/compatibility.md", "| Key-value | works |"],
      ["docs/compatibility.md", "| Queue | works |"],
    ],
  },
  {
    key: "checked-on-a-local-chain-only",
    say: [
      ["Serv v0.22.0 is checked on a local chain only.", "Serv v0.22.0 diperiksa di blockchain lokal saja."],
      ["Checked on a local chain only.", "Diperiksa di blockchain lokal saja."],
    ],
    src: [
      ["docs/compatibility.md", "State: v0.22.0, checked on a local chain only."],
      ["cmd/serv/main.go", "const version = \"0.22.0\""],
    ],
    by: "v0.22.0 is what `serv version` prints at CHECKED_COMMIT 36d85b0 (test/cli-source.test.ts), the commit CI checks out (test/ci.test.ts); the page names the version, not the commit",
  },
  {
    key: "no-release-no-service-no-token",
    say: [
      ["There is no token to buy and no hosted service.", "Tidak ada token untuk dibeli dan tidak ada layanan terkelola."],
      ["There is no dashboard.", "Tidak ada dasbor."],
      ["A tagged release and an installer", "Rilis bertag dan pemasang"],
    ],
    src: [],
    by: "absence: no git tag in the repository at 36d85b0 (`git ls-remote --tags` empty, 2026-12-26) and no file of a dashboard, a price, a token or an installer in its tree",
    none: ["dashboard","pricing|billing|checkout|invoice","^contracts/[^/]*Token\\.sol$","(^|/)install(er)?\\.(sh|ps1)$|goreleaser"],
  },
  {
    key: "limits-at-the-checked-commit",
    say: [
      ["The limits of Serv v0.22.0, and the parts that are coming soon.", "Batasan Serv v0.22.0, dan bagian yang segera hadir."],
    ],
    src: [],
    by: "v0.22.0 is what `serv version` prints at CHECKED_COMMIT 36d85b0 (test/cli-source.test.ts), the commit CI checks out (test/ci.test.ts); the page names the version, not the commit",
  },
  {
    key: "nothing-of-value",
    say: [
      ["Do not put anything of value on it.", "Jangan taruh apa pun yang berharga di dalamnya."],
    ],
    src: [
      ["README.md", "Do not put anything of value on it"],
    ],
  },
  {
    key: "thread-ask-the-guestbook",
    say: [
      ["Put my guestbook on Serv: the site, the Go code and its data.", "Taruh guestbook saya di Serv: situsnya, kode Go-nya, dan datanya."],
    ],
    src: [
      ["README.md", "The example is a guestbook: a static page, a dynamic site written in Go, and its data."],
      ["examples/guestbook/serv.yaml", "guestbook:"],
    ],
  },
  {
    key: "thread-tried-in-memory-first",
    say: [
      ["I'll try it on a chain held in memory.", "Saya akan mencobanya dulu di blockchain yang disimpan di memori."],
      [
        "Serv checked the code before it wrote anything, then wrote 6 entries to the log.",
        "Serv memeriksa kodenya sebelum menulis apa pun, lalu menulis 6 entri ke log.",
      ],
    ],
    src: [
      ["skills/serv/SKILL.md", "Without a chain in the file everything is in memory and gone when serv stops: use that to try things."],
      ["README.md", "Absent: a chain held in memory, lost on exit"],
      ["README.md", "`serv up` checks the code of every app before it writes anything"],
      ["cmd/serv/main.go", "site of %d files, %d entries written"],
    ],
    by: "6 is the count `serv up` printed for examples/guestbook on a chain held in memory (HERO_UP, the ToolCall of the thread; test/cli-source.test.ts)",
  },
  {
    key: "thread-ask-before-a-chain",
    say: [
      ["Write it to the chain in serv.yaml?", "Tulis ke blockchain di serv.yaml?"],
      ["Every write costs gas, and what goes on a chain stays there for good.", "Setiap penulisan memakan gas, dan apa yang masuk ke blockchain tetap di sana selamanya."],
    ],
    src: [
      ["README.md", "| `chain` | `rpc` and `contract` of an EVM chain."],
      ["skills/serv/SKILL.md", "Before anything goes to a public chain. It costs money, and it stays there for good."],
      ["docs/design.md", "Only writes cost gas and wait for a block."],
    ],
  },
  {
    key: "thread-written-and-served",
    say: [
      ["Written.", "Sudah ditulis."],
      [
        "Your node replays the log and serves the guestbook at `127.0.0.1:7378`.",
        "Node Anda memutar ulang log dan melayani guestbook di `127.0.0.1:7378`.",
      ],
    ],
    src: [
      ["README.md", "Open http://127.0.0.1:7378. The page comes from the static site, the list and the form from the app's code, and all of it was read from the log."],
      ["README.md", "A node, any computer running `serv`, replays the log into the state of the app and its services."],
    ],
  },
  {
    key: "card-no-server",
    say: [
      ["No server to keep alive", "Tanpa peladen yang harus dijaga"],
      ["The app, its code and its data live in one ordered log on the chain.", "Aplikasi, kodenya, dan datanya tinggal di satu log berurutan di blockchain."],
      ["Any computer that runs Serv can serve it.", "Komputer mana pun yang menjalankan Serv bisa melayaninya."],
    ],
    src: [
      ["README.md", "with a blockchain as their home instead of a server you keep alive"],
      ["README.md", "Serv keeps one ordered log of writes per app on the chain, the app's code included."],
      ["README.md", "A node keeps nothing the chain cannot give back, so any node replaces any other."],
    ],
  },
  {
    key: "card-services",
    say: [
      ["The services an app needs", "Layanan yang dibutuhkan aplikasi"],
      ["SQL, key-value storage, a cache, a queue and files, with Redis and Postgres clients.", "SQL, penyimpanan key-value, cache, antrean, dan berkas, dengan klien Redis dan Postgres."],
    ],
    src: [
      ["docs/compatibility.md", "| SQL: SQLite | works |"],
      ["docs/compatibility.md", "| Key-value | works |"],
      ["docs/compatibility.md", "| Cache with expiry | works |"],
      ["docs/compatibility.md", "| Queue | works |"],
      ["docs/compatibility.md", "| Files of a program | works |"],
      ["docs/compatibility.md", "| Redis / Valkey protocol | works, in part |"],
      ["docs/compatibility.md", "| PostgreSQL protocol | works, in part |"],
    ],
  },
  {
    key: "card-compose",
    say: [
      ["Start from a compose file", "Mulai dari berkas compose"],
      ["`serv up` reads a `docker-compose.yml`, and its services become one app.", "`serv up` membaca `docker-compose.yml`, dan layanannya menjadi satu aplikasi."],
    ],
    src: [
      ["docs/compatibility.md", "| `docker-compose.yml`, `serv up` | works, in part | All services are one app"],
      ["README.md", "All its services become one app"],
    ],
  },
  {
    key: "card-private",
    say: [
      ["Private unless you say public", "Privat, kecuali Anda menyatakan publik"],
      ["Only the owner of an app and the readers the owner names can open what it writes.", "Hanya pemilik aplikasi dan pembaca yang disebut pemilik yang bisa membuka apa yang ditulisnya."],
    ],
    src: [
      ["README.md", "What an app writes to the chain is sealed: its code, its files, the variables, and every request with its cookies. Only the owner and the readers the owner names can open it."],
      ["docs/compatibility.md", "With `public: true` an app is in the open"],
    ],
  },
  {
    key: "two-nodes-same-state",
    say: [
      ["A node on one computer", "Node di satu komputer"],
      ["The app and its services, built from the log.", "Aplikasi dan layanannya, disusun dari log."],
      ["A node on another", "Node di komputer lain"],
      ["The same, built from the same log, with an account of its own.", "Hal yang sama, disusun dari log yang sama, dengan akun sendiri."],
      ["Any node replaces any other", "Node mana pun bisa menggantikan yang lain"],
      ["A node keeps nothing that the chain cannot give back.", "Node tidak menyimpan apa pun yang tidak bisa dikembalikan blockchain."],
      ["Checked on a local chain: a second node with another account read the chain and reached the same state root.", "Diperiksa di blockchain lokal: node kedua dengan akun lain membaca blockchain dan mencapai akar keadaan (state root) yang sama."],
    ],
    src: [
      ["README.md", "A node keeps nothing the chain cannot give back, so any node replaces any other."],
      ["docs/design.md", "**Any node replaces any other.** Checked: a second node with another account read the chain and reached the same state root."],
      ["docs/compatibility.md", "| Two nodes with different accounts on one chain agree; an account that is not a writer is refused | works | |"],
      ["README.md", "replays the log into the state of the app and its services"],
    ],
  },
  {
    key: "reads-from-memory",
    say: [
      ["Reads come from memory", "Pembacaan dari memori"],
      ["A read is answered from the memory of a node.", "Pembacaan dijawab dari memori sebuah node."],
      ["Only writes cost gas and wait for a block.", "Hanya penulisan yang memakan gas dan menunggu sebuah blok."],
    ],
    src: [
      ["docs/design.md", "**Reads are free and fast** (from a node's memory). Only writes cost gas and wait for a block."],
    ],
  },
  {
    key: "history-is-checked",
    say: [
      ["History is checked", "Riwayat diperiksa"],
      ["A node checks every entry against the head hash kept in the contract, so the log cannot be rewritten unseen.", "Node memeriksa setiap entri terhadap hash kepala yang tersimpan di kontrak, jadi log tidak bisa ditulis ulang tanpa terlihat."],
      ["A failed request changes nothing, on every node alike.", "Permintaan yang gagal tidak mengubah apa pun, di setiap node."],
    ],
    src: [
      ["docs/design.md", "**History cannot be rewritten.** A node checks every entry against the head hash in the contract."],
      ["docs/design.md", "**A failed request changes nothing**, on every node alike."],
    ],
  },
  {
    key: "four-kinds-and-the-services",
    say: [
      ["Four kinds of app, and the services each gets: SQL, key-value storage, a cache, a queue and files, all kept in the log.", "Empat jenis aplikasi, dan layanan yang didapat masing-masing: SQL, penyimpanan key-value, cache, antrean, dan berkas, semuanya disimpan di log."],
      ["One node can also serve many apps that are on the chain.", "Satu node juga bisa melayani banyak aplikasi yang ada di blockchain."],
    ],
    src: [
      ["README.md", "Put the apps that are on the chain in a file, one on a line, and one node serves them all, each at its own name."],
      ["docs/compatibility.md", "| Go program compiled to WebAssembly with the Serv SDK | works |"],
      ["docs/compatibility.md", "| Go program (`net/http`, standard library) | works |"],
      ["docs/compatibility.md", "| Container image (Dockerfile, OCI image) | works, in part |"],
      ["docs/compatibility.md", "| `docker-compose.yml`, `serv up` | works, in part |"],
      ["docs/compatibility.md", "| Key-value | works |"],
      ["docs/compatibility.md", "| Cache with expiry | works |"],
      ["docs/compatibility.md", "| Queue | works |"],
      ["docs/compatibility.md", "| Files of a program | works |"],
      ["docs/compatibility.md", "| SQL: SQLite | works |"],
    ],
    by: "four kinds: the four rows of the kinds of app above (Go to WebAssembly, a Go program, a container image, a compose file)",
  },
  {
    key: "go-wasm-app",
    say: [
      ["Go compiled to WebAssembly", "Go yang dikompilasi ke WebAssembly"],
      ["`serv up` reads a file that names the app, its code and its static site.", "`serv up` membaca berkas yang menyebut aplikasi, kodenya, dan situs statisnya."],
      ["The app uses the Serv SDK: a `GET` is a question that the node answers from its state, and every other method is written to the chain first.", "Aplikasi memakai SDK Serv: `GET` adalah pertanyaan yang dijawab node dari keadaannya, dan setiap metode lain ditulis ke blockchain lebih dulu."],
      ["Run `serv up` again after a change: only files and code that changed are written.", "Jalankan `serv up` lagi setelah ada perubahan: hanya berkas dan kode yang berubah yang ditulis."],
    ],
    src: [
      ["docs/compatibility.md", "| Go program compiled to WebAssembly with the Serv SDK | works | `examples/guestbook`"],
      ["README.md", "`serv up` reads a file that names the app, its code and its static site"],
      ["README.md", "a `GET` is a question the node answers from its state; every other method is written to the chain first, then run by every node."],
      ["README.md", "Run `serv up` again after a change: only files and code that changed are written."],
    ],
  },
  {
    key: "linux-program",
    say: [
      ["A Linux program", "Program Linux"],
      ["A statically linked program for 64-bit RISC-V, such as a Go server built on `net/http`.", "Program RISC-V 64-bit yang ditautkan secara statis, misalnya peladen Go berbasis `net/http`."],
      ["Go programs run today; other languages are coming soon.", "Program Go sudah berjalan; bahasa lain segera hadir."],
      ["It runs in Serv's own machine, which answers the system calls itself.", "Program berjalan di mesin milik Serv sendiri, yang menjawab sendiri panggilan sistemnya."],
    ],
    src: [
      ["docs/compatibility.md", "| Go program (`net/http`, standard library) | works | Built for Linux on RISC-V, statically linked. Either a server that listens on a port"],
      ["docs/compatibility.md", "| Rust, C, C++, Zig | not yet |"],
      ["docs/compatibility.md", "| PHP, Ruby, Java, .NET | not yet | Not tried."],
      ["docs/design.md", "Serv's own RISC-V machine answers Linux system calls itself"],
      ["docs/design.md", "statically linked ELF file for 64-bit RISC-V"],
    ],
  },
  {
    key: "linux-program-with-its-files",
    say: [
      [
        "A program can bring its files along: the app is then a package, the program with the files and folders it finds when it runs.",
        "Program bisa membawa berkasnya sendiri: aplikasinya lalu menjadi paket, berisi program beserta berkas dan folder yang ditemukannya saat berjalan.",
      ],
      [
        "In `serv.yaml`, `files:` names the folder and `serv up` packs it with the code; an archive made with `tar` works the same.",
        "Di `serv.yaml`, `files:` menyebut foldernya dan `serv up` mengemasnya bersama kode; arsip yang dibuat dengan `tar` juga bisa dipakai.",
      ],
      ["What the program writes is stored for the app and lies over the files of the package.", "Apa yang ditulis program disimpan untuk aplikasinya dan berada di atas berkas paket."],
    ],
    src: [
      ["README.md", "A program can bring files along, as a program in a container image does: the app is then a package, a tar archive with the program as the file `app` at its top and beside it the files and folders it finds when it runs"],
      ["README.md", "In `serv.yaml`, `files:` names the folder and `serv up` packs it with the code; an archive made with `tar` works the same."],
      ["README.md", "What the program writes is stored for the app and lies over the files of the package"],
    ],
  },
  {
    key: "images-and-compose-files",
    say: [
      ["Container images and compose files", "Image kontainer dan berkas compose"],
      ["From an ordinary Dockerfile, or a `docker-compose.yml` whose services become one app.", "Dari Dockerfile biasa, atau `docker-compose.yml` yang layanannya menjadi satu aplikasi."],
      ["Images of Python 3.13 and Node.js 22 run as they are; packages from pip or npm, and frameworks, are coming soon.", "Image Python 3.13 dan Node.js 22 berjalan apa adanya; paket pip atau npm, dan kerangka kerja, segera hadir."],
      ["`postgres` is the official image, run as it is; `redis` is the one Serv has itself.", "`postgres` adalah image resmi yang dijalankan apa adanya; `redis` adalah yang dimiliki Serv sendiri."],
      ["Docker builds the images for `linux/riscv64`, and is not needed after that.", "Docker membuat image untuk `linux/riscv64`, dan tidak diperlukan lagi sesudahnya."],
      ["A compose file runs in part: an image has to exist for `linux/riscv64`, several keys and images are refused, the app can make no calls to the outside, and work between requests does not happen.", "Berkas compose hanya berjalan sebagian: image-nya harus ada untuk `linux/riscv64`, beberapa kunci dan image ditolak, aplikasi tidak bisa memanggil dunia luar, dan pekerjaan di antara permintaan tidak berjalan."],
      ["The example takes about a minute and a half to start.", "Contohnya perlu sekitar satu setengah menit untuk mulai."],
    ],
    src: [
      ["docs/compatibility.md", "An image from an ordinary Dockerfile runs"],
      ["docs/compatibility.md", "| `docker-compose.yml`, `serv up` | works, in part | All services are one app"],
      ["docs/compatibility.md", "CPython 3.13 of the image `python:3.13-alpine` for `linux/riscv64`, unchanged"],
      ["docs/compatibility.md", "Node.js 22 of Alpine 3.22 for `riscv64`, unchanged"],
      ["docs/compatibility.md", "Not tried: packages of `pip`, frameworks"],
      ["docs/compatibility.md", "Not tried: packages of `npm`, frameworks"],
      ["README.md", "`postgres` is the official image, run as it is; `redis` is the one Serv has itself."],
      ["README.md", "Docker builds the images for `linux/riscv64`, and is not needed after that."],
      ["docs/compatibility.md", "an image has to exist for that processor"],
      ["docs/compatibility.md", "| Outgoing network calls from an app | not yet |"],
      ["docs/compatibility.md", "**Refused**: more than one Redis, `secrets`, `configs`"],
      ["docs/compatibility.md", "Work between requests does not happen"],
      ["README.md", "The example takes about a minute and a half to start"],
    ],
  },
  {
    key: "sql-and-the-rest-over-http",
    say: [
      ["SQL, key-value, cache, queue and files", "SQL, key-value, cache, antrean, dan berkas"],
      ["A SQLite database inside the state machine, over HTTP, and the rest on the same address, `127.0.0.1:7377` by default in `serv dev`.", "Basis data SQLite di dalam mesin keadaan, lewat HTTP, dan sisanya di alamat yang sama, secara bawaan `127.0.0.1:7377` pada `serv dev`."],
      ["Every node ends with the same database file, byte for byte.", "Setiap node berakhir dengan berkas basis data yang sama, byte demi byte."],
      ["SQL whose result could differ between nodes is refused: `random()`, the date and time functions, `PRAGMA`, `ATTACH`.", "SQL yang hasilnya bisa berbeda antarnode ditolak: `random()`, fungsi tanggal dan waktu, `PRAGMA`, `ATTACH`."],
    ],
    src: [
      ["docs/design.md", "| Database (SQL) | SQLite inside the state machine |"],
      ["docs/compatibility.md", "| SQL: SQLite | works | Through Serv's HTTP API."],
      ["README.md", "`serv dev` listens there at 127.0.0.1:7377"],
      ["README.md", "A write is an entry of the log, so every node ends with the same database file, byte for byte."],
      ["docs/design.md", "**Reads are free and fast** (from a node's memory)."],
      ["README.md", "SQL whose result would differ between nodes is refused: `random()`, `uuid()`, the date and time functions"],
      ["README.md", "`PRAGMA`, `ATTACH`."],
    ],
  },
  {
    key: "redis-and-postgres-clients",
    say: [
      ["Redis and Postgres clients", "Klien Redis dan Postgres"],
      ["A node started with `-redis` or `-postgres` answers Redis clients or Postgres drivers on a local address.", "Node yang dimulai dengan `-redis` atau `-postgres` menjawab klien Redis atau driver Postgres di alamat lokal."],
      ["Neither asks for a password.", "Keduanya tidak meminta kata sandi."],
      ["Strings, hashes, sets, sorted sets, lists, counters, expiry and transactions work in Redis; streams, publish and subscribe, scripts and `BLPOP` do not yet.", "String, hash, set, sorted set, list, penghitung, masa berlaku, dan transaksi berfungsi di Redis; stream, publish dan subscribe, skrip, dan `BLPOP` belum."],
      ["The Postgres SQL is SQLite's, so `\\d` and the Postgres catalogs are not there, and a client from outside has no transaction that spans more than one statement.", "SQL Postgres-nya adalah SQL SQLite, jadi `\\d` dan katalog Postgres tidak ada, dan klien dari luar tidak punya transaksi yang mencakup lebih dari satu pernyataan."],
      ["For the real server, use the official `postgres` image in a compose file.", "Untuk peladen Postgres sungguhan, pakai image resmi `postgres` dalam berkas compose."],
    ],
    src: [
      ["docs/compatibility.md", "a node started with `-redis 127.0.0.1:6379`"],
      ["docs/compatibility.md", "a node started with `-postgres 127.0.0.1:5432`"],
      ["docs/compatibility.md", "there are no passwords"],
      ["docs/compatibility.md", "no password is asked and TLS is refused"],
      ["docs/compatibility.md", "strings (`SET` with all its options"],
      ["docs/compatibility.md", "counters (`INCR`, `INCRBY`, `INCRBYFLOAT`), hashes, sets, sorted sets, lists"],
      ["docs/compatibility.md", "times to live"],
      ["docs/compatibility.md", "transactions (`MULTI`, `EXEC`, `WATCH`)"],
      ["docs/compatibility.md", "Not yet: waiting (`BLPOP`), streams, publish and subscribe, scripts (`EVAL`)"],
      ["docs/compatibility.md", "Tried with `psql` 17 and these drivers"],
      ["docs/compatibility.md", "**The SQL is that of the SQL service (SQLite), not that of Postgres**: no `pg_catalog` (so `\\d` fails)"],
      ["docs/compatibility.md", "**From outside, no transactions over more than one statement**"],
      ["docs/compatibility.md", "The official image, in a `docker-compose.yml`: `image: postgres:17-alpine`. It is the real server"],
    ],
  },
  {
    key: "redis-and-postgres-inside-an-app",
    say: [
      ["A Linux program inside an app reaches both with the client or the driver it already uses, at `DATABASE_URL` and `REDIS_URL`.", "Program Linux di dalam aplikasi menjangkau keduanya dengan klien atau driver yang sudah dipakainya, di `DATABASE_URL` dan `REDIS_URL`."],
      [
        "Inside an app, the Postgres driver has real transactions with `BEGIN`, `COMMIT`, `ROLLBACK` and savepoints; when another connection wrote in between, `COMMIT` fails with `40001` and the program tries again.",
        "Di dalam aplikasi, driver Postgres punya transaksi sungguhan dengan `BEGIN`, `COMMIT`, `ROLLBACK`, dan savepoint; jika koneksi lain menulis di antaranya, `COMMIT` gagal dengan `40001` dan program mengulanginya.",
      ],
    ],
    src: [
      ["README.md", "A Linux program finds the services of its app where it finds them on any server, with the client or the driver it already uses"],
      ["docs/compatibility.md", "**From inside an app**: a Linux program connects to port 5432 of its own computer (`DATABASE_URL`"],
      ["docs/compatibility.md", "From inside an app: a Linux program connects to port 6379 of its own computer (`REDIS_URL`"],
      ["docs/compatibility.md", "with real transactions: `BEGIN`, `COMMIT`, `ROLLBACK`, `SAVEPOINT`."],
      ["README.md", "`BEGIN`, `COMMIT`, `ROLLBACK` and savepoints work here; when another connection wrote to the database in between, `COMMIT` fails with the code 40001 and the program tries again."],
    ],
  },
  {
    key: "s3-api",
    say: [
      ["The S3 API", "API S3"],
      ["A node also answers the S3 API, at `/_serv/s3` of its services address, in path style.", "Node juga menjawab API S3, di `/_serv/s3` pada alamat layanannya, dengan gaya path."],
      ["The `aws` command makes a bucket, uploads and downloads files, lists them and removes them.", "Perintah `aws` membuat bucket, mengunggah dan mengunduh berkas, menampilkan daftarnya, dan menghapusnya."],
      ["An object holds up to 16 MiB, and putting the same object again writes nothing.", "Objek berisi paling banyak 16 MiB, dan menaruh objek yang sama lagi tidak menulis apa pun."],
      [
        "Uploads in parts do not work yet, so raise the `multipart_threshold` of the `aws` command for a file above 8 MiB.",
        "Unggahan per bagian belum berfungsi, jadi naikkan `multipart_threshold` perintah `aws` untuk berkas di atas 8 MiB.",
      ],
      [
        "Copies, tags, versions, access keys and private objects do not work yet, and `aws s3 sync` sends every file each time.",
        "Salinan, tag, versi, kunci akses, dan objek privat belum berfungsi, dan `aws s3 sync` mengirim setiap berkas setiap kali.",
      ],
    ],
    src: [
      ["docs/compatibility.md", "| S3 API | works, in part | At `/_serv/s3` of the `services` address of a node (path style)."],
      ["docs/compatibility.md", "Tried with the `aws` command (2.39): make a bucket, copy up and down, list, remove."],
      ["docs/compatibility.md", "Objects up to 16 MiB; the `aws` command sends a file above 8 MiB in parts unless its `multipart_threshold` is raised."],
      ["docs/compatibility.md", "the same object put again writes nothing."],
      ["docs/compatibility.md", "Not yet: multipart uploads (larger files), copies, tags, versions, access keys and private objects, times of change (so `aws s3 sync` sends every file each time"],
    ],
  },
  {
    key: "many-apps-in-one-node",
    say: [
      ["Many apps in one node", "Banyak aplikasi dalam satu node"],
      ["`serv host` runs one node for many apps that are on the chain, each at its own name.", "`serv host` menjalankan satu node untuk banyak aplikasi yang sudah ada di blockchain, masing-masing di namanya sendiri."],
      [
        "The apps are listed in a file, one on a line, with the account each belongs to when that is not the account of the node.",
        "Aplikasinya ditulis dalam sebuah berkas, satu per baris, beserta akun pemiliknya jika itu bukan akun node tersebut.",
      ],
      [
        "Add a line and that app starts; take one out and it stops, and the other apps go on.",
        "Tambahkan satu baris dan aplikasi itu mulai; hapus satu baris dan aplikasi itu berhenti, sementara aplikasi lain terus berjalan.",
      ],
      ["While the chain does not answer, reading goes on and writing waits.", "Selama blockchain tidak menjawab, pembacaan tetap berjalan dan penulisan menunggu."],
      ["All apps of a node write with one account, one transaction after the other.", "Semua aplikasi di sebuah node menulis dengan satu akun, transaksinya satu per satu, bergantian."],
    ],
    src: [
      ["docs/compatibility.md", "| Many apps in one node, `serv host` | works | Each at its own name; the list of apps is a file, read again when it changes."],
      ["cmd/serv/main.go", "Run one node for many apps that are on the chain already"],
      ["README.md", "Put the apps that are on the chain in a file, one on a line, and one node serves them all, each at its own name."],
      ["README.md", "after it the account the app belongs to when that is not the account of the node"],
      ["README.md", "Add a line and that app starts; take one out and it stops;"],
      ["README.md", "An app of another account than its line says is not served, and the node says what to write; the other apps go on."],
      // That the others go on when a line is taken out: only an app that is no longer listed is stopped.
      ["internal/node/host.go", "if !slices.Contains(apps, c.app) { c.stop()"],
      ["README.md", "While the chain does not answer, reading goes on and writing waits."],
      ["docs/compatibility.md", "All apps of a node write with one account, one transaction after the other"],
    ],
  },
  {
    key: "sealed-for-owner-and-readers",
    say: [
      ["Private unless the owner says public", "Privat, kecuali pemilik menyatakan publik"],
      ["What an app writes to the chain is sealed.", "Apa yang ditulis aplikasi ke blockchain disegel."],
      ["Only the owner and the readers the owner names can open it, and every node that runs the app is among them.", "Hanya pemilik dan pembaca yang disebut pemilik yang bisa membukanya, dan setiap node yang menjalankan aplikasi itu termasuk di dalamnya."],
      ["The code of the app and its files", "Kode aplikasi dan berkasnya"],
      ["Its variables", "Variabelnya"],
      ["Every request that changes something, with its cookies", "Setiap permintaan yang mengubah sesuatu, beserta cookie-nya"],
    ],
    src: [
      ["README.md", "What an app writes to the chain is sealed: its code, its files, the variables, and every request with its cookies. Only the owner and the readers the owner names can open it."],
      ["README.md", "An app is private from its first entry on or never."],
      ["docs/compatibility.md", "**A node that runs the app reads all of it.**"],
    ],
  },
  {
    key: "sealed-with",
    say: [
      ["Entries are sealed with XChaCha20-Poly1305.", "Entri disegel dengan XChaCha20-Poly1305."],
      ["Each reader gets the key sealed with ML-KEM-768 and X25519 together.", "Setiap pembaca menerima kuncinya yang disegel dengan ML-KEM-768 dan X25519 bersama-sama."],
    ],
    src: [
      ["docs/compatibility.md", "XChaCha20-Poly1305 for the entries, ML-KEM-768 with X25519 for their keys"],
      ["docs/design.md", "ML-KEM-768 and X25519 together"],
    ],
  },
  {
    key: "still-visible",
    say: [
      ["When something is written, and by which account", "Kapan sesuatu ditulis, dan oleh akun mana"],
      ["About how large it is, filled up to about 130 sizes", "Kira-kira seberapa besar, dibulatkan ke atas ke sekitar 130 ukuran"],
      ["That the app exists, how many readers it has, and when they change", "Bahwa aplikasi itu ada, berapa pembacanya, dan kapan mereka berubah"],
      ["That a reading key is the same one as in another app", "Bahwa sebuah kunci baca sama dengan kunci di aplikasi lain"],
    ],
    src: [
      ["docs/compatibility.md", "when something is written, by which account, about how large it is (filled up to about 130 sizes), that the app exists, how many readers it has, when they change, and that a reading key is the same one as in another app"],
    ],
  },
  {
    key: "naming-a-reader",
    say: [
      ["A friend prints their key with `serv key` and you put it under `readers:`.", "Pembaca mencetak kuncinya dengan `serv key`, lalu pemilik menaruhnya di bawah `readers:`."],
      ["An app that everybody may read and check says `public: true`; an app is private from its first entry on, or never.", "Aplikasi yang boleh dibaca dan diperiksa siapa saja memakai `public: true`; aplikasi privat sejak entri pertamanya, atau tidak sama sekali."],
      ["Keep a copy of the reading key file that the first `serv up` on a chain makes: without it, and without a node that can still read the app, its data is lost for good.", "Simpan salinan berkas kunci baca yang dibuat `serv up` pertama di sebuah blockchain: tanpa berkas itu dan tanpa node yang masih bisa membaca aplikasinya, datanya hilang selamanya."],
    ],
    src: [
      ["README.md", "They print their public key with `serv key`, and you put it in `serv.yaml`"],
      ["README.md", "readers: [node-of-a-friend.pub]"],
      ["README.md", "An app that everybody may read and check says `public: true`"],
      ["README.md", "An app is private from its first entry on or never."],
      ["README.md", "The first `serv up` on a chain makes a reading key on your computer and says in which file it is."],
      ["README.md", "**Keep a copy of that file**: without it, and without a node that can still read the app, its data is lost for good."],
    ],
  },
  {
    key: "limit-local-chain",
    say: [
      ["Checked on a local chain", "Diperiksa di blockchain lokal"],
      ["Everything was checked on a local EVM chain, with no more than two nodes and no load.", "Semuanya diperiksa di blockchain EVM lokal, dengan paling banyak dua node dan tanpa beban."],
      ["Until the operator network exists, you run the nodes.", "Sampai jaringan operator ada, Anda sendiri yang menjalankan node."],
      ["A public test network", "Jaringan uji publik"],
    ],
    src: [
      ["docs/design.md", "local EVM chain only: no public test network, no more than two nodes, no load"],
      ["docs/compatibility.md", "| A public test network | not yet | |"],
      ["docs/design.md", "Until the operator network exists, that is you"],
    ],
  },
  {
    key: "limit-signatures",
    say: [
      ["Signatures are not post-quantum", "Tanda tangan belum pascakuantum"],
      ["Accounts sign with the chain's own scheme, secp256k1, which a quantum computer can break.", "Akun menandatangani dengan skema bawaan blockchain, secp256k1, yang bisa dibobol komputer kuantum."],
      ["The keys that seal private apps are hybrid post-quantum.", "Kunci yang menyegel aplikasi privat sudah hibrida pascakuantum."],
      ["Signatures can change only after the chains support a new scheme.", "Skema tanda tangan hanya bisa diganti setelah blockchain mendukung skema baru."],
    ],
    src: [
      ["docs/design.md", "**Signatures are the chain's own (secp256k1), not post-quantum.** That waits on the chains."],
      ["docs/design.md", "secp256k1, which a quantum computer gets from a signature"],
      ["docs/compatibility.md", "ML-KEM-768 with X25519 for their keys"],
    ],
  },
  {
    key: "limit-private-apps",
    say: [
      ["Limits of private apps", "Batas aplikasi privat"],
      ["A reader the owner takes off can still open entries until every node has read the new key, a few seconds.", "Pembaca yang dicabut pemilik masih bisa membuka entri sampai setiap node membaca kunci baru, beberapa detik."],
      ["Throwing away the keys of an app", "Membuang kunci sebuah aplikasi"],
      ["The judge for private apps", "Hakim untuk aplikasi privat"],
    ],
    src: [
      ["docs/design.md", "The reader that was taken off can open such an entry"],
      ["docs/design.md", "for the few seconds until every node has read the new key"],
      ["docs/compatibility.md", "Not yet: throwing the keys of an app away, the judge for private apps."],
    ],
  },
  {
    key: "limit-slow-and-gas",
    say: [
      ["Slow computing, writes that cost gas", "Komputasi lambat, penulisan memakan gas"],
      ["A program runs in Serv's own RISC-V machine at about 10 million steps a second, far slower than a real processor.", "Program berjalan di mesin RISC-V milik Serv dengan sekitar 10 juta langkah per detik, jauh lebih lambat daripada prosesor sungguhan."],
      ["Every write is a transaction that costs gas and waits for a block, so a busy write path does not fit.", "Setiap penulisan adalah transaksi yang memakan gas dan menunggu sebuah blok, jadi jalur tulis yang sibuk tidak cocok."],
    ],
    src: [
      ["README.md", "About 10 million steps a second: far slower than a real processor."],
      ["docs/design.md", "Serv's own RISC-V machine"],
      ["docs/design.md", "**Every write is a transaction.** Gas and one block of waiting"],
      ["docs/design.md", "A busy write path does not fit."],
    ],
  },
  {
    key: "limit-disputes",
    say: [
      ["Disputes", "Sengketa"],
      ["A court contract takes a stake for each claim and can prove a wrong result of bare machine code wrong on the chain.", "Kontrak pengadilan mengambil stake untuk setiap klaim dan bisa membuktikan di blockchain bahwa hasil kode mesin mentah salah."],
      ["Disputes over the result of a Linux program", "Sengketa atas hasil program Linux"],
      ["A network of nodes with stakes", "Jaringan node dengan stake"],
    ],
    src: [
      ["README.md", "It posts the hash of the result with a stake"],
      ["README.md", "the court judges bare machine code only (RV64IM)"],
      ["docs/compatibility.md", "| A wrong result of bare machine code is proven wrong on the chain | works | Local chain |"],
      ["docs/compatibility.md", "| The same for a Linux program | not yet | The judge on the chain does not know Linux mode |"],
      ["docs/compatibility.md", "| A network of nodes with stakes | not yet | |"],
    ],
  },
  {
    key: "coming-soon-services-and-languages",
    say: [
      ["MySQL, MongoDB, Kafka, RabbitMQ, NATS and SQS", "MySQL, MongoDB, Kafka, RabbitMQ, NATS, dan SQS"],
      ["A custom domain with TLS", "Domain sendiri dengan TLS"],
      ["Calls from an app to another computer", "Panggilan dari aplikasi ke komputer lain"],
      ["Programs in Rust, C, PHP, Ruby, Java and .NET", "Program Rust, C, PHP, Ruby, Java, dan .NET"],
    ],
    src: [
      ["docs/compatibility.md", "| MySQL / MariaDB | not yet | |"],
      ["docs/compatibility.md", "| MongoDB | not yet | |"],
      ["docs/compatibility.md", "| Kafka, RabbitMQ, NATS, SQS | not yet | |"],
      ["docs/compatibility.md", "| Custom domain, TLS | not yet | |"],
      ["docs/compatibility.md", "| Outgoing network calls from an app | not yet |"],
      ["docs/compatibility.md", "| Rust, C, C++, Zig | not yet |"],
      ["docs/compatibility.md", "| PHP, Ruby, Java, .NET | not yet | Not tried."],
    ],
  },
  {
    key: "limit-log-format-and-rent",
    say: [
      ["The format of the log has changed between versions and may change again.", "Format log sudah berubah antarversi dan bisa berubah lagi."],
      ["Paying for an app", "Membayar sebuah aplikasi"],
      ["Rent is paid by the hour in a stablecoin: a contract in the repository, checked on a local chain with a test token only, never with real money.", "Sewa dibayar per jam dengan stablecoin: kontrak di repositori, hanya diperiksa di blockchain lokal dengan token uji, tidak pernah dengan uang sungguhan."],
    ],
    src: [
      ["docs/compatibility.md", "steps and hashes changed with v0.20.0 and again with v0.20.1"],
      ["docs/compatibility.md", "A log is read by nodes of one version: steps and hashes changed"],
      ["docs/compatibility.md", "Rent: an app is paid for by the hour, in advance, in a token of the chain (a stablecoin)"],
      ["docs/compatibility.md", "Checked on a local chain with a test token only, never with a real stablecoin"],
      ["README.md", "An app is rented by the hour and paid for in advance, as a server is."],
    ],
  },
  {
    key: "free-and-open-source",
    say: [
      ["Serv is free and open source under the AGPL-3.0, for any purpose, at home or at work.", "Serv gratis dan sumber terbuka di bawah AGPL-3.0, untuk tujuan apa pun, di rumah atau di kantor."],
    ],
    src: [
      ["README.md", "Serv is free and open source under the"],
      ["README.md", "[GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0)"],
      ["README.md", "for any purpose, at home or at work."],
    ],
    by: "the GNU AGPL version 3 is a free software licence, and the whole source is public on GitHub at no cost",
  },
  {
    key: "commercial-licence",
    say: [
      ["Where the AGPL does not fit, a commercial licence is available.", "Jika AGPL tidak cocok, tersedia lisensi komersial."],
    ],
    src: [
      ["COMMERCIAL_LICENSE.md", "If the AGPL does not fit how you want to use serv, you can buy a"],
      ["README.md", "A [commercial license](COMMERCIAL_LICENSE.md) is available."],
    ],
  },
  {
    key: "build-needs",
    say: [
      ["You get Serv by building it from source, with git and Go 1.27.5 or newer.", "Serv didapat dengan membangunnya dari kode sumber, dengan git dan Go 1.27.5 atau lebih baru."],
    ],
    src: [
      ["README.md", "Needs Go 1.27.5 or newer."],
      ["skills/serv/SKILL.md", "From the source: `go build ./cmd/serv`."],
      ["go.mod", "module github.com/sgnd/serv"],
    ],
  },
  {
    key: "licence",
    say: [
      ["The source is on GitHub, and the `LICENSE` file in the repository is the GNU Affero General Public License, version 3.", "Kode sumbernya ada di GitHub, dan berkas `LICENSE` di repositori adalah GNU Affero General Public License versi 3."],
    ],
    src: [
      ["README.md", "[GNU Affero General Public License v3.0](LICENSE) (AGPL-3.0)"],
      ["LICENSE", "GNU AFFERO GENERAL PUBLIC LICENSE"],
      ["LICENSE", "Version 3, 19 November 2007"],
      ["go.mod", "module github.com/sgnd/serv"],
    ],
    by: "the repository is github.com/sgnd/serv on GitHub, the module path of go.mod",
  },
  {
    key: "guestbook-page-and-chain",
    say: [
      ["Its page opens at `http://127.0.0.1:7378`.", "Halamannya terbuka di `http://127.0.0.1:7378`."],
      ["To use a chain, start a local chain with `anvil` from Foundry and name it under `chain:` in `serv.yaml`; the private key of the account that pays for writes is read from `SERV_KEY`.", "Untuk memakai blockchain, jalankan blockchain lokal dengan `anvil` dari Foundry dan sebut di bawah `chain:` pada `serv.yaml`; kunci privat akun yang membayar penulisan dibaca dari `SERV_KEY`."],
    ],
    src: [
      ["README.md", "Open http://127.0.0.1:7378."],
      ["README.md", "Start a local chain (`anvil`, from Foundry) and add it to `serv.yaml`:"],
      ["README.md", "chain:\n  rpc: http://127.0.0.1:8545"],
      ["README.md", "The private key of the account that pays for writes is read from `SERV_KEY`"],
    ],
  },
  {
    key: "deploy-to-a-running-node",
    say: [
      [
        "`serv deploy` gives a running node, at its services address, new code for its app: WebAssembly, a Linux program for RISC-V, a package or the archive of a container image.",
        "`serv deploy` memberi node yang sedang berjalan, di alamat layanannya, kode baru untuk aplikasinya: WebAssembly, program Linux untuk RISC-V, paket, atau arsip image kontainer.",
      ],
      ["The node writes it to the chain, and every node of the app then runs it.", "Node itu menulisnya ke blockchain, lalu setiap node aplikasi itu menjalankannya."],
      [
        "Code that the check of a node refuses is refused first, with the reason, and the node gets nothing.",
        "Kode yang ditolak pemeriksaan node sudah ditolak lebih dulu, beserta alasannya, dan node tidak menerima apa pun.",
      ],
    ],
    src: [
      ["cmd/serv/main.go", "serv deploy [-node url] file"],
      ["cmd/serv/main.go", "Give a running node, at its -services address, the code of the app: WebAssembly, a Linux program for RISC-V, a package, or the archive of a container image."],
      ["cmd/serv/main.go", "The node writes it to the chain; every node of the app then runs it."],
      ["cmd/serv/main.go", "Code the check of a node refuses is refused first, with the reason, and the node gets nothing."],
    ],
  },
  {
    key: "box-keeps-running",
    say: [
      ["Keeps running.", "Terus berjalan."],
      ["Use a second terminal for the rest.", "Pakai terminal kedua untuk sisanya."],
    ],
    src: [
      ["README.md", "`serv dev` listens there at 127.0.0.1:7377"],
    ],
    by: "`serv up` and `serv dev` serve until they are stopped, so the rest needs a second terminal: seen in a run on the in-memory chain, 2026-12-19",
  },
  {
    key: "made-by-efolusi",
    say: [
      ["Open-source software that runs apps from a chain, made by Efolusi.", "Perangkat lunak sumber terbuka untuk menjalankan aplikasi dari blockchain, dibuat oleh Efolusi."],
    ],
    src: [
      ["LICENSE", "GNU AFFERO GENERAL PUBLIC LICENSE"],
    ],
    by: "that Efolusi makes serv is a fact of the brand, not of the source",
  },
]
