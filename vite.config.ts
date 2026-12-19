import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { sitePlugin } from "./build/sitePlugin.ts";

export default defineConfig({
  plugins: [react(), sitePlugin()],
  build: {
    target: ["chrome107", "edge107", "firefox104", "safari16"],
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: "juz-amma", test: /\/quran\/fixtures\/juz-amma\..*\.json$/ }],
        },
      },
    },
  },
});
