/**
 * The structured data of the two home pages, in the one shape of the Efolusi sites: the short Organization
 * reference, the WebSite, the SoftwareApplication and the Person who holds the command line (the holder rule: the
 * free command line is made and published by the person, the site is the company's). Built from the copy the page
 * renders, so it says nothing the page does not; no rating, review or user number.
 *
 * - operatingSystem: Linux, where the README of sgnd/serv at CHECKED_COMMIT says CI builds and tests it
 *   (test/json-ld.test.ts reads that line with SERV_CLI_DIR).
 * - offers: free, as the Pricing section says; the price is 0 and the currency is the one the other Efolusi sites
 *   give for a free command line.
 * - softwareVersion is left out on purpose. The agent readiness standard asks for the newest release tag, and Serv
 *   has none (a tagged release is Coming soon on the page). It is added with the first tag, from that tag.
 */
import { EFOLUSI_URL, LICENSE_URL, REPO_URL, SITE_HOST } from "../addresses"
import { COPY, PATHS, type Lang } from "../landing/copy"
import { CLI_HOLDER, LEGAL_ENTITY } from "../legal"

const SITE = `https://${SITE_HOST}`
const ORG_ID = `${EFOLUSI_URL}/#organization`
const HOLDER_ID = `${EFOLUSI_URL}/#holder`

export const OPERATING_SYSTEM = "Linux"

export function homeGraph(lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": ORG_ID, name: "Efolusi", legalName: LEGAL_ENTITY, url: EFOLUSI_URL },
      {
        "@type": "WebSite",
        "@id": `${SITE}/#website`,
        url: SITE,
        name: "Serv",
        inLanguage: ["en", "id"],
        publisher: { "@id": ORG_ID },
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE}/#software`,
        name: "Serv",
        description: COPY[lang].meta.description,
        url: `${SITE}${PATHS[lang]}`,
        applicationCategory: "DeveloperApplication",
        operatingSystem: OPERATING_SYSTEM,
        license: LICENSE_URL,
        sameAs: [REPO_URL],
        offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
        author: { "@id": HOLDER_ID },
        copyrightHolder: { "@id": HOLDER_ID },
        publisher: { "@id": HOLDER_ID },
      },
      { "@type": "Person", "@id": HOLDER_ID, name: CLI_HOLDER },
    ],
  }
}

/** JSON for a script element: every `<` escaped, so a `</script>` in a text cannot end the element early. */
export function jsonForScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c")
}

/**
 * The block in the served HTML. JSON-LD is a data block the browser never runs, so `script-src` of the
 * Content-Security-Policy does not apply to it, and it adds no inline script to the page.
 */
export function HomeJsonLd({ lang }: { lang: Lang }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonForScript(homeGraph(lang)) }} />
}
