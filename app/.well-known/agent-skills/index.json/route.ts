import { agentSkillsIndex } from "@efolusi/meridian/agent"
import { SKILL_NAME, skillText } from "@/lib/seo/agent-skills"

// /.well-known/agent-skills/index.json: where an agent finds the Serv skill (lib/seo/agent-skills.ts).
// Built once at deploy time and served as a static file.
export const dynamic = "force-static"

export async function GET() {
  return Response.json(await agentSkillsIndex([{ name: SKILL_NAME, content: skillText() }]))
}
