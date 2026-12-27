"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"

/**
 * The menu of the header on a phone (below the fold, landing.css): a 44 px button that opens a panel under the bar
 * with the links, the Download button and the tools. Escape closes it and puts the focus back on the
 * button; following a link closes it. On open the focus moves to the first link; its ring shows for a
 * keyboard open only (:focus-visible: the browser shows it after a key press and not after a click). From the fold the button and the panel are not shown: the header
 * holds the same parts in its row.
 */
export function SiteMenu({ openLabel, closeLabel, children }: { openLabel: string; closeLabel: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => {
    if (open) panel.current?.querySelector<HTMLElement>("a")?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <>
      <button
        ref={button}
        type="button"
        className="sv-tool sv-tool--icon sv-menu__button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={open ? closeLabel : openLabel}
        onClick={() => setOpen((value) => !value)}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      <div
        ref={panel}
        id={id}
        className="sv-menu__panel"
        hidden={!open}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a")) setOpen(false)
        }}
      >
        {children}
      </div>
    </>
  )
}
