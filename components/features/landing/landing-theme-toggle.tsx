"use client"

import { useTheme } from "@/components/shared/theme-provider"

/**
 * Light/dark switch. Two choices only, as in every Efolusi product: there is no
 * "system" option. A first visit starts in the device's theme (the script in
 * <head>, lib/theme.ts); after the person switches, their choice is kept.
 *
 * The icon shows the theme the button switches to, and its name says that action; the name is also its tooltip,
 * shown on hover and on keyboard focus. Both icons and both names are in the markup, and the stylesheet shows the
 * pair that fits the theme on <html> (landing.css, "The theme switch"): the script in <head> sets that theme before
 * the first paint, so the icon and the name are right from the first frame, before React has run and whatever the
 * stored choice is. A name taken from React's state would say "switch to dark" on a dark page until hydration.
 * The button's name comes from its visible tooltip text (no aria-label), so the hidden pair is never read.
 */
export function LandingThemeToggle({ labelToLight, labelToDark }: { labelToLight: string; labelToDark: string }) {
  const { toggleTheme } = useTheme()
  return (
    <button type="button" onClick={toggleTheme} className="sv-tool sv-tool--icon sv-tool--theme">
      {/* On a light page: a moon, to switch to dark. */}
      <svg data-when="light" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </svg>
      {/* On a dark page: a sun, to switch to light. */}
      <svg data-when="dark" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
      <span className="sv-tip">
        <span data-when="light">{labelToDark}</span>
        <span data-when="dark">{labelToLight}</span>
      </span>
    </button>
  )
}
