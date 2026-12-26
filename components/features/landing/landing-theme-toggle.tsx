"use client"

import { useTheme } from "@/components/shared/theme-provider"

/**
 * Light/dark switch. Two choices only, as in every Efolusi product: there is no
 * "system" option. A first visit starts in the device's theme (the script in
 * <head>, lib/theme.ts); after the person switches, their choice is kept.
 * The icon shows the theme the button switches to; its name is also its tooltip,
 * shown on hover and on keyboard focus.
 */
export function LandingThemeToggle({ labelToLight, labelToDark }: { labelToLight: string; labelToDark: string }) {
  const { theme, toggleTheme } = useTheme()
  const dark = theme === "dark"
  const label = dark ? labelToLight : labelToDark
  return (
    <button type="button" onClick={toggleTheme} aria-label={label} className="sv-tool sv-tool--icon sv-tool--theme">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </>
        ) : (
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        )}
      </svg>
      <span className="sv-tip" aria-hidden="true">
        {label}
      </span>
    </button>
  )
}
