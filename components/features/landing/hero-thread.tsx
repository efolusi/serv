"use client"

import type { ComponentProps } from "react"
import { Bubble, BubbleContent } from "@efolusi/meridian/ai/Bubble.js"
import { Confirmation } from "@efolusi/meridian/ai/Confirmation.js"
import { ToolCall } from "@efolusi/meridian/ai/ToolCall.js"
import { Terminal } from "@efolusi/meridian/code/Terminal.js"
import { terminalGlyph } from "@efolusi/meridian/icons/terminal.js"
import { shieldCheckGlyph } from "@efolusi/meridian/icons/shield-check.js"
import { Thread, ThreadMessage } from "@efolusi/meridian/marketing/Thread.js"
import { Inline } from "@/components/features/landing/words"
import type { Copy, Step } from "@/lib/landing/copy"

/**
 * The picture of the hero (direction C): a Meridian Thread of four messages. The person's ask is the accent bubble,
 * the agent's words are plain (Bubble variant ghost), so a reader tells who speaks without the label. You ask; your
 * agent says it will try the
 * guestbook on a chain held in memory and shows what `serv up` printed; it asks before it writes to a chain,
 * the protected step; then it says where the app answers. The Thread deals the messages in, once, on load;
 * under reduced motion they show together.
 *
 * Meridian 2.20.0's Thread writes each message's index as a style attribute, which the site's policy
 * (style-src 'self') refuses; Message leaves it out, and landing.css gives each message its index by its
 * place. It is a client file because the Thread clones its children: the clone must reach Message.
 */

function Message({ style: _style, ...props }: ComponentProps<typeof ThreadMessage>) {
  return <ThreadMessage {...props} />
}

export function HeroThread({ words, up }: { words: Copy["hero"]["thread"]; up: Step }) {
  return (
    <Thread label={words.label}>
      <Message from="person" author={words.person}>
        <Bubble align="end">
          <BubbleContent>{words.ask}</BubbleContent>
        </Bubble>
      </Message>
      <Message author={words.agent}>
        <Bubble variant="ghost">
          <BubbleContent>{words.tried}</BubbleContent>
        </Bubble>
        <ToolCall name={up.command} summary={words.upWhere} status="success" defaultOpen icon={terminalGlyph} result={
            <>
              <div className="ef-toolcall__sec sv-result-label">{words.result}</div>
              <Terminal variant="quiet" host={up.command} lines={[...(up.output ?? [])]} />
            </>
          } />
        <Bubble variant="ghost">
          <BubbleContent>{words.checked}</BubbleContent>
        </Bubble>
      </Message>
      <Message author={words.agent}>
        <Confirmation title={words.confirm} description={words.confirmBody} defaultStatus="approved" approvedNote={words.approved} icon={shieldCheckGlyph} />
      </Message>
      <Message author={words.agent}>
        <Bubble variant="ghost">
          <BubbleContent>
            <Inline text={words.written} />
          </BubbleContent>
        </Bubble>
      </Message>
    </Thread>
  )
}
