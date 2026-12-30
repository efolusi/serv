import { spawn, type ChildProcess } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

// A headless Chrome driven over the DevTools protocol, with no package beyond Node's own WebSocket: the tests in
// this folder read what the browser computed on a real page. --headless=new never shows a window; --hide-scrollbars
// keeps the page's own scroll bar out of every picture and pixel sample (the one method of the family, no test CSS). Taken from the
// zoyya site (test/browser/chrome.ts), which took it from the cops site.

const CHROME_PATHS: Record<string, string> = {
  darwin: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  linux: "/usr/bin/google-chrome",
}

/**
 * How long one answer of Chrome, and one page load, may take before the step fails with its name. A test has ten
 * minutes (vitest.browser.config.ts); a message that never comes back once hung a whole test that long with no word
 * of which step it waited on (CI, 2026-12-30: "Test timed out in 600000ms" at 761 px, light, while the same page in
 * dark passed in under a second). The longest step of the suite, the scroll of the whole page in motion.e2e.ts
 * (CLS), takes about twenty seconds; two minutes leave room for a slow runner and still fail fast.
 */
const ANSWER_MS = 120_000
const LOAD_MS = 30_000

type Message = { id?: number; method?: string; params?: Record<string, unknown>; sessionId?: string; result?: unknown; error?: { message: string } }

/** A width, a theme, and optionally motion left on and a device scale factor (1 if not set). */
export type View = { width: number; height?: number; theme: "light" | "dark"; motion?: boolean; scale?: number }

export class Tab {
  constructor(
    private chrome: Chrome,
    readonly sessionId: string,
    private targetId: string,
  ) {}
  send<T = Record<string, unknown>>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    return this.chrome.send<T>(method, params, this.sessionId)
  }
  /** The value of an expression on the page; a promise is awaited. */
  async ev<T>(expression: string): Promise<T> {
    const r = await this.send<{ result: { value: T }; exceptionDetails?: { exception?: { description?: string }; text: string } }>("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    })
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
    return r.result.value
  }
  close() {
    return this.chrome.send("Target.closeTarget", { targetId: this.targetId })
  }
}

/**
 * The device the pages are read on: a pointer that hovers (a mouse). Headless Chrome on a machine with no mouse, such as
 * a CI runner, reports no hover-capable pointer, so a rule under `@media (hover: hover)` never applies there and a
 * tooltip on hover is read as hidden; on a laptop it reports one. Set here, for every test and picture, so the same
 * media queries hold on every machine (the same flag as the family's other sites).
 */
const HOVER_DEVICE = "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4"

export class Chrome {
  private id = 0
  private pending = new Map<number, (m: Message) => void>()
  private listeners = new Set<(m: Message) => void>()
  private constructor(
    private ws: WebSocket,
    private child: ChildProcess,
    private profile: string,
  ) {
    ws.addEventListener("message", (e) => {
      const m = JSON.parse(String(e.data)) as Message
      if (m.id && this.pending.has(m.id)) {
        this.pending.get(m.id)!(m)
        this.pending.delete(m.id)
      } else this.listeners.forEach((f) => f(m))
    })
  }

  static async start(): Promise<Chrome> {
    const path = process.env.CHROME_PATH ?? CHROME_PATHS[process.platform]
    if (!path) throw new Error(`no Chrome for ${process.platform}: set CHROME_PATH`)
    const profile = mkdtempSync(join(tmpdir(), "serv-site-browser-"))
    const child = spawn(path, ["--headless=new", "--hide-scrollbars", "--use-mock-keychain", "--password-store=basic", HOVER_DEVICE, `--user-data-dir=${profile}`, "--remote-debugging-port=0", "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--mute-audio", "about:blank"], { stdio: "ignore" })
    let port = 0
    for (let i = 0; i < 300 && !port; i++) {
      await new Promise((r) => setTimeout(r, 100))
      try {
        port = parseInt(readFileSync(join(profile, "DevToolsActivePort"), "utf8"), 10) || 0
      } catch {
        // Chrome has not written the file yet
      }
    }
    if (!port) throw new Error("Chrome did not open its debugging port")
    const version = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()) as { webSocketDebuggerUrl: string }
    const ws = new WebSocket(version.webSocketDebuggerUrl)
    await new Promise((r) => ws.addEventListener("open", r, { once: true }))
    return new Chrome(ws, child, profile)
  }

  send<T>(method: string, params: Record<string, unknown> = {}, sessionId?: string): Promise<T> {
    return new Promise((resolve, reject) => {
      const id = ++this.id
      const what = method === "Runtime.evaluate" ? `${method} of ${String(params.expression).slice(0, 80)}` : method
      const timer = setTimeout(() => {
        this.pending.delete(id)
        reject(new Error(`${what}: no answer from Chrome in ${ANSWER_MS / 1000} s`))
      }, ANSWER_MS)
      this.pending.set(id, (m) => {
        clearTimeout(timer)
        if (m.error) reject(new Error(`${method}: ${m.error.message}`))
        else resolve(m.result as T)
      })
      this.ws.send(JSON.stringify({ id, method, params, sessionId }))
    })
  }

  /** Opens `url` at a width and a theme, with reduced motion unless `motion` is set, and waits for the load and the fonts. */
  async open(url: string, view: View): Promise<Tab> {
    const { targetId } = await this.send<{ targetId: string }>("Target.createTarget", { url: "about:blank" })
    const { sessionId } = await this.send<{ sessionId: string }>("Target.attachToTarget", { targetId, flatten: true })
    const tab = new Tab(this, sessionId, targetId)
    await tab.send("Page.enable")
    // The tab in front: Chrome may hold back the animation frames of a tab it counts as hidden, and a test that waits
    // for a frame (art-lines.e2e.ts) then waits for good.
    await tab.send("Page.bringToFront")
    await tab.send("Emulation.setDeviceMetricsOverride", { width: view.width, height: view.height ?? (view.width < 600 ? 844 : 900), deviceScaleFactor: view.scale ?? 1, mobile: view.width < 600 })
    await tab.send("Emulation.setEmulatedMedia", {
      features: [
        { name: "prefers-color-scheme", value: view.theme },
        { name: "prefers-reduced-motion", value: view.motion ? "no-preference" : "reduce" },
      ],
    })
    const loaded = new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.listeners.delete(f)
        reject(new Error(`${url} at ${view.width} px, ${view.theme}: no load event in ${LOAD_MS / 1000} s`))
      }, LOAD_MS)
      const f = (m: Message) => {
        if (m.sessionId === sessionId && m.method === "Page.loadEventFired") {
          clearTimeout(timer)
          this.listeners.delete(f)
          resolve()
        }
      }
      this.listeners.add(f)
    })
    // Each tab starts as a new visitor: the site stores the reader's language in a cookie (middleware.ts), and a
    // cookie left by an earlier tab on /id would send / to /id.
    await tab.send("Network.clearBrowserCookies")
    await tab.send("Page.navigate", { url })
    await loaded
    await tab.ev("document.fonts.ready.then(() => 1)")
    return tab
  }

  async stop() {
    this.ws.close()
    this.child.kill()
    await new Promise((r) => setTimeout(r, 200))
    rmSync(this.profile, { recursive: true, force: true, maxRetries: 5 })
  }
}
