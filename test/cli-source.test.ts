import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import {
  BUILD_COMMANDS,
  CHECKED_VERSION,
  COMPOSE_STEPS,
  FILE_LINES,
  GO_VERSION,
  HERO_STEPS,
  LINUX_STEPS,
  READERS_LINES,
  SIZE_COUNT,
  STEPS_PER_SECOND,
} from "../lib/landing/copy"
import { cliDir, haveCli, source } from "./cli-checkout"
import { BOX_STEPS, servCommand, servCommandsIn } from "./support"

// What the page says, read from the source and the docs of serv at the commit the page names. CI checks
// it out at that commit and sets SERV_CLI_DIR (test/ci.test.ts keeps the two in step). On a machine with
// no checkout these are skipped, and test/copy.test.ts is what runs. Nothing from the checkout is run:
// the files are read as text.
const run = haveCli ? describe : describe.skip

/** The flags a command of serv reads: the names its flag set declares, up to the first `Parse`. */
function flagsOf(file: string, command: string): string[] {
  const text = source(file)
  const start = text.indexOf(`flag.NewFlagSet("serv ${command}"`)
  expect(start, `no flag set for serv ${command}`).toBeGreaterThanOrEqual(0)
  const end = text.indexOf(".Parse(", start)
  return [...text.slice(start, end).matchAll(/fs\.(?:String|Bool|Uint64|Int|Duration)\("([a-z-]+)"/g)].map((m) => m[1])
}

run("the commands and flags on the page exist in serv", () => {
  it("only name commands that serv dispatches", () => {
    const main = source("cmd/serv/main.go")
    const block = /switch args\[0\] \{([\s\S]*?)\n\tdefault:/.exec(main)?.[1] ?? ""
    const names = [...block.matchAll(/case ((?:"[^"]+"(?:, )?)+):/g)].flatMap((m) => [...m[1].matchAll(/"([^"]+)"/g)].map((n) => n[1]))
    expect(names).toEqual(expect.arrayContaining(["version", "dev", "node", "host", "up", "run", "key", "deploy", "court", "rent"]))
    for (const lang of ["en", "id"] as const) {
      const lines = servCommandsIn(lang)
      expect(lines.length).toBeGreaterThan(8)
      for (const line of lines) expect(names, `${lang}: ${line}`).toContain(line.split(" ")[1])
    }
  })

  it("only name flags that those commands read, and the defaults the page leans on", () => {
    expect(flagsOf("cmd/serv/main.go", "dev").sort()).toEqual(["addr", "app", "postgres", "redis", "services"])
    expect(flagsOf("cmd/serv/main.go", "up")).toEqual(["f"])
    const main = source("cmd/serv/main.go")
    // `serv dev` serves visitors at 7378 and the services at 7377: the addresses of the commands on the page.
    expect(main).toContain('fs.String("addr", "127.0.0.1:7378", "address to listen on")')
    expect(main).toContain('fs.String("services", "127.0.0.1:7377", "local address of the services of the app over HTTP; empty: none")')
    expect(main).toContain("local address for Redis clients, such as 127.0.0.1:6379")
    expect(main).toContain("local address for Postgres clients, such as 127.0.0.1:5432")
    for (const lang of ["en", "id"] as const) {
      for (const line of servCommandsIn(lang)) {
        const [, command, ...rest] = line.split(" ")
        for (const flag of rest.filter((word) => /^-[a-z]/.test(word))) {
          expect(flagsOf("cmd/serv/main.go", command), `${lang}: ${line}`).toContain(flag.slice(1))
        }
      }
    }
  })

  it("print the version the page names, and build with the Go the module asks for", () => {
    expect(source("cmd/serv/main.go")).toContain(`const version = "${CHECKED_VERSION.slice(1)}"`)
    expect(source("cmd/serv/main.go")).toContain('fmt.Fprintln(stdout, "v"+version)')
    expect(source("go.mod")).toMatch(new RegExp(`^go ${GO_VERSION.replace(".", "\\.")}$`, "m"))
    expect(source("go.mod")).toMatch(/^module github\.com\/sgnd\/serv$/m)
    expect(source("README.md")).toContain(`Needs Go ${GO_VERSION} or newer.`)
    // The build command of the page is `go build` of the one `main` package, under cmd/serv.
    expect(BUILD_COMMANDS[0]).toBe("git clone https://github.com/sgnd/serv.git")
    expect(BUILD_COMMANDS[1]).toBe("cd serv && go build -o serv ./cmd/serv")
    expect(existsSync(join(cliDir, "cmd/serv/main.go"))).toBe(true)
  })

  it("name examples that are in the repository, and no tag or release", () => {
    for (const folder of ["examples/guestbook", "examples/compose"]) expect(existsSync(join(cliDir, folder)), folder).toBe(true)
    expect(existsSync(join(cliDir, "skills/serv/SKILL.md"))).toBe(true)
    expect(existsSync(join(cliDir, "docs/compatibility.md"))).toBe(true)
    expect(existsSync(join(cliDir, "docs/design.md"))).toBe(true)
    expect(COMPOSE_STEPS.map((s) => s.command)).toEqual(["cd examples/compose", "serv up"])
  })
})

run("the file and the sample on the page are the example's own", () => {
  it("shows the serv.yaml of the guestbook example, without its comments", () => {
    const file = source("examples/guestbook/serv.yaml")
      .split("\n")
      .filter((line) => line.trim() !== "" && !line.trim().startsWith("#"))
    expect([...FILE_LINES]).toEqual(file)
  })

  it("shows the sample lines serv prints, in its words", () => {
    const main = source("cmd/serv/main.go")
    const [up, sign, list] = HERO_STEPS
    expect(up.command).toBe("serv up")
    expect(up.output?.[0]).toMatch(/^serv: guestbook: code deployed, \d+ bytes, hash [0-9a-f]{8}…[0-9a-f]{8}$/)
    expect(main).toContain('"serv: %s: code deployed, %d bytes, hash %x\\n"')
    expect(up.output?.[1]).toMatch(/^serv: guestbook: site of 3 files, 6 entries written$/)
    expect(main).toContain('"serv: %s: site of %d files, %d entries written\\n"')
    expect(up.output?.[2]).toBe('serv: http://127.0.0.1:7378, app "guestbook", chain in memory (lost on exit)')
    expect(main).toContain('"serv: http://%s, %s\\n"')
    expect(main).toContain('"app %q, chain in memory (lost on exit)"')
    // The site of the example has three files, and the app is named guestbook.
    expect(existsSync(join(cliDir, "examples/guestbook/site/index.html"))).toBe(true)
    expect(source("examples/guestbook/serv.yaml")).toMatch(/^ {2}guestbook:$/m)
    expect(sign.output).toEqual(["1"])
    expect(list.output?.[0]).toMatch(/^\d+ 0{40} hello from the chain$/)
  })

  it("posts and lists the way the guestbook app does", () => {
    const app = source("examples/guestbook/main.go")
    expect(app).toContain('case "POST /sign":')
    expect(app).toContain("return serv.Text(200, strconv.Itoa(n))")
    expect(app).toContain('case "GET /list":')
    expect(app).toContain('line := strconv.FormatUint(serv.Now(), 10) + " " + hex.EncodeToString(sender[:]) + " " + string(r.Body)')
  })

  it("shows the lines of `serv run` in its words", () => {
    const machine = source("cmd/serv/machine.go")
    expect(machine).toContain('"steps: %d\\nhash:  %s\\n"')
    expect(machine).toContain('"state: exited with code %d\\n"')
    const run = LINUX_STEPS[1]
    expect(run.command).toBe("serv run app")
    expect(run.output?.[1]).toMatch(/^steps: \d+$/)
    expect(run.output?.[2]).toMatch(/^hash: {2}[0-9a-f]{8}…[0-9a-f]{8}$/)
    expect(run.output?.[3]).toBe("state: exited with code 0")
    expect(LINUX_STEPS[0].command).toBe("GOOS=linux GOARCH=riscv64 CGO_ENABLED=0 go build -o app .")
    expect(source("README.md")).toContain("GOOS=linux GOARCH=riscv64 CGO_ENABLED=0 go build -o app .")
  })

  it("shows the answers of the services in the shapes the node writes", () => {
    const sql = source("internal/sqldb/sqldb.go")
    expect(sql).toContain('said["changes"], said["last_insert_rowid"] = db.Changes(), db.LastInsertRowID()')
    const http = source("internal/node/http.go")
    for (const route of ["GET /_serv/kv/{key}", "PUT /_serv/kv/{key}"]) expect(http, route).toContain(`"${route}"`)
    expect(http).toContain("/_serv/sql")
    expect(source("README.md")).toContain(`curl -d '{"sql":"CREATE TABLE note (id INTEGER PRIMARY KEY, text TEXT)"}' localhost:7377/_serv/sql`)
    expect(source("README.md")).toContain("redis-cli set greeting hello")
    expect(source("README.md")).toContain('psql "host=127.0.0.1 port=5432 sslmode=disable"')
  })
})

run("the claims of the page are the docs' of that commit", () => {
  // The docs wrap their lines: a phrase is read with every run of white space as one space.
  const flat = (text: string) => text.replace(/\s+/g, " ")
  const compat = () => flat(source("docs/compatibility.md"))
  const design = () => flat(source("docs/design.md"))
  const readme = () => flat(source("README.md"))

  it("say the state: a local chain only, no public test network, no network of nodes", () => {
    expect(compat()).toContain(`State: ${CHECKED_VERSION}, checked on a local chain only.`)
    expect(compat()).toContain("| A public test network | not yet | |")
    expect(compat()).toContain("| A network of nodes with stakes | not yet | |")
    expect(design()).toContain("no public test network, no more than two nodes, no load")
    expect(design()).toContain("Someone must run nodes.")
  })

  it("say what is sealed, with what, and what stays visible", () => {
    expect(design()).toContain("XChaCha20-Poly1305")
    expect(design()).toContain("ML-KEM-768 and X25519 together")
    expect(compat()).toContain("XChaCha20-Poly1305 for the entries, ML-KEM-768 with X25519 for their keys")
    expect(compat()).toContain(`(filled up to about ${SIZE_COUNT} sizes)`)
    expect(compat()).toContain("how many readers it has, when they change, and that a reading key is the same one as in another app")
    expect(compat()).toContain("**A node that runs the app reads all of it.**")
    expect(compat()).toContain("Not yet: throwing the keys of an app away, the judge for private apps.")
    expect(design()).toContain("The reader that was taken off can open such an entry")
    expect(readme()).toContain("An app is private from its first entry on or never.")
    expect(readme()).toContain("**Keep a copy of that file**")
  })

  it("say that signatures are not post-quantum", () => {
    expect(design()).toContain("**Signatures are the chain's own (secp256k1), not post-quantum.**")
  })

  it("say how slow the machine is, and that a write costs gas and waits for a block", () => {
    expect(readme()).toContain(`About ${STEPS_PER_SECOND} million steps a second: far slower than a real processor.`)
    expect(design()).toContain("**Every write is a transaction.** Gas and one block of waiting")
  })

  it("say what the court can judge, and what is not there", () => {
    expect(readme()).toContain("the court judges bare machine code only (RV64IM)")
    expect(compat()).toContain("| The same for a Linux program | not yet | The judge on the chain does not know Linux mode |")
    expect(compat()).toContain("| Custom domain, TLS | not yet | |")
    for (const row of ["| MySQL / MariaDB | not yet |", "| MongoDB | not yet |", "| Kafka, RabbitMQ, NATS, SQS | not yet |"]) expect(compat()).toContain(row)
    expect(compat()).toContain("| Rust, C, C++, Zig | not yet |")
    expect(compat()).toContain("| PHP, Ruby, Java, .NET | not yet | Not tried.")
    expect(compat()).toContain("| Outgoing network calls from an app | not yet |")
  })

  it("say what was tried, and what was not", () => {
    expect(compat()).toContain("CPython 3.13 of the image `python:3.13-alpine`")
    expect(compat()).toContain("Node.js 22 of Alpine")
    expect(compat()).toContain("Not tried: packages of `pip`, frameworks")
    expect(compat()).toContain("Not tried: packages of `npm`, frameworks")
    expect(compat()).toContain("**Docker** builds for `linux/riscv64`")
    expect(readme()).toContain("The example takes about a minute and a half to start")
  })

  it("say what the Redis and Postgres clients can and cannot do", () => {
    expect(compat()).toContain("Not yet: waiting (`BLPOP`), streams, publish and subscribe, scripts (`EVAL`)")
    expect(compat()).toContain("no `pg_catalog` (so `\\d` fails)")
    expect(compat()).toContain("**From outside, no transactions over more than one statement**")
    expect(compat()).toContain("there are no passwords")
    expect(compat()).toContain("a node started with `-postgres 127.0.0.1:5432`")
  })

  it("say that SQL which differs between nodes is refused, and that every node ends with the same file", () => {
    expect(readme()).toContain("every node ends with the same database file, byte for byte")
    expect(readme()).toContain("`random()`, `uuid()`, the date and time functions")
    expect(readme()).toContain("`PRAGMA`, `ATTACH`")
  })

  it("say that two nodes agree, that reads cost nothing and that the history is checked", () => {
    expect(design()).toContain("a second node with another account read the chain and reached the same state root")
    expect(design()).toContain("A node checks every entry against the head hash in the contract.")
    expect(design()).toContain("A failed request changes nothing")
    expect(compat()).toContain("| Two nodes with different accounts on one chain agree; an account that is not a writer is refused | works | |")
  })

  it("say that rent exists, checked with a test token on a local chain only, and that the log is read by nodes of one version", () => {
    expect(compat()).toContain("Checked on a local chain with a test token only, never with a real stablecoin")
    expect(compat()).toContain("A log is read by nodes of one version")
  })

  it("say how a reader is named, what `serv key` does, and the chain a person starts", () => {
    expect(readme()).toContain("They print their public key with `serv key`")
    expect(readme()).toContain("readers: [node-of-a-friend.pub]")
    // The file lines keep their indentation, so they are read from the text as it is written.
    expect(source("README.md")).toContain(READERS_LINES.join("\n"))
    expect(readme()).toContain("`public: true`")
    expect(readme()).toContain("The private key of the account that pays for writes is read from `SERV_KEY`")
    expect(readme()).toContain("Start a local chain (`anvil`, from Foundry)")
    expect(source("cmd/serv/main.go")).toContain("Print the public reading key of this computer, and make the key when")
  })

  it("is licensed as the page says: the LICENSE file is the GNU AGPL, version 3", () => {
    expect(source("LICENSE")).toContain("GNU AFFERO GENERAL PUBLIC LICENSE")
    expect(source("LICENSE")).toMatch(/Version 3, 19 November 2007/)
  })

  it("has no release: the page says so, and the README of the repository still carries no tag", () => {
    expect(BOX_STEPS.some((step) => /releases|download|brew|apt|npm install/i.test(step.command))).toBe(false)
    expect(servCommand("serv up")).toBe("serv up")
    expect(readFileSync(join(cliDir, "go.mod"), "utf8")).toContain("module github.com/sgnd/serv")
  })
})
