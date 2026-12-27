import { buildLlmsFull } from "@/lib/seo/llms"

// /llms-full.txt: the whole English page as Markdown, built from the page's own copy (lib/seo/llms.ts).
// Built once at deploy time and served as a static file.
export const dynamic = "force-static"

export function GET() {
  return new Response(buildLlmsFull(), { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
