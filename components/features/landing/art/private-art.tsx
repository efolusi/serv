import { Reveal } from "@efolusi/meridian/marketing/Reveal.js"
import { Box, FaceLine, FaceShape, Foot, Link, Picture, type BoxSpec } from "./iso"

/**
 * The picture of "Private unless the owner says public": what is sealed against what stays visible.
 *
 * An entry of an app on the chain, sealed: a closed box in the accent of the picture, a lock on its face. Two
 * readers the owner named are linked to the chain on the ground: they can open it. A third computer, not named, has
 * no link and is drawn as an outline only: from the chain it sees that the entry is there and about how large
 * it is, and nothing inside. Its moment: when the picture comes into view, the shackle of the lock drops shut (Meridian's
 * Reveal, once, at rest in half a second; drawn shut under reduced motion): the entry is sealed.
 */

const CHAIN: BoxSpec = { gx: [0, 6], gy: [0, 3], z: [0, 0.5] }
const SEALED: BoxSpec = { gx: [2, 4], gy: [0.5, 2.5], z: [0.5, 2.3] }
const READER_A: BoxSpec = { gx: [10, 12], gy: [0.5, 2.5], z: [0, 2.2] }
const READER_B: BoxSpec = { gx: [2, 4], gy: [7, 9], z: [0, 2.2] }
const OUTSIDER: BoxSpec = { gx: [10, 12], gy: [7, 9], z: [0, 2.2] }

/** The lock on the face of the sealed entry: a body and a shackle, drawn in the face's own plane. */
function Lock({ box }: { box: BoxSpec }) {
  const face = box.gy[1]
  const mid = (box.gx[0] + box.gx[1]) / 2
  const shackle = Array.from({ length: 13 }, (_, at) => {
    const t = (Math.PI * at) / 12
    return [mid - 0.22 * Math.cos(t), 1.5 + 0.34 * Math.sin(t)] as const
  })
  return (
    <>
      <Reveal as="g" stagger={false} className="sv-art__deal sv-art__deal--seal">
        <FaceShape gy={face} at={shackle} closed={false} className="sv-art__lock-shackle" />
      </Reveal>
      <FaceShape gy={face} at={[[mid - 0.36, 1.5], [mid + 0.36, 1.5], [mid + 0.36, 0.9], [mid - 0.36, 0.9]]} className="sv-art__lock" />
    </>
  )
}

/** A computer: a box with two slots on its left face; an outline only when it is not a reader. */
function Computer({ box, outsider = false }: { box: BoxSpec; outsider?: boolean }) {
  const face = box.gy[1]
  const [x0, x1] = box.gx
  return (
    <Box box={box} tone={outsider ? "ghost" : "plain"}>
      <FaceLine gy={face} from={[x0 + 0.35, 1.55]} to={[x1 - 0.35, 1.55]} />
      <FaceLine gy={face} from={[x0 + 0.35, 1.1]} to={[x1 - 0.35, 1.1]} />
    </Box>
  )
}

export function PrivateArt() {
  const chain = { id: "chain", box: CHAIN }
  return (
    <Picture fit={[CHAIN, SEALED, READER_A, READER_B, OUTSIDER]}>
      <Foot id="chain" box={CHAIN} />
      <Foot id="reader-a" box={READER_A} />
      <Foot id="reader-b" box={READER_B} />
      <Foot id="outsider" box={OUTSIDER} />
      {/* The links first: every part is drawn over them and hides their ends. */}
      <Link from={chain} to={{ id: "reader-a", box: READER_A }} />
      <Link from={chain} to={{ id: "reader-b", box: READER_B }} />
      {/* The sealed entry stands on the chain, so it is part of the chain's footprint. */}
      <g data-part="chain">
        <Box box={CHAIN} />
        <Box box={SEALED} tone="accent">
          <Lock box={SEALED} />
        </Box>
      </g>
      <g data-part="reader-a">
        <Computer box={READER_A} />
      </g>
      <g data-part="reader-b">
        <Computer box={READER_B} />
      </g>
      <g data-part="outsider">
        <Computer box={OUTSIDER} outsider />
      </g>
    </Picture>
  )
}
