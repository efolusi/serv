import type { ReactNode } from "react"
import { Badge } from "@efolusi/meridian/display/Badge.js"
import { Button } from "@efolusi/meridian/forms/Button.js"
import { Icon } from "@efolusi/meridian/icons/Icon.js"
import { arrowRightGlyph } from "@efolusi/meridian/icons/arrow-right.js"
import { circleAlertGlyph } from "@efolusi/meridian/icons/circle-alert.js"
import { databaseGlyph } from "@efolusi/meridian/icons/database.js"
import { githubGlyph } from "@efolusi/meridian/icons/github.js"
import { layersGlyph } from "@efolusi/meridian/icons/layers.js"
import { lockGlyph } from "@efolusi/meridian/icons/lock.js"
import { networkGlyph } from "@efolusi/meridian/icons/network.js"
import { FeatureCard, FeatureGrid } from "@efolusi/meridian/marketing/FeatureCard.js"
import { Hero, HeroAccent } from "@efolusi/meridian/marketing/Hero.js"
import { Section } from "@efolusi/meridian/marketing/Section.js"
import { Stage } from "@efolusi/meridian/marketing/Stage.js"
import { BrandMark } from "@/components/shared/brand-mark"
import { HowArt } from "@/components/features/landing/art/how-art"
import { PrivateArt } from "@/components/features/landing/art/private-art"
import { BandArt, BuildArt, FooterArt, LimitsArt, PricingArt, RunsArt } from "@/components/features/landing/art/section-art"
import { HeroThread } from "@/components/features/landing/hero-thread"
import { SiteHeader } from "@/components/features/landing/site-header"
import { FileBlock, Inline, Session } from "@/components/features/landing/words"
import {
  BUILD_COMMANDS,
  CHAIN_LINES,
  COPY,
  DEPLOY_STEPS,
  ENTRY_BOXES,
  HERO_UP,
  PATHS,
  PRIVATE_BOXES,
  RUN_COMMANDS,
  rightsLine,
  type BoxSpec,
  type Copy,
  type Lang,
} from "@/lib/landing/copy"
import { COMMERCIAL_LICENSE_URL, FOUNDRY_URL, REPO_URL, SKILL_URL } from "@/lib/addresses"

import "./landing.css"

/**
 * Public landing page, shown at "/" (English) and "/id" (Indonesian).
 *
 * Reading this as: product landing for a command line and a node, for web developers and the AI
 * agents they run, in art direction C of the family (the agent asks first, A's coloured cards), dial
 * ENERGY 2 / RHYTHM 3 / MOTION 2. The hero is a thread on the warm band in which your agent tries the
 * guestbook on a chain held in memory and asks before it writes to a chain; a sample from a real run, and
 * every sentence is tied to the source (test/page-facts.ts).
 *
 * POSITIONING: Serv runs an app, its database and its files from an ordered log on an EVM chain,
 * replayed by any node, instead of from a server that someone keeps alive. There is no release, so
 * the page says how to build it, in one sequence: build and install, run the guestbook, use a local chain
 * step by step, give a running node new code. All text is in lib/landing/copy.ts; the copy
 * rule is stated there. The page has no sign-in, no price, no token and no app link, because none
 * exists.
 *
 * Rhythm: the band with the thread; one row of four toned cards, each leading to its section; the log and
 * its two nodes beside an isometric picture that deals the entries in, and three facts; the head of What
 * runs today beside the four kinds of app dealt around the log, with the S3 bucket and the node of many apps hung
 * off them, then each with its real commands or its plain facts; the head
 * of Private beside its picture of sealed against visible (the lock drops shut), then the two lists and the
 * way to name a reader; the head of the limits beside what is checked (solid) and what is coming soon
 * (dashed), then the tinted list; the money facts beside the licence linked to home and work; the build
 * commands under the source linked to a computer (the program drops onto it) and a dashed release; one
 * centred band under the log and its two nodes; the footer with the log's small mark. Every section has
 * its picture from the one kit (art/). The identity motif is the numbered entry of the log.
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

/** The glyph of the Coming soon chip: a clock, in the stroke of the arrow icon. */
function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  )
}

/** The tones of the four cards under the hero, in order (direction C with A's cards), and the glyph of each. */
const CARD_TONES = ["cocoa", "copper", "sand", "olive"] as const
const CARD_ICONS = [networkGlyph, databaseGlyph, layersGlyph, lockGlyph] as const

/** One box of a spec, with what is said under it: that it keeps running. */
function Box({ spec, label, c }: { spec: BoxSpec; label: string; c: Copy }) {
  if ("file" in spec) return <FileBlock lines={spec.file} label={label} />
  return <Session steps={spec.steps} label={label} notes={spec.keeps ? [c.session.keeps] : []} />
}

export function LandingPage({ lang }: { lang: Lang }) {
  const c = COPY[lang]

  return (
    // "top" is where the header's Product link goes: the top of this page, which is the product.
    <div className="sv" id="top">
      <SiteHeader c={c} home={PATHS[lang]} />

      <main id="main" tabIndex={-1} className="sv-main">
        {/* Direction C: the thread on the warm band, then one row of four cards. Built from Meridian parts only;
            the page adds the hero's height and the cards' columns (landing.css, "Hero and cards"). */}
        <Section tone="band-strong" className="sv-hero-band">
          <Hero
            align="start"
            actionsWidth="full"
            title={
              <>
                {c.hero.before}
                <HeroAccent>{c.hero.accent}</HeroAccent>
                {c.hero.after}
              </>
            }
            sub={c.hero.sub}
            actions={
              <>
                <Button href="#get" variant="primary" shape="pill" size="xl" iconBubble={arrowRightGlyph}>
                  {c.hero.build}
                </Button>
                <Button href={REPO_URL} variant="secondary" shape="pill" size="xl" iconLeft={githubGlyph}>
                  {c.hero.github}
                </Button>
              </>
            }
            proof={
              <>
                <Icon name={circleAlertGlyph} size={16} />
                {c.hero.proof}
              </>
            }
            visual={<HeroThread words={c.hero.thread} up={HERO_UP} />}
          />
        </Section>

        <Section className="sv-cards">
          <FeatureGrid>
            {c.cards.map((card, at) => (
              <FeatureCard key={card.title} as="h2" href={card.href} tone={CARD_TONES[at]} icon={CARD_ICONS[at]} title={card.title} body={<Inline text={card.body} />} />
            ))}
          </FeatureGrid>
        </Section>

        <section id="how" className="sv-sec sv-sec--rule">
          <div className="sv-wrap">
            <div className="sv-head">
              <h2>{c.how.title}</h2>
              <p className="sv-lede">{c.how.lede}</p>
            </div>
            {/* The picture beside what it shows: the log, then the nodes that replay it in order. The picture
                is decoration (Stage hides it from assistive tech); the text says the same. */}
            <div className="sv-split">
              <Stage className="sv-stage" art={<HowArt />} />
              <div className="sv-split__text">
                <div className="sv-log">
                  <h3>{c.how.logTitle}</h3>
                  <ol className="sv-log__list">
                    {c.how.log.map((entry) => (
                      <li key={entry}>{entry}</li>
                    ))}
                  </ol>
                </div>
                <p className="sv-replay">{c.how.replay}</p>
                <ul className="sv-nodes">
                  {c.how.nodes.map((node) => (
                    <li key={node.title} className="sv-node">
                      <h3>{node.title}</h3>
                      <p>{node.body}</p>
                    </li>
                  ))}
                </ul>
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
            <div className="sv-split sv-split--head">
              <div className="sv-head">
                <h2>{c.runs.title}</h2>
                <p className="sv-lede">{c.runs.lede}</p>
              </div>
              <Stage className="sv-stage" art={<RunsArt />} />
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
          <div className="sv-wrap">
            {/* The head beside its picture: the sealed entry, the two readers linked to the chain, and the
                computer that is not named, an outline only. */}
            <div className="sv-split sv-split--head">
              <div className="sv-head">
                <h2>{c.private.title}</h2>
                <p className="sv-lede">{c.private.lede}</p>
              </div>
              <Stage className="sv-stage" art={<PrivateArt />} />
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
              <div>
                <h3>{c.private.keyTitle}</h3>
                <p>
                  <Inline text={c.private.note} />
                </p>
              </div>
              <div className="sv-stack">
                <Box spec={PRIVATE_BOXES[0]} label={c.private.keyLabel} c={c} />
                <Box spec={PRIVATE_BOXES[1]} label={c.private.readersLabel} c={c} />
              </div>
            </div>
          </div>
        </section>

        <section id="limits" className="sv-sec sv-sec--sunk">
          <div className="sv-wrap">
            <div className="sv-split sv-split--head">
              <div className="sv-head">
                <h2>{c.limits.title}</h2>
                <p className="sv-lede">{c.limits.lede}</p>
              </div>
              <Stage className="sv-stage" art={<LimitsArt />} />
            </div>
            {/* The limits of what is built, then each part that is not built yet, under its Coming soon chip. */}
            <ul className="sv-limits">
              {c.limits.items.map((item) => (
                <li key={item.title} className="sv-limit">
                  {item.soon ? (
                    <Badge variant="soon-quiet" size="page" className="sv-soon">
                      <ClockIcon />
                      {c.limits.soon}
                    </Badge>
                  ) : null}
                  <h3>{item.title}</h3>
                  {item.body ? (
                    <p>
                      <Inline text={item.body} />
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Where the header's Pricing goes: what Serv costs, said plainly. */}
        <section id="pricing" className="sv-sec sv-sec--rule">
          <div className="sv-wrap">
            <div className="sv-split sv-split--head">
              <div className="sv-head">
                <h2>{c.pricing.title}</h2>
                <p className="sv-lede">{c.pricing.lede}</p>
              </div>
              <Stage className="sv-stage" art={<PricingArt />} />
            </div>
            <ul className="sv-list sv-pricing">
              <li>
                {c.pricing.licence} <a href={COMMERCIAL_LICENSE_URL}>{c.pricing.licenceLink}</a>
              </li>
              {c.pricing.items.map((item) => (
                <li key={item}>
                  <Inline text={item} />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="get" className="sv-sec sv-sec--rule">
          <div className="sv-wrap">
            <div className="sv-split sv-split--head">
              <div className="sv-head">
                <h2>{c.get.title}</h2>
                <p className="sv-lede">{c.get.lede}</p>
                {/* Where the header's filled tool lands: building from source is how Serv is had now; a release is Coming soon. */}
                <p className="sv-release">
                  {c.get.releases}
                  <Badge variant="soon-quiet" size="page">
                    <ClockIcon />
                    {c.limits.soon}
                  </Badge>
                </p>
              </div>
              <Stage className="sv-stage" art={<BuildArt />} />
            </div>
            <div className="sv-get">
              <div className="sv-get__boxes">
                <Session steps={BUILD_COMMANDS.map((command) => ({ command }))} label={c.get.label} />
                <p className="sv-next">{c.get.next}</p>
                <Session steps={RUN_COMMANDS.map((command) => ({ command }))} label={c.get.nextLabel} />
                {/* Where the guestbook answers, right under the command that starts it. */}
                <p className="sv-note sv-note--after">
                  <Inline text={c.get.note} />
                </p>
                {/* The setup of a local chain, as steps in their order, then the block of serv.yaml that step 2 adds. */}
                <h3 className="sv-get__title">{c.get.chain.title}</h3>
                <ol className="sv-steps">
                  {c.get.chain.steps.map((text, at) => (
                    <li key={text}>
                      <Inline text={text} />
                      {at === 0 ? (
                        <>
                          {" "}
                          <a href={FOUNDRY_URL}>{c.get.chain.foundry}</a>
                        </>
                      ) : null}
                    </li>
                  ))}
                </ol>
                <FileBlock lines={CHAIN_LINES} label={c.get.chain.fileLabel} />
                <h3 className="sv-get__title">{c.get.deploy.title}</h3>
                <p className="sv-next">
                  <Inline text={c.get.deploy.body} />
                </p>
                <Session steps={DEPLOY_STEPS} label={c.get.deploy.label} />
              </div>
              <div className="sv-get__notes">
                <p className="sv-note">
                  <Inline text={c.get.systems} />
                </p>
                <p className="sv-note">
                  <Inline text={c.get.licence} />
                </p>
                <p className="sv-note">
                  {c.get.agentLead} <a href={SKILL_URL}>{c.get.agentLink}</a>.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="sv-sec sv-band">
          <div className="sv-wrap">
            {/* The band's picture: the log on the chain, replayed by two nodes, the page's story in one drawing. */}
            <Stage className="sv-stage sv-stage--band" art={<BandArt />} />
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
                <span className="sv-brand__word">Serv</span>
              </span>
              <p className="sv-footer__tag">{c.footer.tag}</p>
              <div className="sv-footer__art" aria-hidden="true">
                <FooterArt />
              </div>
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
            <p>{rightsLine(lang, new Date().getFullYear())}</p>
            <p>{c.footer.madeIn}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
