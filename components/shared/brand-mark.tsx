/**
 * The serv mark: an S built from three bars, a stack of log entries. One colour, 64 x 64, drawn in the
 * family of the other product marks of efolusi/efolusi (public/<product>.svg). The same path is in
 * app/icon.svg and in the social card (lib/landing/og-card.tsx); test/brand-mark.test.ts keeps the
 * three equal.
 *
 * The mark has no file in efolusi/efolusi yet. Until it is added there, this is the only copy of it.
 *
 * Inked in var(--logo-mark), which follows the theme (app/globals.css). Its size is a width and height
 * attribute of the svg, not a style attribute: the Content-Security-Policy of the site allows no inline style.
 * Decorative: the wordmark text next to it carries the name, so it is aria-hidden.
 */
export const MARK_VIEWBOX = "0 0 64 64"
export const MARK_PATH =
  "M10 12Q10 8 14 8L50 8Q54 8 54 12L54 13Q54 17 50 17L21 17Q19 17 19 19L19 25.5Q19 27.5 21 27.5L50 27.5Q54 27.5 54 31.5L54 52Q54 56 50 56L14 56Q10 56 10 52L10 51Q10 47 14 47L43 47Q45 47 45 45L45 38.5Q45 36.5 43 36.5L14 36.5Q10 36.5 10 32.5Z"

export function BrandMark({ size = 24 }: { size?: number }) {
  return (
    <span aria-hidden="true" className="sv-mark">
      <svg viewBox={MARK_VIEWBOX} width={size} height={size} fill="currentColor" focusable="false">
        <path d={MARK_PATH} fillRule="evenodd" clipRule="evenodd" />
      </svg>
    </span>
  )
}
