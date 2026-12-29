import { Icon } from "@efolusi/meridian/icons/Icon.js"
import { codeGlyph } from "@efolusi/meridian/icons/code.js"
import { githubGlyph } from "@efolusi/meridian/icons/github.js"
import { BrandMark } from "@/components/shared/brand-mark"
import { LandingThemeToggle } from "@/components/features/landing/landing-theme-toggle"
import { SiteMenu } from "@/components/features/landing/site-menu"
import { DOCS_URL, REPO_URL } from "@/lib/addresses"
import { PATHS, type Copy } from "@/lib/landing/copy"

/**
 * The header of every Efolusi product site, as the one header standard draws it (2026-12-26), built by
 * hand until Meridian's SiteHeader carries the tools. In order: the logo with its word; the nav
 * (Product, Pricing, Docs; Compare waits until Serv has a page to compare it); the tools (the language,
 * the theme, GitHub as its icon alone, one filled tool in the Download place, labelled with what it does: Build from
 * source, since there is no release to download). Every tool is 44 px high; theme and
 * GitHub are 44 x 44 boxes. A tool without visible text says its name in a tooltip, shown on hover and
 * on keyboard focus. Below the fold (landing.css) the bar holds the logo and the menu button, and the menu holds the
 * links as rows, the filled tool at full width, then the language, theme and GitHub in one row.
 *
 * Targets: Product is the top of the landing page, Pricing the section of its money facts, Docs the README of
 * the repository (the guide, which links the two docs), the filled tool the section that builds Serv from source.
 */

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  )
}

/** GitHub, as the header standard draws it: Meridian's outline glyph, the one every product site uses. */
function GitHubIcon() {
  return <Icon name={githubGlyph} size={20} />
}

/**
 * The glyph of the filled tool: Meridian's code glyph. The header standard draws a download arrow there; Serv has no
 * download until a release exists, and its tool builds from source, so the arrow would promise what the label denies.
 */
function BuildIcon() {
  return <Icon name={codeGlyph} size={20} />
}

/** The three links. On the landing page itself (no `base`), Product is the page shown: aria-current. */
function NavLinks({ c, base }: { c: Copy; base: string }) {
  return (
    <>
      <a href={`${base}#top`} aria-current={base === "" ? "page" : undefined}>
        {c.header.nav.product}
      </a>
      <a href={`${base}#pricing`}>{c.header.nav.pricing}</a>
      <a href={DOCS_URL} aria-label={c.header.docsName}>
        {c.header.nav.docs}
        <span className="sv-tip" aria-hidden="true">
          {c.header.docsTip}
        </span>
      </a>
    </>
  )
}

/** The language, the theme and GitHub: the three tools that are boxes of the same height. */
function Tools({ c }: { c: Copy }) {
  const other = c.header.otherLanguage
  return (
    <>
      <a href={PATHS[other.lang]} hrefLang={other.lang} lang={other.lang} className="sv-tool sv-tool--lang" aria-label={`${other.name} (${other.code})`}>
        <GlobeIcon />
        <span aria-hidden="true">{other.code}</span>
        <span className="sv-tip" aria-hidden="true">
          {other.name}
        </span>
      </a>
      <LandingThemeToggle labelToLight={c.header.themeToLight} labelToDark={c.header.themeToDark} />
      <a href={REPO_URL} className="sv-tool sv-tool--icon sv-tool--github" aria-label={c.header.github}>
        <GitHubIcon />
        <span className="sv-tip" aria-hidden="true">
          {c.header.github}
        </span>
      </a>
    </>
  )
}

function Download({ c, base }: { c: Copy; base: string }) {
  return (
    <a href={`${base}#get`} className="sv-tool sv-tool--download">
      <BuildIcon />
      {c.header.download}
    </a>
  )
}

/**
 * `home` is the landing page of the header's language. `base` is put before the section links: empty on
 * that landing page itself, and `home` on any other page (the 404), so every link lands on its section.
 */
export function SiteHeader({ c, home, base = "" }: { c: Copy; home: string; base?: string }) {
  return (
    <header className="sv-header">
      <div className="sv-wrap sv-header__row">
        <a href={home} className="sv-brand" aria-label={c.header.homeLabel}>
          <BrandMark size={24} />
          <span className="sv-brand__word">Serv</span>
        </a>
        <nav className="sv-nav" aria-label={c.header.navLabel}>
          <NavLinks c={c} base={base} />
        </nav>
        <div className="sv-tools">
          <Tools c={c} />
          <Download c={c} base={base} />
        </div>
        <SiteMenu openLabel={c.header.openMenu} closeLabel={c.header.closeMenu}>
          <nav className="sv-menu__nav" aria-label={c.header.navLabel}>
            <NavLinks c={c} base={base} />
          </nav>
          <Download c={c} base={base} />
          <div className="sv-menu__tools">
            <Tools c={c} />
          </div>
        </SiteMenu>
      </div>
    </header>
  )
}
