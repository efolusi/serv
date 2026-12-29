import { createHash } from "node:crypto"
import { describe, expect, it } from "vitest"
import { GET as getIndex, dynamic as indexDynamic } from "../app/.well-known/agent-skills/index.json/route"
import { GET as getSkill, dynamic as skillDynamic } from "../app/.well-known/agent-skills/serv/SKILL.md/route"
import { skillDescription } from "../lib/seo/agent-skills"
import { haveCli, source } from "./cli-checkout"

// The agent skills index and the skill it names answer as the routes do on the site. The digest is checked
// against the bytes the skill route serves, and against a literal taken by hand from skills/serv/SKILL.md of
// sgnd/serv at the checked commit (`git show 5b80134:skills/serv/SKILL.md | shasum -a 256`).
const DIGEST_AT_CHECKED_COMMIT = "sha256:5e97a390eb54d6ff85cd7c60b8c8bdc839f4b15f4ebfcc9f1e7e82c59d71d2a3"
const DESCRIPTION =
  "Run apps, databases, caches, queues and files on an EVM blockchain with serv. Use when a project has a docker-compose.yml, a Dockerfile, a Go, Python or Node.js web app or a static site that should run on serv, or when the user names serv, serv.yaml or serv up."

describe("GET /.well-known/agent-skills/index.json", () => {
  it("answers 200 as JSON, prerendered at build time", () => {
    const res = getIndex()
    expect(res.status).toBe(200)
    expect(res.headers.get("content-type")).toMatch(/^application\/json/)
    expect(indexDynamic).toBe("force-static")
  })

  it("names the Serv skill in the form of the discovery schema 0.2.0", async () => {
    expect(await getIndex().json()).toEqual({
      $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
      skills: [
        {
          name: "serv",
          type: "skill-md",
          description: DESCRIPTION,
          url: "/.well-known/agent-skills/serv/SKILL.md",
          digest: DIGEST_AT_CHECKED_COMMIT,
        },
      ],
    })
  })
})

describe("GET /.well-known/agent-skills/serv/SKILL.md", () => {
  it("answers 200 as UTF-8 Markdown, prerendered at build time", () => {
    const res = getSkill()
    expect(res.status).toBe(200)
    expect(res.headers.get("content-type")).toBe("text/markdown; charset=utf-8")
    expect(skillDynamic).toBe("force-static")
  })

  it("serves the exact bytes whose digest the index names", async () => {
    const body = Buffer.from(await getSkill().arrayBuffer())
    const { skills } = (await getIndex().json()) as { skills: { digest: string }[] }
    expect(`sha256:${createHash("sha256").update(body).digest("hex")}`).toBe(skills[0].digest)
    expect(body.toString("utf8").startsWith("---\nname: serv\n")).toBe(true)
  })
})

describe("the description line of a skill", () => {
  it("is read from the front matter, and a file without one is refused", () => {
    expect(skillDescription("---\nname: x\ndescription: Does y.\n---\n\n# x\n")).toBe("Does y.")
    expect(() => skillDescription("---\nname: x\n---\n\ndescription: not front matter\n")).toThrow(/no description/)
    expect(() => skillDescription("# no front matter\n")).toThrow(/no description/)
  })
})

const run = haveCli ? describe : describe.skip

run("the skill against sgnd/serv at the checked commit", () => {
  it("is skills/serv/SKILL.md of that commit, byte for byte", async () => {
    expect(await getSkill().text()).toBe(source("skills/serv/SKILL.md"))
  })
})
