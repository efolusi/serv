/**
 * Every address of serv that a visitor can see or follow. Other files read from
 * here; none spells a host out. test/addresses.test.ts keeps every link of the
 * page on a host that answers.
 */
export const SITE_HOST = "serv.efolusi.com"
export const EFOLUSI_URL = "https://efolusi.com"
export const CONTACT_EMAIL = "hi@efolusi.com"

/** Efolusi documents that apply to every product, serv included. One per language. */
export const PLATFORM_TERMS_URL: Record<"en" | "id", string> = {
  en: `${EFOLUSI_URL}/en/terms`,
  id: `${EFOLUSI_URL}/id/terms`,
}
export const PLATFORM_PRIVACY_URL: Record<"en" | "id", string> = {
  en: `${EFOLUSI_URL}/en/privacy`,
  id: `${EFOLUSI_URL}/id/privacy`,
}

/** Where the command line and the node live. */
export const REPO_URL = "https://github.com/sgnd/serv"
export const ISSUES_URL = `${REPO_URL}/issues`
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`
export const COMMERCIAL_LICENSE_URL = `${REPO_URL}/blob/main/COMMERCIAL_LICENSE.md`
export const SKILL_URL = `${REPO_URL}/blob/main/skills/serv/SKILL.md`
/** The Docs link of the header: the README, the guide to Serv, which links the two documents of docs/. */
export const DOCS_URL = `${REPO_URL}#readme`
export const DESIGN_URL = `${REPO_URL}/blob/main/docs/design.md`
export const COMPATIBILITY_URL = `${REPO_URL}/blob/main/docs/compatibility.md`

/** Foundry, whose `anvil` is the local chain the README starts (the steps of the build section). */
export const FOUNDRY_URL = "https://github.com/foundry-rs/foundry"
