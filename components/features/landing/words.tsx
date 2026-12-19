import { Fragment } from "react"
import type { Step } from "@/lib/landing/copy"

/**
 * One line of a command or of inline code, each word on one line of its box. A hyphen is a place
 * where a browser may break a line, which would cut `-redis` in two; a word that cannot break
 * is taken out of that rule. The spaces stay plain text, so copying the text copies the command
 * as typed.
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

/**
 * Commands as typed, each with what it printed. A command is its own line with a `$` prompt and a
 * hanging indent, so a wrapped line reads as the rest of the command above it and not as a new
 * command; it breaks only at spaces. The prompt is not part of the command: it is hidden from screen
 * readers and from selection, so copying a command leaves it out. The output keeps its own spaces and
 * breaks only at spaces too. A word wider than its box scrolls inside the box, which is a keyboard
 * stop for that reason.
 */
export function Session({ steps, label, tone }: { steps: readonly Step[]; label: string; tone?: "hero" }) {
  return (
    <div className="sv-cmd" role="group" aria-label={label}>
      <pre className={tone === "hero" ? "sv-code sv-code--hero" : "sv-code"} tabIndex={0}>
        <code>
          {steps.map((step, index) => (
            <Fragment key={index}>
              <span className="sv-line">
                <span className="sv-prompt" aria-hidden="true">
                  ${" "}
                </span>
                <Words line={step.command} />
              </span>
              {(step.output ?? []).map((line, at) => (
                <span key={at} className="sv-out">
                  <Words line={line} />
                </span>
              ))}
            </Fragment>
          ))}
        </code>
      </pre>
    </div>
  )
}

/** Lines of a file, as written, with their indentation: not commands, so no prompt. */
export function FileBlock({ lines, label }: { lines: readonly string[]; label: string }) {
  return (
    <div className="sv-cmd" role="group" aria-label={label}>
      <pre className="sv-code sv-code--file" tabIndex={0}>
        <code>
          {lines.map((line, index) => (
            <span key={index} className={`sv-out sv-ind-${Math.min(line.length - line.trimStart().length, 6)}`}>
              <Words line={line} />
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}
