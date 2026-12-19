import { BrandMark } from "@/components/shared/brand-mark"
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
      <header className="sv-header">
        <div className="sv-wrap sv-header__row">
          <a href={PATHS.en} className="sv-brand" aria-label={COPY.en.header.homeLabel}>
            <BrandMark size={24} />
            <span className="sv-brand__word">serv</span>
          </a>
        </div>
      </header>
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
