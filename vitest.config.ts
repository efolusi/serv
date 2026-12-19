import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    include: ["**/*.test.ts"],
    // serv-cli is the command line, checked out by CI at the commit the page names; the site
    // tests read its Go source and must never run anything that is in it.
    // .scratch holds throwaway copies and the headless runs of a session; git ignores it.
    exclude: ["**/node_modules/**", "**/.next/**", "**/.open-next/**", "serv-cli/**", ".scratch/**"],
    environment: "node",
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
})
