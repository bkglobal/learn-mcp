import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

// Runs the tests inside the Workers runtime (workerd), with the same
// wrangler.jsonc the Worker deploys with.
export default defineConfig({
  plugins: [
    cloudflareTest({
      // Keep the tests fully offline: no calls to a Cloudflare account.
      remoteBindings: false,
      wrangler: { configPath: "./wrangler.jsonc" },
    }),
  ],
});
