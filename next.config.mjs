/**
 * The Content-Security-Policy of the site, one value for every response. It is the policy of the cuwan
 * site on main, word for word (efolusi/cuwan, next.config.ts).
 *
 * Every page is prerendered, so there is no request to mint a nonce for. Next writes its page data
 * into the page as inline scripts (`self.__next_f.push(...)`), and the page sets its theme with one
 * more (lib/theme.ts): those need `'unsafe-inline'` in `script-src`. What that costs is bounded: the
 * site has no sign-in, no input that is written back into a page, no request to an API, and its only
 * cookies hold two public choices, `lang` (middleware.ts) and `efolusi_theme` (Meridian's theme button),
 * so an injected script would have nothing secret to read and nowhere to send it. `script-src-attr 'none'`
 * still refuses inline event handlers, and nothing else is open: no framing, no other origin for
 * scripts, styles, fonts, images or requests, no plugin, no changed base address, no form sent
 * elsewhere.
 *
 * What a page loads, and which directive lets it:
 * - scripts: the chunks under /_next/static (`'self'`), Next's inline data scripts and the theme script (`'unsafe-inline'`);
 * - styles: stylesheets under /_next/static, linked, none inline and no style attribute (`style-src 'self'`);
 * - fonts: woff2 files under /_next/static/media (`font-src 'self'`);
 * - images: the favicon, /icon.svg (`img-src 'self'`); the social cards are only named in <meta>;
 * - requests: none from the page itself; Next fetches page data from the same origin (`connect-src 'self'`).
 *
 * static.cloudflareinsights.com and cloudflareinsights.com belong to Cloudflare Web Analytics, the one
 * analytics the products use (cookieless). If it is switched on, Cloudflare adds its beacon to the HTML
 * and the beacon posts to its own host; both must be allowed or it fills the console with violations.
 * It is not on today.
 *
 * test/next-config.test.ts pins every directive, test/csp.test.ts fails when a page would need more
 * than this allows, and `pnpm run check:build` reads the same policy from a build.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
  "script-src-attr 'none'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ")

/** Sent with every response the Next routing layer answers: pages, static files, the 404, /healthz. */
export const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Older browsers ignore frame-ancestors; this one they read.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
]

/**
 * The release marker /healthz reports: the full commit GitHub Actions builds, or "dev" for any other
 * build. Inlined at build time (`env` below) because a Worker has no process environment of its own.
 */
export function releaseOf(githubSha) {
  return githubSha !== undefined && /^[0-9a-f]{40}$/.test(githubSha) ? githubSha : "dev"
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: false,
  },
  // Remove X-Powered-By to avoid server fingerprinting.
  poweredByHeader: false,
  // GitHub Actions sets GITHUB_SHA in every step, so the deploy build knows the commit it was built
  // from without a change to the workflow; any other build says "dev".
  env: {
    RELEASE_SHA: releaseOf(process.env.GITHUB_SHA),
  },
  // The two languages are two root layouts (app/(en), app/(id)) and there is no
  // layout above them, so a path that matches no route has none to be rendered
  // in. app/global-not-found.tsx is a whole document for that case, prerendered
  // at build time. Next 16 still marks the feature experimental. Without it the
  // 404 is Next's bare page (no <html lang>, no branding); that is not
  // acceptable. test/next-config.test.ts pins the flag and the file. Remove the
  // flag once Next ships it as stable.
  experimental: {
    globalNotFound: true,
    // Meridian 2.13.0 and later: import only the parts a page uses (the site uses Badge).
    optimizePackageImports: ["@efolusi/meridian"],
  },
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }]
  },
}

export default nextConfig
