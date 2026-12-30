import { NextResponse, type NextRequest } from "next/server"
import { chooseLanguage, guessRedirectHeaders, languageCookie } from "@efolusi/meridian/lang"

/**
 * The language rule of every Efolusi site (Meridian's guidelines/language.md, pattern A: English at `/`).
 *
 * - `/en` and `/en/*` move for good (308) to the same page without `/en` and store `en`. The header's language
 *   button links there, so a reader whose cookie said `id` is not sent straight back to `/id`.
 * - `/id` and `/id/*` store `id`.
 * - Any other page picks the language: the `lang` cookie, then the browser's `Accept-Language`, then the country
 *   (`cf-ipcountry`), then English. A reader whose choice is `id` goes 307 to the same page under `/id`; that
 *   answer depends on the reader, so no shared cache keeps it (`Cache-Control: private, no-store`). An English
 *   reader stays and the page says it varies by cookie and browser language.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const url = request.nextUrl.clone()
    url.pathname = pathname.slice(3) || "/"
    const res = NextResponse.redirect(url, 308)
    // A 308 without cache headers is kept for good; the browser would then skip this answer and never store en again.
    res.headers.set("Cache-Control", "private, no-store")
    res.headers.append("Set-Cookie", languageCookie("en"))
    return res
  }

  if (pathname === "/id" || pathname.startsWith("/id/")) {
    const res = NextResponse.next()
    res.headers.append("Set-Cookie", languageCookie("id"))
    return res
  }

  const { lang, source } = chooseLanguage(request)
  if (lang === "id") {
    const url = request.nextUrl.clone()
    url.pathname = pathname === "/" ? "/id" : `/id${pathname}`
    const res = NextResponse.redirect(url, 307)
    for (const [key, value] of Object.entries(guessRedirectHeaders())) res.headers.set(key, value)
    return res
  }

  const res = NextResponse.next()
  res.headers.set("Vary", "Cookie, Accept-Language")
  res.headers.set("Cache-Control", "private, no-cache")
  if (source !== "cookie") res.headers.append("Set-Cookie", languageCookie("en"))
  return res
}

// Pages only: not Next's own files, not a file with an extension (icons, robots.txt, llms.txt, the social cards),
// and not /healthz, which has no language.
export const config = { matcher: ["/((?!_next|healthz|.*\\..*).*)"] }
