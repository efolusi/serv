import type { ReactNode } from "react"

/**
 * The drawing kit of the two isometric pictures of the page (how-art.tsx, private-art.tsx), which Meridian's
 * Stage holds. Meridian ships the ground (Stage, --surface-stage) and the colours (--illustration-*), and no
 * parts to draw with, so the pictures are drawn here from three kinds of thing: a box, a link on the ground
 * and the footprint of a part.
 *
 * A point of the ground is (gx, gy); z is its height. One unit is U px of the drawing. The two ground axes run
 * down to the right (gx) and down to the left (gy), at 30 degrees. A box shows its top, its left face (the
 * face at its largest gy) and its right face (the face at its largest gx). The faces take their colours from
 * the stylesheet by class (landing.css, "Pictures"): the page allows no style attribute.
 *
 * The rules of a link (the lesson "isometric links, centre to centre" of the family): it lies on the ground,
 * runs from the centre of one part's footprint to the centre of the other's along one ground axis, is drawn
 * before every part so each part hides its end, and crosses no third part. test/browser/art-lines.e2e.ts
 * measures every link against the footprints it names.
 */

export const U = 28
const COS = Math.cos(Math.PI / 6)

export type Point = readonly [x: number, y: number]
const round = (value: number) => Math.round(value * 100) / 100

/** Where a point of the ground, at a height, is drawn. */
export const iso = (gx: number, gy: number, z = 0): Point => [round((gx - gy) * COS * U), round((gx + gy) * 0.5 * U - z * U)]

const points = (list: readonly Point[]) => list.map(([x, y]) => `${x},${y}`).join(" ")

export type Span = readonly [from: number, to: number]
export type BoxSpec = { gx: Span; gy: Span; z: Span }

/** The centre of a part's footprint on the ground: where its links start and end. */
export const centre = (box: BoxSpec): Point => iso((box.gx[0] + box.gx[1]) / 2, (box.gy[0] + box.gy[1]) / 2)

/** `plain` is an object of the picture, `accent` the thing the picture is about, `ghost` an outline only. */
export type Tone = "plain" | "accent" | "ghost"

/** A box: its top, then its left and right faces, edged in the ink of the picture. */
export function Box({ box, tone = "plain", children }: { box: BoxSpec; tone?: Tone; children?: ReactNode }) {
  const [x0, x1] = box.gx
  const [y0, y1] = box.gy
  const [z0, z1] = box.z
  return (
    <g className={`sv-art__box sv-art__box--${tone}`}>
      <polygon className="sv-art__face sv-art__face--top" points={points([iso(x0, y0, z1), iso(x1, y0, z1), iso(x1, y1, z1), iso(x0, y1, z1)])} />
      <polygon className="sv-art__face sv-art__face--left" points={points([iso(x0, y1, z1), iso(x1, y1, z1), iso(x1, y1, z0), iso(x0, y1, z0)])} />
      <polygon className="sv-art__face sv-art__face--right" points={points([iso(x1, y0, z1), iso(x1, y1, z1), iso(x1, y1, z0), iso(x1, y0, z0)])} />
      {children}
    </g>
  )
}

/** A line drawn on the left face of a box (the face at gy), from one point of that face to another. */
export function FaceLine({ gy, from, to, className = "sv-art__mark" }: { gy: number; from: readonly [gx: number, z: number]; to: readonly [gx: number, z: number]; className?: string }) {
  const [ax, ay] = iso(from[0], gy, from[1])
  const [bx, by] = iso(to[0], gy, to[1])
  return <line className={className} x1={ax} y1={ay} x2={bx} y2={by} />
}

/** A shape drawn on the left face of a box (the face at gy), through points of that face. */
export function FaceShape({ gy, at, closed = true, className }: { gy: number; at: readonly (readonly [gx: number, z: number])[]; closed?: boolean; className: string }) {
  const list = points(at.map(([gx, z]) => iso(gx, gy, z)))
  return closed ? <polygon className={className} points={list} /> : <polyline className={className} points={list} />
}

/**
 * The footprint of a part on the ground. It is not painted (landing.css), and it is what the test reads: the
 * ends of a link are the centres of the footprints it names, and no link crosses a footprint it does not name.
 */
export function Foot({ id, box }: { id: string; box: BoxSpec }) {
  const [x0, x1] = box.gx
  const [y0, y1] = box.gy
  return <polygon className="sv-art__foot" data-foot={id} points={points([iso(x0, y0), iso(x1, y0), iso(x1, y1), iso(x0, y1)])} />
}

/** A link on the ground from the centre of one part's footprint to the centre of the other's. */
export function Link({ from, to }: { from: { id: string; box: BoxSpec }; to: { id: string; box: BoxSpec } }) {
  const [ax, ay] = centre(from.box)
  const [bx, by] = centre(to.box)
  return <path className="sv-art__link" data-link={`${from.id}-${to.id}`} data-from={from.id} data-to={to.id} d={`M${ax} ${ay}L${bx} ${by}`} />
}

/** The frame of a picture: its view box fits every point given, with a margin. */
export function Picture({ fit, children }: { fit: readonly BoxSpec[]; children: ReactNode }) {
  const corners = fit.flatMap((box) => box.gx.flatMap((gx) => box.gy.flatMap((gy) => box.z.map((z) => iso(gx, gy, z)))))
  const xs = corners.map(([x]) => x)
  const ys = corners.map(([, y]) => y)
  const pad = 12
  const left = Math.floor(Math.min(...xs) - pad)
  const top = Math.floor(Math.min(...ys) - pad)
  const width = Math.ceil(Math.max(...xs) + pad - left)
  const height = Math.ceil(Math.max(...ys) + pad - top)
  return (
    <svg className="sv-art" viewBox={`${left} ${top} ${width} ${height}`} width={width} height={height} focusable="false" aria-hidden="true">
      {children}
    </svg>
  )
}
