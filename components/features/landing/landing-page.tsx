import type { ReactNode } from "react"
import { BrandMark } from "@/components/shared/brand-mark"
import { LandingThemeToggle } from "@/components/features/landing/landing-theme-toggle"
import { FileBlock, Inline, Session } from "@/components/features/landing/words"
import { LEGAL_ENTITY } from "@/lib/legal"
import {
  BUILD_COMMANDS,
  COPY,
  ENTRY_BOXES,
  HERO_STEPS,
  PATHS,
  PRIVATE_BOXES,
  RUN_COMMANDS,
  type BoxSpec,
  type Copy,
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
 * Rhythm: every section opens on the left edge of the grid and has the shape of what it holds. A
 * hero with the real run beside it; the log flowing into two nodes and three facts; a split head over
 * a list of what runs, each with its real commands; a head and the two lists of what is sealed beside
 * the way to name a reader; a tinted, numbered list of limits; a head beside the build commands; one
 * centred band. The identity motif is the numbered entry of the log.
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

/** One box of a spec, with what is said under it: it keeps running, it was not run. */
function Box({ spec, label, c }: { spec: BoxSpec; label: string; c: Copy }) {
  if ("file" in spec) return <FileBlock lines={spec.file} label={label} />
  const notes = [spec.keeps ? c.session.keeps : "", spec.unrun ? c.session.unrun : ""].filter(Boolean)
  return <Session steps={spec.steps} label={label} notes={notes} />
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
            <a href="#runs">{c.header.nav.runs}</a>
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
              <Session tone="hero" steps={HERO_STEPS} label={c.hero.sampleLabel} notes={[c.session.keeps]} />
              <p className="sv-note">{c.hero.sampleNote}</p>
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

        <section id="runs" className="sv-sec sv-sec--rule">
          <div className="sv-wrap">
            <div className="sv-head sv-head--split">
              <h2>{c.runs.title}</h2>
              <p className="sv-lede">{c.runs.lede}</p>
            </div>
            <ul className="sv-entries">
              {c.runs.entries.map((entry, index) => {
                const boxes = ENTRY_BOXES[index]
                return (
                  <li key={entry.title} className={boxes.length ? "sv-entry" : "sv-entry sv-entry--plain"}>
                    <div className="sv-entry__text">
                      <h3>{entry.title}</h3>
                      <p>
                        <Inline text={entry.body} />
                      </p>
                      {entry.more ? (
                        <a className="sv-more" href={entry.more.href}>
                          {entry.more.label}
                        </a>
                      ) : null}
                    </div>
                    {boxes.length ? (
                      <div className="sv-entry__boxes">
                        {boxes.map((spec, at) => (
                          <Box key={at} spec={spec} label={entry.labels[at]} c={c} />
                        ))}
                      </div>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          </div>
        </section>

        <section id="private" className="sv-sec sv-sec--rule">
          <div className="sv-wrap sv-private">
            <div className="sv-head sv-private__head">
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
                <p className="sv-note">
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
            <div className="sv-private__key">
              <h3>{c.private.keyTitle}</h3>
              <p>
                <Inline text={c.private.note} />
              </p>
              <div className="sv-stack">
                <Box spec={PRIVATE_BOXES[0]} label={c.private.keyLabel} c={c} />
                <Box spec={PRIVATE_BOXES[1]} label={c.private.readersLabel} c={c} />
              </div>
            </div>
          </div>
        </section>

        <section id="limits" className="sv-sec sv-sec--sunk">
          <div className="sv-wrap">
            <div className="sv-head sv-head--split">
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
          <div className="sv-wrap sv-get">
            <div className="sv-head sv-get__head">
              <h2>{c.get.title}</h2>
              <p className="sv-lede">{c.get.lede}</p>
            </div>
            <div className="sv-get__boxes">
              <Session steps={BUILD_COMMANDS.map((command) => ({ command }))} label={c.get.label} />
              <p className="sv-next">{c.get.next}</p>
              <Session steps={RUN_COMMANDS.map((command) => ({ command }))} label={c.get.nextLabel} />
            </div>
            <div className="sv-get__notes">
              <p className="sv-note">
                <Inline text={c.get.note} />
              </p>
              <p className="sv-note">
                <Inline text={c.get.licence} />
              </p>
              <p className="sv-note">
                {c.get.agentLead} <a href={SKILL_URL}>{c.get.agentLink}</a>.
              </p>
            </div>
          </div>
        </section>

        <section className="sv-sec sv-band">
          <div className="sv-wrap">
            <h2>
              {c.band.before}
              <span className="sv-italic">{c.band.accent}</span>
              {c.band.after}
            </h2>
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
