"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

/**
 * The `<pre>` of a code box. A line of a command or of its output is never wrapped, so a line wider
 * than the box scrolls inside the box. Only a box that scrolls is a stop of the Tab key (a keyboard
 * needs it to reach the hidden end); a box that fits is not, so the page has no stop that does
 * nothing. The server cannot know the width, so it renders no stop, and the browser adds it after
 * measuring, again when the box is resized and when the fonts have loaded.
 */
export function ScrollBox({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLPreElement>(null)
  const [scrolls, setScrolls] = useState(false)

  useEffect(() => {
    const box = ref.current
    if (!box) return
    const measure = () => setScrolls(box.scrollWidth > box.clientWidth + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    void document.fonts?.ready.then(measure)
    return () => observer.disconnect()
  }, [])

  return (
    <pre ref={ref} className={className} tabIndex={scrolls ? 0 : undefined}>
      {children}
    </pre>
  )
}
