import { Bubble, BubbleContent } from "@efolusi/meridian/ai/Bubble.js"
import { Confirmation } from "@efolusi/meridian/ai/Confirmation.js"
import { ToolCall } from "@efolusi/meridian/ai/ToolCall.js"
import { Terminal } from "@efolusi/meridian/code/Terminal.js"
import { terminalGlyph } from "@efolusi/meridian/icons/terminal.js"
import { shieldCheckGlyph } from "@efolusi/meridian/icons/shield-check.js"
import { Thread, ThreadMessage } from "@efolusi/meridian/marketing/Thread.js"
import { Inline, Words } from "@/components/features/landing/words"
import type { Copy, Step } from "@/lib/landing/copy"

/**
 * The picture of the hero (direction C): a Meridian Thread of four messages. The person's ask is the accent bubble,
 * the agent's words are plain (Bubble variant ghost), so a reader tells who speaks without the label. You ask; your
 * agent says it will try the
 * guestbook on a chain held in memory and shows what `serv up` printed; it asks before it writes to a chain,
 * the protected step; then it says where the app answers. The Thread deals the messages in, once, on load;
 * under reduced motion they show together. The Thread takes the deal order from each message's place, with no
 * style attribute, so it runs under the site's policy (style-src 'self'). The caption under it says what the
 * picture shows and that Serv needs no agent, so a reader does not take the agent for a part of Serv.
 */

export function HeroThread({ words, up }: { words: Copy["hero"]["thread"]; up: Step }) {
  // Each word of the output in one piece. Meridian types a line's text as a string and renders whatever node it
  // is given, hence the cast; the text a reader copies stays as serv printed it.
  const output = (up.output ?? []).map((line) => ({ text: (<Words line={line} />) as unknown as string }))
  return (
    <figure className="sv-hero-figure">
      <Thread label={words.label}>
        <ThreadMessage from="person" author={words.person}>
          <Bubble align="end">
            <BubbleContent>{words.ask}</BubbleContent>
          </Bubble>
        </ThreadMessage>
        <ThreadMessage author={words.agent}>
          <Bubble variant="ghost">
            <BubbleContent>{words.tried}</BubbleContent>
          </Bubble>
          <ToolCall name={up.command} summary={words.upWhere} status="success" defaultOpen icon={terminalGlyph} result={
              <>
                <div className="ef-toolcall__sec sv-result-label">{words.result}</div>
                <Terminal variant="quiet" host={up.command} lines={output} />
              </>
            } />
          <Bubble variant="ghost">
            <BubbleContent>{words.checked}</BubbleContent>
          </Bubble>
        </ThreadMessage>
        <ThreadMessage author={words.agent}>
          <Confirmation title={words.confirm} description={words.confirmBody} defaultStatus="approved" approvedNote={words.approved} icon={shieldCheckGlyph} />
        </ThreadMessage>
        <ThreadMessage author={words.agent}>
          <Bubble variant="ghost">
            <BubbleContent>
              <Inline text={words.written} />
            </BubbleContent>
          </Bubble>
        </ThreadMessage>
      </Thread>
      <figcaption className="sv-hero-cap">
        <Inline text={words.caption} />
      </figcaption>
    </figure>
  )
}
