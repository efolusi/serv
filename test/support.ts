import {
  BUILD_COMMANDS,
  COPY,
  ENTRY_BOXES,
  HERO_STEPS,
  PRIVATE_BOXES,
  RUN_COMMANDS,
  type BoxSpec,
  type Lang,
  type Step,
} from "../lib/landing/copy"

/** Every string leaf of an object, with its path (`hero.sub`, `services.rows.0.title`). */
export function leaves(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]]
  if (Array.isArray(value)) return value.flatMap((item, index) => leaves(item, path ? `${path}.${index}` : String(index)))
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, item]) => leaves(item, path ? `${path}.${key}` : key))
  }
  return []
}

/** The shape of a copy object: its paths, in order, without the text. */
export function shape(lang: Lang): string[] {
  return leaves(COPY[lang]).map(([path]) => path)
}

/** The typed steps of a box; a file has none. */
export const stepsOf = (spec: BoxSpec): readonly Step[] => ("steps" in spec ? spec.steps : [])

/** Every command the page shows in a box, as typed. The same in both languages. */
export const BOX_STEPS: readonly Step[] = [
  ...HERO_STEPS,
  ...ENTRY_BOXES.flat().flatMap(stepsOf),
  ...PRIVATE_BOXES.flatMap(stepsOf),
  ...BUILD_COMMANDS.map((command) => ({ command })),
  ...RUN_COMMANDS.map((command) => ({ command })),
]

/** The part of a typed line that is a serv command: `serv up`, `./serv version`, `../../serv up`; else nothing. */
export function servCommand(line: string): string | undefined {
  return /^(?:\.\/|\.\.\/\.\.\/)?serv( .*)?$/.exec(line)?.[0].replace(/^(?:\.\/|\.\.\/\.\.\/)/, "")
}

/** Every `serv ...` command the page shows, in a box or in a sentence of one language, as typed. */
export function servCommandsIn(lang: Lang): string[] {
  const boxed = BOX_STEPS.map((step) => servCommand(step.command)).filter((line): line is string => Boolean(line))
  const inline = leaves(COPY[lang])
    .map(([, value]) => value)
    .flatMap((value) => [...value.matchAll(/`((?:\.\/|\.\.\/\.\.\/)?serv [^`]+)`/g)].map((match) => servCommand(match[1])))
    .filter((line): line is string => Boolean(line))
  return [...boxed, ...inline]
}
