import { defineConfig } from "@playwright/test";

const baseURL = "http://localhost:3097";

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL,
    locale: "fr-FR",
    contextOptions: { reducedMotion: "reduce" },
  },
  webServer: {
    command: "pnpm start -H localhost -p 3097",
    url: `${baseURL}/fr`,
  },
});
