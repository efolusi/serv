"use client"

import { useEffect } from "react"
import { SkipLink } from "@efolusi/meridian/navigation/SkipLink.js"
import { COPY, type Lang } from "@/lib/landing/copy"

import "@/components/features/landing/landing.css"

/**
 * What a visitor sees when a page of one language throws (app/(en)/error.tsx and
 * app/(id)/error.tsx). It keeps the header-less look of the 404, in the language of
 * the page. The error goes to the console only: the site sends nothing anywhere.
 */
export function ErrorBody({ lang, error, reset }: { lang: Lang; error: Error & { digest?: string }; reset: () => void }) {
  const t = COPY[lang].errors
  useEffect(() => {
    console.error("[serv site] unhandled error:", error)
  }, [error])

  return (
    <div className="sv">
      {/* No header here, so the page brings Meridian's skip link itself, in the page's language. */}
      <SkipLink href="#main">{COPY[lang].header.skipLabel}</SkipLink>
      <main id="main" tabIndex={-1} className="sv-main">
        <section className="sv-notice">
          <h1>{t.title}</h1>
          <p>{t.body}</p>
          <div className="sv-hero__ctas">
            <button type="button" onClick={reset} className="sv-btn sv-btn--primary">
              {t.retry}
            </button>
            <button type="button" onClick={() => window.location.reload()} className="sv-btn sv-btn--outline">
              {t.reload}
            </button>
          </div>
        </section>
      </main>
    </div>
  )
}
