import { SiteHeader } from "@/components/features/landing/site-header"
import { COPY, PATHS } from "@/lib/landing/copy"

import "@/components/features/landing/landing.css"

/**
 * Body of the 404 page (app/global-not-found.tsx). A path that matches no route has no
 * language to take from the request, so the page says it in both: English first (the
 * document's own language), Indonesian second, marked with lang="id". Plain anchors,
 * for the same reason as on the landing page.
 */
export function NotFoundPage() {
  return (
    <div className="sv">
      {/* The one header of every page; its section links go to the landing page of the document's language. */}
      <SiteHeader c={COPY.en} home={PATHS.en} base={PATHS.en} />
      <main id="main" tabIndex={-1} className="sv-main">
        <section className="sv-notice">
          <h1>{COPY.en.notFound.title}</h1>
          <p>{COPY.en.notFound.body}</p>
          <div className="sv-hero__ctas">
            <a href={PATHS.en} className="sv-btn sv-btn--primary">
              {COPY.en.notFound.home}
            </a>
          </div>
        </section>
        <section className="sv-notice" lang="id">
          <h2>{COPY.id.notFound.title}</h2>
          <p>{COPY.id.notFound.body}</p>
          <div className="sv-hero__ctas">
            <a href={PATHS.id} hrefLang="id" className="sv-btn sv-btn--outline">
              {COPY.id.notFound.home}
            </a>
          </div>
        </section>
      </main>
    </div>
  )
}
