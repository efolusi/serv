import type { ReactNode } from "react"
import { Reveal } from "@efolusi/meridian/marketing/Reveal.js"
import { Box, FaceLine, Foot, Link, Picture, type BoxSpec } from "./iso"

/**
 * The pictures of the sections under Private, drawn with the same kit as How it works (iso.tsx): one projection,
 * one stroke, the --illustration-* colours, every link on the ground from the centre of one part's footprint to the
 * centre of the other's, drawn before the parts (test/browser/art-lines.e2e.ts measures each within 1 px). A part
 * that is not built yet is drawn dashed (tone "ghost") and has no link: it is the picture of a Coming soon label
 * beside it in the text. The pictures say nothing the text does not; they are hidden from assistive tech (Stage).
 * The parts of each picture are painted back to front, in the order they are listed.
 */

/** A part dealt in once when its picture comes into view (Meridian's Reveal; at rest under reduced motion). */
function Dealt({ at, children }: { at: string; children: ReactNode }) {
  return (
    <Reveal as="g" stagger={false} className={`sv-art__deal sv-art__deal--${at}`}>
      {children}
    </Reveal>
  )
}

/** A computer: a box with two slots on its left face; dashed when it is not built yet. */
function Computer({ box, ghost = false }: { box: BoxSpec; ghost?: boolean }) {
  const face = box.gy[1]
  const [x0, x1] = box.gx
  return (
    <Box box={box} tone={ghost ? "ghost" : "plain"}>
      <FaceLine gy={face} from={[x0 + 0.35, 1.55]} to={[x1 - 0.35, 1.55]} />
      <FaceLine gy={face} from={[x0 + 0.35, 1.1]} to={[x1 - 0.35, 1.1]} />
    </Box>
  )
}

/** Lines of text on the left face of a box, from `top` down, `count` of them. */
function Lines({ box, top, count, inset = 0.3 }: { box: BoxSpec; top: number; count: number; inset?: number }) {
  const face = box.gy[1]
  const [x0, x1] = box.gx
  return (
    <>
      {Array.from({ length: count }, (_, at) => (
        <FaceLine key={at} gy={face} from={[x0 + inset, top - at * 0.35]} to={[x1 - inset - (at % 2) * 0.5, top - at * 0.35]} />
      ))}
    </>
  )
}

/**
 * What runs today: the log of an app in the middle, and the four kinds of app around it, each linked to the log:
 * Go compiled to WebAssembly (the accent module), a Linux program (a computer), container images (three stacked
 * layers) and the services (a box of three drawers). Two parts hang off them, each on the one ground axis left
 * free there: the S3 bucket off the services it speaks for (an object in the accent on an open box), and the node of
 * many apps off the computer (a computer with three apps in the accent on its top). The six are dealt in, one
 * after the other.
 */
const RUN_LOG: BoxSpec = { gx: [5, 8], gy: [5, 8], z: [0, 0.5] }
const RUN_ENTRY: BoxSpec = { gx: [5.8, 7.2], gy: [5.8, 7.2], z: [0.5, 1.1] }
const RUN_WASM: BoxSpec = { gx: [5.5, 7.5], gy: [0, 2], z: [0, 1.6] }
const RUN_LINUX: BoxSpec = { gx: [12, 14], gy: [5.5, 7.5], z: [0, 2.2] }
const RUN_LAYERS: readonly BoxSpec[] = [0, 0.6, 1.2].map((z) => ({ gx: [5.5, 7.5], gy: [12, 14], z: [z, z + 0.5] }))
const RUN_SERVICES: BoxSpec = { gx: [0, 2], gy: [5.5, 7.5], z: [0, 1.8] }
const RUN_S3: BoxSpec = { gx: [0, 2], gy: [0, 2], z: [0, 1.1] }
const RUN_OBJECT: BoxSpec = { gx: [0.5, 1.5], gy: [0.5, 1.5], z: [1.1, 1.7] }
const RUN_HOST: BoxSpec = { gx: [12, 14], gy: [12, 14], z: [0, 2.2] }
const RUN_HOST_APPS: readonly BoxSpec[] = [12.2, 12.8, 13.4].map((x) => ({ gx: [x, x + 0.45], gy: [12.75, 13.25], z: [2.2, 2.6] }))

export function RunsArt() {
  const log = { id: "log", box: RUN_LOG }
  const services = { id: "services", box: RUN_SERVICES }
  const linux = { id: "linux", box: RUN_LINUX }
  return (
    <Picture fit={[RUN_LOG, RUN_WASM, RUN_LINUX, ...RUN_LAYERS, RUN_SERVICES, RUN_S3, RUN_OBJECT, RUN_HOST, ...RUN_HOST_APPS]}>
      <Foot id="log" box={RUN_LOG} />
      <Foot id="wasm" box={RUN_WASM} />
      <Foot id="linux" box={RUN_LINUX} />
      <Foot id="container" box={RUN_LAYERS[0]} />
      <Foot id="services" box={RUN_SERVICES} />
      <Foot id="s3" box={RUN_S3} />
      <Foot id="host" box={RUN_HOST} />
      <Link from={log} to={{ id: "wasm", box: RUN_WASM }} />
      <Link from={log} to={linux} />
      <Link from={log} to={{ id: "container", box: RUN_LAYERS[0] }} />
      <Link from={log} to={services} />
      <Link from={services} to={{ id: "s3", box: RUN_S3 }} />
      <Link from={linux} to={{ id: "host", box: RUN_HOST }} />
      <g data-part="s3">
        <Dealt at="5">
          <Box box={RUN_S3} />
          <Box box={RUN_OBJECT} tone="accent" />
        </Dealt>
      </g>
      <g data-part="services">
        <Dealt at="4">
          <Box box={RUN_SERVICES}>
            <Lines box={RUN_SERVICES} top={1.45} count={3} />
          </Box>
        </Dealt>
      </g>
      <g data-part="wasm">
        <Dealt at="1">
          <Box box={RUN_WASM} tone="accent" />
        </Dealt>
      </g>
      <g data-part="log">
        <Box box={RUN_LOG} />
        <Box box={RUN_ENTRY} tone="accent" />
      </g>
      <g data-part="linux">
        <Dealt at="2">
          <Computer box={RUN_LINUX} />
        </Dealt>
      </g>
      <g data-part="container">
        <Dealt at="3">
          {RUN_LAYERS.map((layer, at) => (
            <Box key={at} box={layer} />
          ))}
        </Dealt>
      </g>
      <g data-part="host">
        <Dealt at="6">
          <Computer box={RUN_HOST} />
          {RUN_HOST_APPS.map((app, at) => (
            <Box key={at} box={app} tone="accent" />
          ))}
        </Dealt>
      </g>
    </Picture>
  )
}

/**
 * Limits, and what is coming soon: what is checked, solid (a local chain and the node on it, linked); what is not
 * built yet, dashed and with no link (a public test network and a network of nodes with stakes).
 */
const LIM_CHAIN: BoxSpec = { gx: [0, 5], gy: [0, 3], z: [0, 0.5] }
const LIM_NODE: BoxSpec = { gx: [9, 11], gy: [0.5, 2.5], z: [0, 2.2] }
const LIM_TESTNET: BoxSpec = { gx: [0, 5], gy: [7, 10], z: [0, 0.5] }
const LIM_STAKED: BoxSpec = { gx: [9, 11], gy: [7.5, 9.5], z: [0, 2.2] }

export function LimitsArt() {
  return (
    <Picture fit={[LIM_CHAIN, LIM_NODE, LIM_TESTNET, LIM_STAKED]}>
      <Foot id="chain" box={LIM_CHAIN} />
      <Foot id="node" box={LIM_NODE} />
      <Foot id="testnet" box={LIM_TESTNET} />
      <Foot id="staked" box={LIM_STAKED} />
      <Link from={{ id: "chain", box: LIM_CHAIN }} to={{ id: "node", box: LIM_NODE }} />
      <g data-part="chain">
        <Box box={LIM_CHAIN} />
      </g>
      <g data-part="node">
        <Computer box={LIM_NODE} />
      </g>
      <g data-part="testnet">
        <Box box={LIM_TESTNET} tone="ghost" />
      </g>
      <g data-part="staked">
        <Computer box={LIM_STAKED} ghost />
      </g>
    </Picture>
  )
}

/** Pricing: the licence of the source, a sheet with its lines, linked to a computer at home and one at work. */
const PRI_LICENCE: BoxSpec = { gx: [0, 3], gy: [0, 2.5], z: [0, 2.6] }
const PRI_HOME: BoxSpec = { gx: [7, 9], gy: [0.25, 2.25], z: [0, 2.2] }
const PRI_WORK: BoxSpec = { gx: [0.5, 2.5], gy: [6.5, 8.5], z: [0, 2.2] }

export function PricingArt() {
  const licence = { id: "licence", box: PRI_LICENCE }
  return (
    <Picture fit={[PRI_LICENCE, PRI_HOME, PRI_WORK]}>
      <Foot id="licence" box={PRI_LICENCE} />
      <Foot id="home" box={PRI_HOME} />
      <Foot id="work" box={PRI_WORK} />
      <Link from={licence} to={{ id: "home", box: PRI_HOME }} />
      <Link from={licence} to={{ id: "work", box: PRI_WORK }} />
      <g data-part="licence">
        <Box box={PRI_LICENCE} tone="accent">
          <Lines box={PRI_LICENCE} top={2.15} count={5} />
        </Box>
      </g>
      <g data-part="home">
        <Computer box={PRI_HOME} />
      </g>
      <g data-part="work">
        <Computer box={PRI_WORK} />
      </g>
    </Picture>
  )
}

/**
 * Build from source: the source (the accent box with its lines) linked to your computer, on which the built program drops
 * once the picture comes into view; a release, dashed and with no link, is not built yet.
 */
const DL_REPO: BoxSpec = { gx: [0, 2.5], gy: [0, 2.5], z: [0, 1.8] }
const DL_COMPUTER: BoxSpec = { gx: [6.5, 8.5], gy: [0.25, 2.25], z: [0, 2.2] }
const DL_PROGRAM: BoxSpec = { gx: [6.9, 8.1], gy: [0.65, 1.85], z: [2.2, 2.7] }
const DL_RELEASE: BoxSpec = { gx: [0.25, 2.25], gy: [6.5, 8.5], z: [0, 1.8] }

export function BuildArt() {
  return (
    <Picture fit={[DL_REPO, DL_COMPUTER, DL_PROGRAM, DL_RELEASE]}>
      <Foot id="repo" box={DL_REPO} />
      <Foot id="computer" box={DL_COMPUTER} />
      <Foot id="release" box={DL_RELEASE} />
      <Link from={{ id: "repo", box: DL_REPO }} to={{ id: "computer", box: DL_COMPUTER }} />
      <g data-part="repo">
        <Box box={DL_REPO} tone="accent">
          <Lines box={DL_REPO} top={1.4} count={3} />
        </Box>
      </g>
      <g data-part="computer">
        <Computer box={DL_COMPUTER} />
        <Dealt at="drop">
          <Box box={DL_PROGRAM} tone="accent" />
        </Dealt>
      </g>
      <g data-part="release">
        <Box box={DL_RELEASE} tone="ghost" />
      </g>
    </Picture>
  )
}

/** The closing band: the log of an app on the chain, two entries on it, replayed by two nodes. */
const BAND_LOG: BoxSpec = { gx: [0, 5], gy: [0, 2.5], z: [0, 0.5] }
const BAND_ENTRIES: readonly BoxSpec[] = [0.6, 2.9].map((x) => ({ gx: [x, x + 1.4], gy: [0.55, 1.95], z: [0.5, 1.1] }))
const BAND_NODE_A: BoxSpec = { gx: [9, 11], gy: [0.25, 2.25], z: [0, 2.2] }
const BAND_NODE_B: BoxSpec = { gx: [1.5, 3.5], gy: [6.5, 8.5], z: [0, 2.2] }

export function BandArt() {
  const log = { id: "log", box: BAND_LOG }
  return (
    <Picture fit={[BAND_LOG, BAND_NODE_A, BAND_NODE_B]}>
      <Foot id="log" box={BAND_LOG} />
      <Foot id="node-a" box={BAND_NODE_A} />
      <Foot id="node-b" box={BAND_NODE_B} />
      <Link from={log} to={{ id: "node-a", box: BAND_NODE_A }} />
      <Link from={log} to={{ id: "node-b", box: BAND_NODE_B }} />
      <g data-part="log">
        <Box box={BAND_LOG} />
        {BAND_ENTRIES.map((entry, at) => (
          <Box key={at} box={entry} tone="accent" />
        ))}
      </g>
      <g data-part="node-a">
        <Computer box={BAND_NODE_A} />
      </g>
      <g data-part="node-b">
        <Computer box={BAND_NODE_B} />
      </g>
    </Picture>
  )
}

/**
 * The footer's small mark of the product: the log of an app on the chain, three entries on it. No link. The entries
 * stand 3 units apart, so their boxes on the screen are apart too (1.8 units of an entry's width on the screen, plus
 * a clear 0.4): no entry is drawn over the next (test/browser/art-lines.e2e.ts).
 */
const FOOT_LOG: BoxSpec = { gx: [0, 8], gy: [0, 2.2], z: [0, 0.5] }
const FOOT_ENTRIES: readonly BoxSpec[] = [0.4, 3.4, 6.4].map((x) => ({ gx: [x, x + 1.2], gy: [0.4, 1.8], z: [0.5, 1.1] }))

export function FooterArt() {
  return (
    <Picture fit={[FOOT_LOG, ...FOOT_ENTRIES]}>
      <g data-part="log">
        <Box box={FOOT_LOG} />
        {FOOT_ENTRIES.map((entry, at) => (
          <g key={at} data-entry="">
            <Box box={entry} tone="accent" />
          </g>
        ))}
      </g>
    </Picture>
  )
}
