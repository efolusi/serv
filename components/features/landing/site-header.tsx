import { SiteHeader as MeridianSiteHeader } from "@efolusi/meridian/marketing/SiteHeader.js"
import { codeGlyph } from "@efolusi/meridian/icons/code.js"
import { BrandMark } from "@/components/shared/brand-mark"
import { DOCS_URL, REPO_URL } from "@/lib/addresses"
import { PATHS, type Copy } from "@/lib/landing/copy"

/**
 * The header of every page: Meridian's SiteHeader, the one header of every Efolusi product site. This file only
 * turns the copy into its data. Links: Product, Pricing, Docs (Compare waits until Serv has a page to compare it).
 * Tools (`SiteHeaderTools`): the language it switches to, the theme, GitHub, and the primary action, Build from
 * source, since there is no release to download.
 *
 * Targets: Product is the top of the landing page, Pricing the section of its money facts, Docs the README of
 * the repository (the guide, which links the two docs), the primary action the section that builds Serv from source.
 * The language button links the same page in the other language (PATHS). Its name starts with the code it shows
 * ("ID, Bahasa Indonesia"): Meridian names the button `<name> (<CODE>)`, and a name whose visible text sits only in
 * brackets fails WCAG 2.5.3 Label in Name (axe's label-content-name-mismatch drops text in brackets).
 */
const languageName = ({ name, lang }: Copy["header"]["otherLanguage"]) => `${lang.toUpperCase()}, ${name}`

export function SiteHeader({ c, home, base = "" }: { c: Copy; home: string; base?: string }) {
  const other = c.header.otherLanguage
  return (
    <MeridianSiteHeader
      lang={c.htmlLang === "id" ? "id" : "en"}
      brand={
        <>
          <BrandMark size={24} />
          Serv
        </>
      }
      brandHref={home}
      brandLabel={c.header.homeLabel}
      labels={{ nav: c.header.navLabel, skip: c.header.skipLabel }}
      links={[
        // On the landing page itself (no `base`), Product is the page shown.
        { label: c.header.nav.product, href: `${base}#top`, current: base === "" },
        { label: c.header.nav.pricing, href: `${base}#pricing` },
        { label: c.header.nav.docs, href: DOCS_URL, offsite: c.header.docsPlace },
      ]}
      tools={{
        language: { code: other.lang, href: PATHS[other.lang], name: languageName(other) },
        github: REPO_URL,
        // The code icon, not the download icon: the action builds Serv from source, there is nothing to download.
        primary: { label: c.header.download, href: `${base}#get`, icon: codeGlyph },
      }}
    />
  )
}
