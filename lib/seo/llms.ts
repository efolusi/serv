/**
 * The text of the site for AI agents and answer engines. /llms.txt and /llms-full.txt (the llms.txt convention): a
 * title, the summary line, then sections of links; the full file carries the whole English page as Markdown. And the
 * Markdown copy of each page, /en.md and /id.md, which is also what the page answers to `Accept: text/markdown`
 * (middleware.ts).
 *
 * All are built from lib/landing/copy.ts and the boxes the page shows, and from nothing else, so they say only
 * what the page says and every sentence keeps its source in test/page-facts.ts. The words added here are names of
 * links and sections, never a claim. A part that is not built yet keeps its Coming soon mark.
 *
 * The page links of /llms.txt go to the Markdown copies, as llmstxt.org asks.
 */
import { SKILLS_INDEX_PATH, markdownPage, markdownPath } from "@efolusi/meridian/agent"
import { COMMERCIAL_LICENSE_URL, FOUNDRY_URL, REPO_URL, SITE_HOST, SKILL_URL } from "../addresses"
import { CLI_HOLDER } from "../legal"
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
  type Step,
} from "../landing/copy"

const SITE = `https://${SITE_HOST}`
const page = (path: string) => `${SITE}${path}`
export const LLMS_PATH = "/llms.txt"
export const LLMS_FULL_PATH = "/llms-full.txt"

/** The holder rule of the Efolusi sites: the free command line is made and published by the person who holds it. */
const MADE_BY = `Made and published by ${CLI_HOLDER}.`

const en = COPY.en

/** The parts that are not built yet, as the limits section names them. */
const soonTitles = en.limits.items.filter((item) => item.soon).map((item) => item.title)

function head(): string[] {
  return ["# Serv", "", `> ${en.meta.description}`, "", en.hero.sub, "", en.hero.proof]
}

/** The short map of the site. */
export function buildLlms(): string {
  const project = en.footer.project.links.filter((link) => !link.href.startsWith("mailto:"))
  return [
    ...head(),
    "",
    en.pricing.lede,
    "",
    "## Pages",
    `- [Serv](${page(markdownPath(PATHS.en))}): the whole page, in English`,
    `- [Serv, ${en.header.otherLanguage.name}](${page(markdownPath(PATHS.id))}): the whole page, in Indonesian`,
    `- [Full text](${page(LLMS_FULL_PATH)}): the English page as Markdown, in one file`,
    "",
    "## Project",
    ...project.map((link) => `- [${link.label}](${link.href})`),
    `- [${en.pricing.licenceLink}](${COMMERCIAL_LICENSE_URL})`,
    "",
    "## For AI agents",
    `- [${en.get.agentLink}](${SKILL_URL})`,
    `- [Agent skills index](${page(SKILLS_INDEX_PATH)})`,
    "",
    `## ${en.limits.soon}`,
    ...soonTitles.map((title) => `- ${title}`),
    "",
    MADE_BY,
    "",
  ].join("\n")
}

/** A box of the page as a Markdown block: a typed session (`$` before each command) or the lines of a file. */
function box(spec: BoxSpec, label: string, c: Copy): string[] {
  const lines = "file" in spec ? [...spec.file] : spec.steps.flatMap((step) => session(step))
  return [label, "", "```", ...lines, "```", ...("steps" in spec && spec.keeps ? ["", c.session.keeps] : [])]
}

const session = (step: Step) => [`$ ${step.command}`, ...(step.output ?? [])]

const commands = (list: readonly string[], label: string, c: Copy) => box({ steps: list.map((command) => ({ command })) }, label, c)

const section = (title: string, ...body: (string | string[])[]) => ["", `## ${title}`, ...body.flatMap((part) => ["", ...[part].flat()])]

/** The whole page in one language, in the order it is shown, without the pictures and the controls. */
function pageSections(lang: Lang): string[] {
  const c = COPY[lang]
  const t = c.hero.thread
  return [
    ...section(
      `${c.hero.before}${c.hero.accent}${c.hero.after}`,
      c.hero.sub,
      c.hero.proof,
      `### ${t.label}`,
      [
        `- ${t.person}: ${t.ask}`,
        `- ${t.agent}: ${t.tried}`,
      ],
      ["```", ...session(HERO_UP), "```"],
      [
        `- ${t.agent}: ${t.checked}`,
        `- ${t.agent}: ${t.confirm} ${t.confirmBody}`,
        `- ${t.approved}`,
        `- ${t.agent}: ${t.written}`,
      ],
      t.caption,
      c.cards.flatMap((card) => [`### ${card.title}`, "", card.body, ""]).slice(0, -1),
    ),
    ...section(
      c.how.title,
      c.how.lede,
      `### ${c.how.logTitle}`,
      c.how.log.map((entry, at) => `${at + 1}. ${entry}`),
      c.how.replay,
      c.how.nodes.map((node) => `- ${node.title}: ${node.body}`),
      c.how.facts.flatMap((fact) => [`### ${fact.title}`, "", fact.body, ""]).slice(0, -1),
    ),
    ...section(
      c.runs.title,
      c.runs.lede,
      c.runs.entries.flatMap((entry, index) => [
        `### ${entry.title}`,
        "",
        entry.body,
        ...(entry.more ? ["", `[${entry.more.label}](${entry.more.href})`] : []),
        ...ENTRY_BOXES[index].flatMap((spec, at) => ["", ...box(spec, entry.labels[at], c)]),
        "",
      ]).slice(0, -1),
    ),
    ...section(
      c.private.title,
      c.private.lede,
      `### ${c.private.sealedTitle}`,
      c.private.sealed.map((item) => `- ${item}`),
      c.private.sealedNote,
      `### ${c.private.visibleTitle}`,
      c.private.visible.map((item) => `- ${item}`),
      `### ${c.private.keyTitle}`,
      c.private.note,
      box(PRIVATE_BOXES[0], c.private.keyLabel, c),
      box(PRIVATE_BOXES[1], c.private.readersLabel, c),
    ),
    ...section(
      c.limits.title,
      c.limits.lede,
      c.limits.items.flatMap((item) => [
        item.soon ? `### ${item.title} (${c.limits.soon})` : `### ${item.title}`,
        ...(item.body ? ["", item.body] : []),
        "",
      ]).slice(0, -1),
    ),
    ...section(
      c.pricing.title,
      c.pricing.lede,
      [`- ${c.pricing.licence} [${c.pricing.licenceLink}](${COMMERCIAL_LICENSE_URL})`, ...c.pricing.items.map((item) => `- ${item}`)],
    ),
    ...section(
      c.get.title,
      c.get.lede,
      `${c.get.releases}: ${c.limits.soon}`,
      commands(BUILD_COMMANDS, c.get.label, c),
      c.get.next,
      commands(RUN_COMMANDS, c.get.nextLabel, c),
      c.get.note,
      c.get.systems,
      `### ${c.get.chain.title}`,
      c.get.chain.steps.map((text, at) => `${at + 1}. ${text}${at === 0 ? ` [${c.get.chain.foundry}](${FOUNDRY_URL})` : ""}`),
      box({ file: CHAIN_LINES }, c.get.chain.fileLabel, c),
      `### ${c.get.deploy.title}`,
      c.get.deploy.body,
      box({ steps: DEPLOY_STEPS }, c.get.deploy.label, c),
      c.get.licence,
      `${c.get.agentLead} [${c.get.agentLink}](${SKILL_URL}).`,
    ),
    ...section(`${c.band.before}${c.band.accent}${c.band.after}`, `[${c.hero.github}](${REPO_URL})`),
    ...section(
      "Serv",
      c.footer.tag,
      [c.footer.product, c.footer.project, c.footer.legal].flatMap((column) => [
        `### ${column.title}`,
        "",
        ...column.links.map((link) => `- [${link.label}](${link.href.startsWith("#") ? page(PATHS[lang]) + link.href : link.href})`),
        "",
      ]).slice(0, -1),
      rightsLine(lang, new Date().getFullYear()),
      c.footer.madeIn,
    ),
  ]
}

/** /llms-full.txt: the English page in one file, with the head of /llms.txt. */
export function buildLlmsFull(): string {
  return [
    ...head().slice(0, 4),
    `This file is the full text of ${page(PATHS.en)}. The page in Indonesian is ${page(PATHS.id)}.`,
    ...pageSections("en"),
    "",
    MADE_BY,
    "",
  ].join("\n")
}

/** The Markdown copy of a page: its title and description as front matter, then its text. */
function buildPageMarkdown(lang: Lang): string {
  const { title, description } = COPY[lang].meta
  return markdownPage({ title, description, body: ["# Serv", ...pageSections(lang)].join("\n") })
}

/** The answer of /en.md and /id.md. It names the page as the canonical address, so a search result shows the page. */
export function pageMarkdownResponse(lang: Lang): Response {
  return new Response(buildPageMarkdown(lang), {
    headers: { "Content-Type": "text/markdown; charset=utf-8", Link: `<${page(PATHS[lang])}>; rel="canonical"` },
  })
}
