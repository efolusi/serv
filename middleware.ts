import { NextResponse, type NextRequest } from "next/server"
import { chooseLanguage, guessRedirectHeaders } from "@efolusi/meridian/lang"
import { DOCS_URL } from "@/lib/addresses"

/**
 * The language rule of every Efolusi site (Meridian's guidelines/language.md, URL scheme B).
 *
 * - `/en`, `/en/*`, `/id` and `/id/*` are fixed pages: they never redirect by visitor, and opening one stores its
 *   language in the browser.
 * - `/` is the only page that guesses: the `lang` cookie, then the browser's `Accept-Language`, then the country
 *   (`cf-ipcountry`), then English. It answers 307 to `/en` or `/id`; that answer depends on the reader, so no shared
 *   cache keeps it (`Cache-Control: private, no-store`).
 * - `/docs` and `/pricing`, bare or under a language, are short addresses of the parts the header links: Docs, the
 *   README the header's Docs link opens, and Pricing, the section of the page in that language (308, the same for
 *   every reader).
 * - Any other page is an old English address from before the prefix: it moves for good (308) to the same page
 *   under `/en`.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const short = shortAddress(pathname)
  if (short) return NextResponse.redirect(short.startsWith("/") ? new URL(short, request.nextUrl) : short, 308)

  // A page in a language is the same for every reader and is cached publicly, so its answer sets no cookie: the page
  // stores its language in the browser (components/shared/remember-language.tsx).
  if (/^\/(en|id)(\/|$)/.test(pathname)) return NextResponse.next()

  const url = request.nextUrl.clone()
  if (pathname === "/") {
    url.pathname = `/${chooseLanguage(request).lang}`
    const res = NextResponse.redirect(url, 307)
    for (const [key, value] of Object.entries(guessRedirectHeaders())) res.headers.set(key, value)
    return res
  }

  url.pathname = `/en${pathname}`
  return NextResponse.redirect(url, 308)
}

/** Where a short address goes: `/docs` to the README, `/pricing` to the section of the page; null for any other page. */
function shortAddress(pathname: string): string | null {
  const m = /^(?:\/(en|id))?\/(docs|pricing)\/?$/.exec(pathname)
  if (!m) return null
  return m[2] === "docs" ? DOCS_URL : `/${m[1] ?? "en"}#pricing`
}

// Pages only: not Next's own files and pages (they start with _), not a file with an extension (icons, robots.txt,
// llms.txt, the social cards), and not /healthz, which has no language.
export const config = { matcher: ["/((?!_|healthz|.*\\..*).*)"] }
