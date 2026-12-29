import { existsSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import {
  BUILD_COMMANDS,
  CHAIN_LINES,
  COMPOSE_STEPS,
  DEPLOY_STEPS,
  FILE_LINES,
  GO_VERSION,
  HERO_UP,
  GUESTBOOK_ENTRIES,
  GUESTBOOK_SITE_FILES,
  HOST_STEPS,
  LINUX_STEPS,
  READERS_LINES,
  REQUEST_SECONDS,
  REQUEST_STEPS_MILLIONS,
  S3_OBJECT_MIB,
  S3_PARTS_MIB,
  S3_STEPS,
  SIZE_COUNT,
} from "../lib/landing/copy"
import { cliDir, haveCli, source } from "./cli-checkout"
import { servCommandsIn } from "./support"

// The commands, the flags and the samples of the page, read from the source of serv at the commit the
// page names. CI checks it out at that commit and sets SERV_CLI_DIR (test/ci.test.ts keeps the two in
// step). On a machine with no checkout these are skipped, and test/copy.test.ts is what runs. Nothing
// from the checkout is run: the files are read as text. The sentences of the page are held to the same
// source by test/page-facts.test.ts.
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
    // `serv deploy` reads one flag, -node, whose default is the services address of `serv dev`; the file is the one the
    // command's own message names.
    expect(flagsOf("cmd/serv/main.go", "deploy")).toEqual(["node"])
    expect(source("cmd/serv/main.go")).toContain('fs.String("node", "http://127.0.0.1:7377", "address of the services of a running node")')
    expect(source("cmd/serv/main.go")).toContain('"give one file: serv deploy app.wasm, or image.tar"')
    expect(DEPLOY_STEPS[0].command).toBe("serv deploy -node http://127.0.0.1:7377 app.wasm")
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

  it("build as the README does, with the Go the module asks for, and print a version", () => {
    expect(source("cmd/serv/main.go")).toContain('fmt.Fprintln(stdout, "v"+version)')
    expect(source("go.mod")).toMatch(new RegExp(`^go ${GO_VERSION.replaceAll(".", "\\.")}$`, "m"))
    expect(source("go.mod")).toMatch(/^module github\.com\/sgnd\/serv$/m)
    expect(source("README.md")).toContain(`Needs Go ${GO_VERSION} or newer.`)
    // The first three lines of the page are the README's own, in its order ("Try it").
    expect(source("README.md")).toContain(BUILD_COMMANDS.slice(0, 3).join("\n"))
    // `go install` of the one `main` package writes `serv` to the bin folder of GOPATH (when GOBIN is not set); the
    // page puts that folder on the PATH, then calls `serv` bare, as the README's later examples do.
    expect(BUILD_COMMANDS[3]).toBe('export PATH="$(go env GOPATH)/bin:$PATH"')
    expect(BUILD_COMMANDS[4]).toBe("serv version")
    expect(source("README.md")).toContain("serv host -rpc <url> -contract 0x... -apps apps.txt")
    expect(existsSync(join(cliDir, "cmd/serv/main.go"))).toBe(true)
  })

  it("state the numbers of its sentences as the docs and the README do", () => {
    // The sentences that carry these numbers are also tied to their phrases by test/page-facts.test.ts;
    // this reads the constants themselves, so a change of the number alone fails here.
    expect(source("docs/compatibility.md").replace(/\s+/g, " ")).toContain(`(filled up to about ${SIZE_COUNT} sizes)`)
    expect(source("README.md").replace(/\s+/g, " ")).toContain(`${REQUEST_STEPS_MILLIONS} million of them take about ten to twenty seconds.`)
    expect(REQUEST_SECONDS).toEqual([10, 20])
    expect(source("docs/compatibility.md").replace(/\s+/g, " ")).toContain(`Objects up to ${S3_OBJECT_MIB} MiB; the \`aws\` command sends a file above ${S3_PARTS_MIB} MiB in parts`)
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
  it("shows the chain block of serv.yaml as the README writes it", () => {
    expect(source("README.md")).toContain(["```yaml", ...CHAIN_LINES, "```"].join("\n"))
  })

  it("shows the readers of an app as the README writes them", () => {
    // The file lines keep their indentation, so they are read from the text as it is written.
    expect(source("README.md")).toContain(READERS_LINES.join("\n"))
  })

  it("shows the commands for many apps in one node as the README writes them", () => {
    expect(source("README.md")).toContain(HOST_STEPS.map((s) => s.command).join("\n"))
  })

  it("shows the serv.yaml of the guestbook example, without its comments", () => {
    const file = source("examples/guestbook/serv.yaml")
      .split("\n")
      .filter((line) => line.trim() !== "" && !line.trim().startsWith("#"))
    expect([...FILE_LINES]).toEqual(file)
  })

  it("shows the sample lines serv prints, in its words", () => {
    const main = source("cmd/serv/main.go")
    const up = HERO_UP
    expect(up.command).toBe("serv up")
    expect(up.output?.[0]).toMatch(/^serv: guestbook: code deployed, \d+ bytes, hash [0-9a-f]{8}…[0-9a-f]{8}$/)
    expect(main).toContain('"serv: %s: code deployed, %d bytes, hash %x\\n"')
    // The thread says the counts in a sentence too: they are this line's numbers, written by hand here.
    expect(GUESTBOOK_SITE_FILES).toBe(3)
    expect(GUESTBOOK_ENTRIES).toBe(6)
    expect(up.output?.[1]).toBe("serv: guestbook: site of 3 files, 6 entries written")
    // Six entries for three files: each file is its blob and its place in the site. The code is not among them.
    const node = source("internal/node/node.go")
    expect(node).toContain("write(state.EncodeBlobPut(chunk))")
    expect(node).toContain("write(state.EncodeSitePut(path, f.ContentType, parts))")
    expect(readdirSync(join(cliDir, "examples/guestbook/site"), { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile())).toHaveLength(GUESTBOOK_SITE_FILES)
    expect(main).toContain('"serv: %s: site of %d files, %d entries written\\n"')
    expect(up.output?.[2]).toBe('serv: http://127.0.0.1:7378, app "guestbook", chain in memory (lost on exit)')
    expect(main).toContain('"serv: http://%s, %s\\n"')
    expect(main).toContain('"app %q, chain in memory (lost on exit)"')
    // The site of the example has three files, and the app is named guestbook.
    expect(existsSync(join(cliDir, "examples/guestbook/site/index.html"))).toBe(true)
    expect(source("examples/guestbook/serv.yaml")).toMatch(/^ {2}guestbook:$/m)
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

  it("shows the S3 command as the README writes it", () => {
    expect(S3_STEPS.map((s) => s.command)).toEqual(["curl -X PUT -d 'meow' http://127.0.0.1:7377/_serv/s3/photos/cat.txt"])
    expect(source("README.md")).toContain(S3_STEPS[0].command)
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
