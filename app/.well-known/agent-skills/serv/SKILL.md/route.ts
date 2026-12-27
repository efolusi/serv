import { skillText } from "@/lib/seo/agent-skills"

// /.well-known/agent-skills/serv/SKILL.md: the Serv skill, the exact file whose digest the index names.
// Built once at deploy time and served as a static file.
export const dynamic = "force-static"

export function GET() {
  return new Response(skillText(), { headers: { "Content-Type": "text/markdown; charset=utf-8" } })
}
