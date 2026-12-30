import { themeInitScript } from "@efolusi/meridian/theme"

/**
 * Runs before the first paint and sets the theme Meridian's theme button will show: the stored choice
 * (localStorage `efolusi-theme`, then the `efolusi_theme` cookie), else the device's. It is Meridian's own script,
 * the theme contract of every Efolusi site (guidelines/theming.md), so the header's theme button and this script
 * read the same choice. Without it a device in dark mode paints light first.
 */
export const THEME_SCRIPT = themeInitScript()
