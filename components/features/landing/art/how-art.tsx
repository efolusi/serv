import type { ReactNode } from "react"
import { Reveal } from "@efolusi/meridian/marketing/Reveal.js"
import { Box, FaceLine, Foot, Link, Picture, type BoxSpec } from "./iso"

/**
 * The picture of "How it works": the log of one app on the chain, and two nodes that replay it.
 *
 * The chain is a long slab; the log is three entries on it, in the accent of the picture, the thing the
 * picture is about. Each node is a box with two slots, linked to the chain on the ground, and on each node the
 * same three entries lie stacked: what it replayed. The moment of the section: the entries come onto the chain
 * one after the other, then each node takes them in the same order (Meridian's Reveal, once, when the picture
 * comes into view; at rest after about two seconds; under reduced motion it is drawn at rest). Each part's
 * place in the deal is its class `sv-art__deal--N` (landing.css, "Pictures").
 */

const CHAIN: BoxSpec = { gx: [0, 8], gy: [0, 3], z: [0, 0.5] }
const ENTRIES: readonly BoxSpec[] = [0.8, 3.3, 5.8].map((x) => ({ gx: [x, x + 1.4], gy: [0.8, 2.2], z: [0.5, 1.2] }))
const NODE_A: BoxSpec = { gx: [3, 5], gy: [7, 9], z: [0, 2.2] }
const NODE_B: BoxSpec = { gx: [12, 14], gy: [0.5, 2.5], z: [0, 2.2] }

/** The three entries a node has replayed, stacked on its top. */
const replayed = (node: BoxSpec): readonly BoxSpec[] =>
  [0, 1, 2].map((at) => {
    const z = node.z[1] + at * 0.35
    return { gx: [node.gx[0] + 0.4, node.gx[1] - 0.4], gy: [node.gy[0] + 0.4, node.gy[1] - 0.4], z: [z, z + 0.25] }
  })

/** A node: a box with two slots on its left face. */
function Node({ box }: { box: BoxSpec }) {
  const face = box.gy[1]
  const [x0, x1] = box.gx
  return (
    <Box box={box}>
      <FaceLine gy={face} from={[x0 + 0.35, 1.55]} to={[x1 - 0.35, 1.55]} />
      <FaceLine gy={face} from={[x0 + 0.35, 1.1]} to={[x1 - 0.35, 1.1]} />
    </Box>
  )
}

function Dealt({ at, children }: { at: number; children: ReactNode }) {
  return (
    <Reveal as="g" stagger={false} className={`sv-art__deal sv-art__deal--${at}`}>
      {children}
    </Reveal>
  )
}

export function HowArt() {
  const chain = { id: "chain", box: CHAIN }
  const a = { id: "node-a", box: NODE_A }
  const b = { id: "node-b", box: NODE_B }
  return (
    <Picture fit={[CHAIN, NODE_A, NODE_B, ...replayed(NODE_A), ...replayed(NODE_B)]}>
      <Foot id="chain" box={CHAIN} />
      <Foot id="node-a" box={NODE_A} />
      <Foot id="node-b" box={NODE_B} />
      {/* The links first: every part is drawn over them and hides their ends. */}
      <Link from={chain} to={a} />
      <Link from={chain} to={b} />
      <g data-part="chain">
        <Box box={CHAIN} />
        {ENTRIES.map((entry, at) => (
          <Dealt key={at} at={at + 1}>
            <Box box={entry} tone="accent" />
          </Dealt>
        ))}
      </g>
      {[NODE_A, NODE_B].map((node, which) => (
        <g key={which} data-part={which ? "node-b" : "node-a"}>
          <Node box={node} />
          {replayed(node).map((entry, at) => (
            <Dealt key={at} at={at + 4}>
              <Box box={entry} tone="accent" />
            </Dealt>
          ))}
        </g>
      ))}
    </Picture>
  )
}
