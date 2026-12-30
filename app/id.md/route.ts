import { pageMarkdownResponse } from "@/lib/seo/llms"

// /id.md: the Indonesian page as Markdown, built from the page's own copy (lib/seo/llms.ts).
// Built once at deploy time and served as a static file.
export const dynamic = "force-static"

export function GET() {
  return pageMarkdownResponse("id")
}
