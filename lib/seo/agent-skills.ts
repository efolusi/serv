/**
 * The agent skills index of the site (/.well-known/agent-skills/index.json), in the form of the Agent Skills
 * discovery schema 0.2.0 that the Efolusi agent readiness standard gives: one entry for the Serv skill, served by the
 * site itself with the sha256 digest of the exact file, so an agent can check what it loads.
 *
 * lib/seo/skill/SKILL.md is skills/serv/SKILL.md of sgnd/serv at CHECKED_COMMIT, byte for byte: there is no release,
 * so the commit the page is checked against is the one the skill comes from. test/agent-skills.test.ts compares the
 * two (with SERV_CLI_DIR). When CHECKED_COMMIT moves, copy the file again.
 *
 * The file is read when the routes are prerendered at build time (both routes are force-static); the Worker serves
 * the built answer and never reads a file.
 */
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"

export const AGENT_SKILLS_INDEX_PATH = "/.well-known/agent-skills/index.json"
export const SKILL_NAME = "serv"
export const SKILL_PATH = `/.well-known/agent-skills/${SKILL_NAME}/SKILL.md`
export const AGENT_SKILLS_SCHEMA = "https://schemas.agentskills.io/discovery/0.2.0/schema.json"

/** The copy of the skill, as UTF-8 text, unchanged. */
export function skillText(root: string = process.cwd()): string {
  return readFileSync(join(root, "lib/seo/skill/SKILL.md"), "utf8")
}

/** The `description:` line of the front matter of a SKILL.md. A file without one is refused: the index needs it. */
export function skillDescription(text: string): string {
  const front = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? ""
  const line = /^description:\s*(.+)$/m.exec(front)?.[1]?.trim()
  if (!line) throw new Error("SKILL.md has no description line in its front matter")
  return line
}

export function agentSkillsIndex(text: string) {
  return {
    $schema: AGENT_SKILLS_SCHEMA,
    skills: [
      {
        name: SKILL_NAME,
        type: "skill-md",
        description: skillDescription(text),
        url: SKILL_PATH,
        digest: `sha256:${createHash("sha256").update(text, "utf8").digest("hex")}`,
      },
    ],
  }
}
