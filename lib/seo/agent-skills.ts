/**
 * The Serv skill the site serves (/.well-known/agent-skills/serv/SKILL.md) and names in its agent skills index
 * (/.well-known/agent-skills/index.json). Meridian's `agentSkillsIndex` writes the index, with the sha256 digest of the
 * exact file, so an agent can check what it loads.
 *
 * lib/seo/skill/SKILL.md is skills/serv/SKILL.md of sgnd/serv at CHECKED_COMMIT, byte for byte: there is no release,
 * so the commit the page is checked against is the one the skill comes from. test/agent-skills.test.ts compares the
 * two (with SERV_CLI_DIR). When CHECKED_COMMIT moves, copy the file again.
 *
 * The file is read when the routes are prerendered at build time (both routes are force-static); the Worker serves
 * the built answer and never reads a file.
 */
import { readFileSync } from "node:fs"
import { join } from "node:path"

export const SKILL_NAME = "serv"

/** The copy of the skill, as UTF-8 text, unchanged. */
export function skillText(root: string = process.cwd()): string {
  return readFileSync(join(root, "lib/seo/skill/SKILL.md"), "utf8")
}
