import { robotsTxt } from "@efolusi/meridian/agent"
import { PRODUCTION_HOST, isProductionHost } from "@/lib/seo/hosts"

// /robots.txt: who may crawl the site and how its pages may be used. Meridian writes the text, the same on every
// Efolusi site: every crawler, then each AI crawler by name, with one Content-Signal line. A route handler, because
// Next's robots metadata has no field for that line. Built once at deploy time and served as a static file.
export const dynamic = "force-static"

/** The answers that are not pages: the health check, and the shell Next builds for a crash of the root layout. */
const NOT_PAGES = ["/healthz", "/_global-error"]

// Only the production host is indexable; every other host (local, previews) answers Disallow, so it never competes
// with production, and names no sitemap.
function text(): string {
  if (!isProductionHost()) return "User-agent: *\nDisallow: /\n"
  return robotsTxt({ sitemap: `https://${PRODUCTION_HOST}/sitemap.xml`, disallow: NOT_PAGES })
}

export function GET() {
  return new Response(text(), { headers: { "Content-Type": "text/plain; charset=utf-8" } })
}
