import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    clearMocks: true,
    pool: "threads",
    projects: [
      {
        extends: true,
        test: {
          name: "frontend",
          dir: "src",
          environment: "jsdom",
          setupFiles: ["./src/test/setup.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "backend",
          include: ["{api,server,scripts}/**/*.{test,spec}.{ts,mts}"],
          environment: "node",
        },
      },
    ],
  },
});
