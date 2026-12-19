import type { ReactNode } from "react"
import { BrandMark } from "@/components/shared/brand-mark"
import { LandingThemeToggle } from "@/components/features/landing/landing-theme-toggle"
import { FileBlock, Inline, Session } from "@/components/features/landing/words"
import { LEGAL_ENTITY } from "@/lib/legal"
import {
  BUILD_COMMANDS,
  COMPOSE_STEPS,
  COPY,
  FILE_LINES,
  FILE_STEPS,
  HERO_STEPS,
  KEY_STEPS,
  LINUX_STEPS,
  PATHS,
  READERS_LINES,
  RUN_COMMANDS,
  type Lang,
} from "@/lib/landing/copy"
import { REPO_URL, SKILL_URL } from "@/lib/addresses"

import "./landing.css"

/**
 * Public landing page, shown at "/" (English) and "/id" (Indonesian).
 *
 * Reading this as: product landing for a command line and a node, for web developers and the AI
 * agents they run, in the family language of the Efolusi flagship page (Meridian), dial ENERGY 1 /
 * RHYTHM 3 / MOTION 1. Calm because the software is early and an overstated claim is the worst thing
 * the page could make: it shows the real output of a real run and says plainly what does not exist.
 *
 * POSITIONING: serv runs an app, its database and its files from an ordered log on an EVM chain,
 * replayed by any node, instead of from a server that someone keeps alive. There is no release, so
 * the page says how to build it and that it is early. All text is in lib/landing/copy.ts; the copy
 * rule is stated there. The page has no sign-in, no price, no token and no app link, because none
 * exists.
 *
 * Rhythm: a hero with the real run beside it; a flow of the log into two nodes; a file beside a list
 * and a two-up; rows of commands; two columns of what is sealed and what is not; a tinted list of
 * limits; a narrow install; questions; a band. The identity motif is the numbered entry of the log.
 *
 * Links on this page are plain anchors, not next/link, on purpose: "/" and "/id" have different root
 * layouts (app/(en), app/(id)), each with its own `<html lang>`, so a click between them has to be a
 * full page load.
 */

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="sv-flink" href={href}>
      {children}
    </a>
  )
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

export function LandingPage({ lang }: { lang: Lang }) {
  const c = COPY[lang]
  const other = c.header.otherLanguage

  return (
    <div className="sv">
      <header className="sv-header">
        <div className="sv-wrap sv-header__row">
          <a href={PATHS[lang]} className="sv-brand" aria-label={c.header.homeLabel}>
            <BrandMark size={24} />
            <span className="sv-brand__word">serv</span>
          </a>
          <nav className="sv-nav" aria-label={c.header.navLabel}>
            <a href="#how">{c.header.nav.how}</a>
            <a href="#deploy">{c.header.nav.runs}</a>
            <a href="#private">{c.header.nav.private}</a>
            <a href="#limits">{c.header.nav.limits}</a>
            <a href="#get">{c.header.nav.get}</a>
          </nav>
          <div className="sv-actions">
            <a href={PATHS[other.lang]} hrefLang={other.lang} lang={other.lang} className="sv-lang">
              {other.label}
            </a>
            <LandingThemeToggle labelToLight={c.header.themeToLight} labelToDark={c.header.themeToDark} />
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="sv-main">
        <section className="sv-hero">
          <div className="sv-wrap sv-hero__grid">
            <div className="sv-hero__text">
              <h1>
                {c.hero.before}
                <span className="sv-italic">{c.hero.accent}</span>
                {c.hero.after}
              </h1>
              <p className="sv-hero__sub">{c.hero.sub}</p>
              <div className="sv-hero__ctas">
                <a href="#get" className="sv-btn sv-btn--primary sv-btn--arrow">
                  {c.hero.build}
                  <span className="sv-btn__arrow" aria-hidden="true">
                    <ArrowIcon />
                  </span>
                </a>
                <a href={REPO_URL} className="sv-btn sv-btn--outline">
                  {c.hero.github}
                </a>
              </div>
              <p className="sv-proof">{c.hero.proof}</p>
            </div>
            <div className="sv-hero__sample">
              <Session tone="hero" steps={HERO_STEPS} label={c.hero.sampleLabel} />
              <p className="sv-note sv-note--left">
                <Inline text={c.hero.sampleNote} />
              </p>
            </div>
          </div>
        </section>

        <section id="how" className="sv-sec sv-sec--rule">
          <div className="sv-wrap">
            <div className="sv-head">
              <h2>{c.how.title}</h2>
              <p className="sv-lede">{c.how.lede}</p>
            </div>
            <div className="sv-flow">
              <div className="sv-log">
                <h3>{c.how.logTitle}</h3>
                <ol className="sv-log__list">
                  {c.how.log.map((entry) => (
                    <li key={entry}>{entry}</li>
                  ))}
                </ol>
              </div>
              <div className="sv-flow__link">
                <span>{c.how.replay}</span>
                <svg viewBox="0 0 48 24" width="48" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                  <path d="M2 12h42M34 4l10 8-10 8" />
                </svg>
              </div>
              <div className="sv-nodes">
                {c.how.nodes.map((node) => (
                  <div key={node.title} className="sv-node">
                    <h3>{node.title}</h3>
                    <p>{node.body}</p>
                  </div>
                ))}
              </div>
            </div>
            <dl className="sv-facts">
              {c.how.facts.map((fact) => (
                <div key={fact.title}>
                  <dt>{fact.title}</dt>
                  <dd>{fact.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="deploy" className="sv-sec sv-sec--rule">
          <div className="sv-wrap">
            <div className="sv-head">
              <h2>{c.deploy.title}</h2>
              <p className="sv-lede">
                <Inline text={c.deploy.lede} />
              </p>
            </div>
            <div className="sv-deploy">
              <div className="sv-deploy__file">
                <FileBlock lines={FILE_LINES} label={c.deploy.fileLabel} />
                <Session steps={FILE_STEPS} label={c.deploy.runLabel} />
                <p className="sv-note sv-note--left">{c.deploy.fileNote}</p>
              </div>
              <div className="sv-deploy__kinds">
                <h3>{c.deploy.kindsTitle}</h3>
                <dl className="sv-kinds">
                  {c.deploy.kinds.map((kind) => (
                    <div key={kind.title}>
                      <dt>{kind.title}</dt>
                      <dd>
                        <Inline text={kind.body} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
            <div className="sv-two">
              <div>
                <h3>{c.deploy.linuxTitle}</h3>
                <Session steps={LINUX_STEPS} label={c.deploy.linuxLabel} />
                <p className="sv-note sv-note--left">{c.deploy.linuxNote}</p>
              </div>
              <div>
                <h3>{c.deploy.composeTitle}</h3>
                <Session steps={COMPOSE_STEPS} label={c.deploy.composeLabel} />
                <p className="sv-note sv-note--left">{c.deploy.composeNote}</p>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="sv-sec sv-sec--rule">
          <div className="sv-wrap">
            <div className="sv-head">
              <h2>{c.services.title}</h2>
              <p className="sv-lede">{c.services.lede}</p>
            </div>
            <div className="sv-rows">
              {c.services.rows.map((row) => (
                <div key={row.title} className="sv-row">
                  <div>
                    <h3>{row.title}</h3>
                    <p>
                      <Inline text={row.body} />
                    </p>
                  </div>
                  <Session steps={row.steps} label={row.label} />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="private" className="sv-sec sv-sec--rule">
          <div className="sv-wrap">
            <div className="sv-head">
              <h2>{c.private.title}</h2>
              <p className="sv-lede">{c.private.lede}</p>
            </div>
            <div className="sv-seal">
              <div className="sv-seal__col">
                <h3>{c.private.sealedTitle}</h3>
                <ul className="sv-list">
                  {c.private.sealed.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <p className="sv-note sv-note--left">
                  <Inline text={c.private.sealedNote} />
                </p>
              </div>
              <div className="sv-seal__col sv-seal__col--open">
                <h3>{c.private.visibleTitle}</h3>
                <ul className="sv-list">
                  {c.private.visible.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="sv-program">
              <div>
                <h3>{c.private.keyTitle}</h3>
                <p>
                  <Inline text={c.private.note} />
                </p>
              </div>
              <div className="sv-stack">
                <Session steps={KEY_STEPS} label={c.private.keyLabel} />
                <FileBlock lines={READERS_LINES} label={c.private.readersLabel} />
              </div>
            </div>
          </div>
        </section>

        <section id="limits" className="sv-sec sv-sec--sunk">
          <div className="sv-wrap">
            <div className="sv-head">
              <h2>{c.limits.title}</h2>
              <p className="sv-lede">{c.limits.lede}</p>
            </div>
            <dl className="sv-limits">
              {c.limits.items.map((item) => (
                <div key={item.title}>
                  <dt>{item.title}</dt>
                  <dd>
                    <Inline text={item.body} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="get" className="sv-sec sv-sec--rule">
          <div className="sv-wrap">
            <div className="sv-head">
              <h2>{c.get.title}</h2>
              <p className="sv-lede">{c.get.lede}</p>
            </div>
            <div className="sv-install">
              <Session steps={BUILD_COMMANDS.map((command) => ({ command }))} label={c.get.label} />
              <p className="sv-note sv-note--left sv-install__next">{c.get.next}</p>
              <Session steps={RUN_COMMANDS.map((command) => ({ command }))} label={c.get.nextLabel} />
              <p className="sv-note sv-note--left">
                <Inline text={c.get.note} />
              </p>
              <p className="sv-note sv-note--left">
                {c.get.agentLead} <a href={SKILL_URL}>{c.get.agentLink}</a>.
              </p>
            </div>
          </div>
        </section>

        <section id="faq" className="sv-sec sv-sec--rule">
          <div className="sv-wrap">
            <div className="sv-head">
              <h2>{c.faq.title}</h2>
            </div>
            <dl className="sv-faq">
              {c.faq.items.map((item) => (
                <div key={item.q}>
                  <dt>{item.q}</dt>
                  <dd>
                    <Inline text={item.a} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="sv-sec sv-band">
          <div className="sv-wrap">
            <h2>
              {c.band.before}
              <span className="sv-italic">{c.band.accent}</span>
              {c.band.after}
            </h2>
            <p>{c.band.body}</p>
            <div className="sv-hero__ctas">
              <a href={REPO_URL} className="sv-btn sv-btn--cream sv-btn--arrow">
                {c.hero.github}
                <span className="sv-btn__arrow" aria-hidden="true">
                  <ArrowIcon />
                </span>
              </a>
              <a href="#get" className="sv-textlink">
                {c.band.build}
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="sv-footer">
        <div className="sv-wrap">
          <div className="sv-footer__top">
            <div className="sv-footer__brand">
              <span className="sv-brand">
                <BrandMark size={20} />
                <span className="sv-brand__word">serv</span>
              </span>
              <p className="sv-footer__tag">{c.footer.tag}</p>
            </div>
            {[c.footer.product, c.footer.project, c.footer.legal].map((column) => (
              <div key={column.title}>
                <h3>{column.title}</h3>
                <ul>
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <FooterLink href={link.href}>{link.label}</FooterLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="sv-footer__bottom">
            <p>
              &copy; {new Date().getFullYear()} {LEGAL_ENTITY}. {c.footer.rights}
            </p>
            <p>{c.footer.madeIn}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
