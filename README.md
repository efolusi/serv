# serv site

The website of serv: the landing page of the open-source command line and node (https://github.com/sgnd/serv).
It is a Next.js site built with OpenNext and served by the Cloudflare Worker `serv` (`wrangler.jsonc`) on `serv.efolusi.com`.

The landing page is English at `/en` and Indonesian at `/id`. All its text is in `lib/landing/copy.ts`. There is no
release of Serv yet: the page is checked against one commit (`CHECKED_COMMIT`), names no version (none has a tag)
and says how to build Serv from source, in one sequence. Every command, flag, number and line of sample output on the page is read from the source and the docs of
that commit by `test/cli-source.test.ts`. Every sentence of the page, in both languages, is listed in `test/page-facts.ts`
beside the phrase of the source that carries its fact; `test/page-facts.test.ts` fails when a sentence of the page is not
in the list, when a listed sentence is not on the page, or (with a checkout) when the source does not say the phrase.

Each language has its own root layout, `app/(en)` and `app/(id)`, so `<html lang>` is right on both and every page is
prerendered at build time. The one route that is not is `/healthz` (see below).

`middleware.ts` holds the addresses, the one rule of every Efolusi site (Meridian's `@efolusi/meridian/lang`, address
scheme B):

| Address | Answer |
|---|---|
| `/en`, `/en/*`, `/id`, `/id/*` | the page, the same for every reader (or its Markdown copy, see "For AI agents"): never redirected by visitor, its own canonical address |
| `/` | `307` to `/en` or `/id`, with `Cache-Control: private, no-store`: the `lang` cookie, then the browser language, then the country, then English |
| `/docs`, `/en/docs`, `/id/docs` | `308` to the README, where the header's Docs link goes |
| `/pricing`, `/en/pricing`, `/id/pricing` | `308` to `#pricing` of the page in that language (English when bare) |
| any other address without a prefix | `308` to the same address under `/en` (the English addresses from before the prefix) |

Each page names `/en` and `/id` as its hreflang alternates and `/` as `x-default`, as the sitemap does. No answer of a
page sets a cookie, since the pages are cached publicly: the page stores its language in the browser
(`components/shared/remember-language.tsx`), and the header's language button links the same page in the other
language. `test/middleware.test.ts` covers each kind of address.

The header is Meridian's `SiteHeader` (`components/features/landing/site-header.tsx` gives it the copy): the links,
then its tools as data, the language, the theme, GitHub and the primary action, Build from source. The bar is 76 px
high above the fold and 64 px below (Meridian's header standard); `--sv-nav-h` in `landing.css` follows
it, for the jump target of a section and the height of the hero band. Meridian names the language button with the code it
shows first ("ID, Bahasa Indonesia"), so the name holds its visible text (WCAG 2.5.3).

Three things the site still does itself, because Meridian 2.22.2 has no part for them: the words "Done" and "Result" of the
hero's `ToolCall` in Indonesian and the four columns of the cards' `FeatureGrid` (both in `landing.css`), and the
drawing kit of the isometric pictures (`components/features/landing/art/iso.tsx`).

- `app/`: the pages, the social cards (`app/og/<lang>.png`), `robots.txt`, the sitemap, the files for AI agents (below) and `/healthz`.
- `components/features/landing/`: the landing page, its stylesheet, the 404 and the error body.
- `lib/addresses.ts`: every address the site shows. No other file spells a host out; `test/addresses.test.ts` keeps each link on a host that answers.
- `lib/landing/copy.ts`: the text, the pinned numbers and the real output shown on the page.

Pages that do not exist yet: the docs of serv, and anything with an account, a price or a cloud. serv has none of them.

## Develop

Node 26.13.1 and pnpm 11.24.0 (`npm install -g pnpm@11.24.0`).

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test
pnpm lint
pnpm typecheck
pnpm preview    # builds with OpenNext and serves it with wrangler, the way Cloudflare runs it
```

`pnpm test` skips the tests that read the source and the docs of serv unless `SERV_CLI_DIR` names a checkout of
`sgnd/serv` at the commit that `CHECKED_COMMIT` starts. CI does that. To run them by hand:

```bash
git clone https://github.com/sgnd/serv.git serv-cli && git -C serv-cli checkout <commit of ci.yml>
SERV_CLI_DIR=$PWD/serv-cli pnpm test
```

The folder `serv-cli/` is ignored by git, the tests, the linter and the type check.

`pnpm test:browser` reads the built page in headless Chrome (`test/browser/`), at every width and in both themes: each
link of the two isometric pictures runs from the centre of one part to the centre of the other within 1 px, under
both and past no third part; the heading of the hero shows from the first frame, the motion rests within five
seconds, nothing waits hidden under reduced motion, and the layout never shifts (CLS 0); the page never scrolls
sideways at 320, 390 and 430 px, menu closed or open; a button under running text stands at least
16 px below it and a Coming soon chip 12 px above its title; every item of the limits is as wide as the others; the
header is Meridian's, with Serv's links and tools, 76 px high at 1440 px and 64 px at 390 px. The accessibility check
(`test/browser/accessibility.e2e.ts`) runs axe-core on `/en`, `/id` and the 404, light and dark, at 390 and 1280 px,
under the WCAG 2.0, 2.1 and 2.2 A and AA rules: a serious or critical violation fails, moderate and minor ones are
printed. The browser tests drive Chrome over the DevTools protocol, not Playwright, so the test takes `axe-core`
itself (pinned) and loads its script into the tab. Automated rules find only part of the problems, so the
keyboard and screen reader walks still apply. It needs the site running:

```bash
pnpm run build && pnpm exec next start -p 3000 &
SITE_URL=http://127.0.0.1:3000 pnpm test:browser
```

Set `CHROME_PATH` when Chrome is not at its usual place. CI runs it after the build.

After the browser tests, CI takes pictures of each section of the page and the phone menu
(English and Indonesian, light and dark, 1440 and 390 px) with `test/browser/pictures.e2e.ts` and keeps them with the run as the
artifact `pictures`. By hand, with the site running:

```bash
SITE_URL=http://127.0.0.1:3000 PICTURES_DIR=.scratch/pictures pnpm exec vitest run --config vitest.browser.config.ts test/browser/pictures.e2e.ts
```

When serv moves on, read the page against the new source, change the text that is no longer true and its pair in
`test/page-facts.ts`, then move `CHECKED_COMMIT` in `lib/landing/copy.ts` and `ref:` in `.github/workflows/ci.yml` together, and copy
`skills/serv/SKILL.md` of that commit to `lib/seo/skill/SKILL.md`.

## Security headers

`next.config.mjs` sends one static Content-Security-Policy and six other headers on every response. The policy is the
one of the cuwan site. It allows no inline style and no inline event handler; the only inline scripts are Next's page
data and the theme script. `pnpm test` renders every page against it (`test/csp.test.ts`). `pnpm run check:build` reads
the same policy from a build and checks the built pages (`test/build-output.test.ts`):

```bash
pnpm run build && pnpm run check:build                                        # the Next build, `.next`
pnpm exec opennextjs-cloudflare build && SERV_BUILD_DIR=.open-next pnpm run check:build   # the Worker build
```

## For AI agents

Built at deploy time, like the pages (`lib/seo/`):

| Path | What it is | Built from |
|---|---|---|
| `/robots.txt` | every crawler, then 16 AI crawlers by name, each with `Allow: /`, the paths that are not pages and one `Content-Signal` line (search, AI answers and training: yes); any host but the production one answers `Disallow: /` | Meridian's `robotsTxt` |
| `/llms.txt` | the map of the site in the form of llmstxt.org: the summary, the pages, the project links, the skill, the parts that are Coming soon | `lib/landing/copy.ts` |
| `/en.md`, `/id.md` | each page as Markdown, with its title and description as front matter; the canonical address is the page | `lib/landing/copy.ts` and the boxes of the page |
| `/llms-full.txt` | the whole English page as Markdown, with a pointer to `/id` | `lib/landing/copy.ts` and the boxes of the page |
| `/.well-known/agent-skills/index.json` | the agent skills index (discovery schema 0.2.0), with the sha256 digest of the skill | `lib/seo/skill/SKILL.md`, by Meridian's `agentSkillsIndex` |
| `/.well-known/agent-skills/serv/SKILL.md` | the Serv skill, the file the digest is taken of | `lib/seo/skill/SKILL.md` |

`/en` and `/id` name `/llms.txt`, their Markdown copy and the skills index in a `Link` header, and answer the Markdown
copy itself to a client whose `Accept` ranks `text/markdown` above `text/html` (`middleware.ts`):

```bash
curl -H 'Accept: text/markdown' https://serv.efolusi.com/en
```

The two answers share one address, so the Markdown one says `Cache-Control: private, no-store`: no cache stores it, and
a browser never gets it in the place of the page. The other way is open and harmless: a cache that keeps the public HTML
may give it to an agent, which finds the Markdown in the `Link` header. The middleware also sets `Vary: Accept` on both,
but `next start` writes Next's own `Vary` over it on the HTML, so nothing relies on that. `test/browser/agents.e2e.ts`
asks the running site for the rest.

Both home pages carry JSON-LD (`lib/seo/json-ld.tsx`): the Organization reference, the WebSite, the
SoftwareApplication and the person who holds the command line. It has no `softwareVersion` until Serv has a release tag.
The text files say only what the page says, so `test/page-facts.ts` stays the one list of claims.

`lib/seo/skill/SKILL.md` is `skills/serv/SKILL.md` of sgnd/serv at `CHECKED_COMMIT`; when the commit moves, copy it
again (`test/agent-skills.test.ts` compares the two with `SERV_CLI_DIR`).

## `/healthz`

`GET /healthz` answers `{"ok":true,"release":"<commit>"}` with `Cache-Control: no-store`. The site has no database, so
"healthy" means the Worker answers and says which build it is. The commit is `GITHUB_SHA`, which GitHub Actions sets in
every step; `next.config.mjs` inlines it at build time, so the deploy workflow needs no change. A build outside CI says
`"release":"dev"`. After a deploy, compare it from outside with the commit of the tag.

## Deploy

`.github/workflows/deploy.yml` deploys from a `v*` tag on `main`, with the `CLOUDFLARE_API_TOKEN` secret and the
`CLOUDFLARE_ACCOUNT_ID` variable of the `production` environment. Every change reaches `main` through a pull request.
The Worker takes `serv.efolusi.com` as a custom domain on its first deploy.
