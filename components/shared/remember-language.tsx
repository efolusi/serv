"use client"

import { useEffect } from "react"
import { languageCookie } from "@efolusi/meridian/lang"
import type { Lang } from "@/lib/landing/copy"

/**
 * Opening a page in a language stores that language, so the next visit to `/` comes back to it (middleware.ts).
 * Written here in the browser, not by the server: the pages are cached publicly, and a shared cache must never keep
 * one reader's cookie in its answer for every reader.
 */
export function RememberLanguage({ lang }: { lang: Lang }) {
  useEffect(() => {
    document.cookie = languageCookie(lang)
  }, [lang])
  return null
}
