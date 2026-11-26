// Cloudflare Workers config for the static site. Deploy with: npm run deploy
// The site is served as an assets-only Worker (no server code) from ./dist,
// which tools/build-dist.mjs fills with only the public files.
import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "bravr-amsterdam",
    compatibilityDate: "2026-11-26",
    // Served on the bravr.io domain only (no workers.dev address)
    workersDev: false,
    domains: ["bravr.io", "www.bravr.io"],
    assets: {
      // /about serves about.html; unknown paths get 404.html
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
  },
});
