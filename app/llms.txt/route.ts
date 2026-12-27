import { buildLlms } from "@/lib/seo/llms"

// /llms.txt: the map of the site for AI agents, built from the page's own copy (lib/seo/llms.ts).
// Built once at deploy time and served as a static file.
export const dynamic = "force-static"

export function GET() {
  return new Response(buildLlms(), { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
