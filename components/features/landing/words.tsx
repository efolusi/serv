import { Fragment, type ReactNode } from "react"
import { ScrollBox } from "@/components/features/landing/scroll-box"
import type { Step } from "@/lib/landing/copy"

/**
 * One line of inline code, each word on one line of its text. A hyphen is a place where a browser
 * may break a line, which would cut `-redis` in two; a word that cannot break is taken out of that
 * rule. The spaces stay plain text, so copying the text copies the command as typed.
 */
export function Words({ line }: { line: string }) {
  return line.split(" ").map((word, index) => (
    <Fragment key={index}>
      {index > 0 ? " " : null}
      <span className="sv-word">{word}</span>
    </Fragment>
  ))
}

/** Text with `backticks` rendered as inline code. A backtick is never left in the page. */
export function Inline({ text }: { text: string }) {
  return (
    <>
      {text.split("`").map((part, index) =>
        index % 2 === 1 ? (
          <code key={index} className="sv-ic">
            <Words line={part} />
          </code>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  )
}

/** A line of a box, then a line break: the box is `white-space: pre`, so the break is the text's own. */
function Lines({ children }: { children: readonly ReactNode[] }) {
  return children.map((line, index) => (
    <Fragment key={index}>
      {index > 0 ? "\n" : null}
      {line}
    </Fragment>
  ))
}

/**
 * Commands as typed, each with what it printed. Every line stays whole: a line wider than the box
 * scrolls inside it (see ScrollBox), so a line of output can never be read as a new line. A command
 * has a `$` prompt, an output line does not, and the output is quieter. The prompt is not part of
 * the command: it is hidden from screen readers and from selection, so copying a command leaves it
 * out. What is printed under the box (it keeps running; it was not run) is `notes`.
 */
export function Session({ steps, label, tone, notes = [] }: { steps: readonly Step[]; label: string; tone?: "hero"; notes?: readonly string[] }) {
  const lines = steps.flatMap((step) => [
    <span key={`c-${step.command}`} className="sv-line">
      <span className="sv-prompt" aria-hidden="true">
        ${" "}
      </span>
      {step.command}
    </span>,
    ...(step.output ?? []).map((line, at) => (
      <span key={`o-${step.command}-${at}`} className="sv-out">
        {line}
      </span>
    )),
  ])
  return (
    <div className="sv-cmd" role="group" aria-label={label}>
      <ScrollBox className={tone === "hero" ? "sv-code sv-code--hero" : "sv-code"}>
        <code>
          <Lines>{lines}</Lines>
        </code>
      </ScrollBox>
      {notes.map((note) => (
        <p key={note} className="sv-cap">
          {note}
        </p>
      ))}
    </div>
  )
}

/** Lines of a file, as written, with their indentation: not commands, so no prompt. */
export function FileBlock({ lines, label }: { lines: readonly string[]; label: string }) {
  return (
    <div className="sv-cmd" role="group" aria-label={label}>
      <ScrollBox className="sv-code sv-code--file">
        <code>
          <Lines>
            {lines.map((line, index) => (
              <span key={index} className="sv-out">
                {line}
              </span>
            ))}
          </Lines>
        </code>
      </ScrollBox>
    </div>
  )
}
