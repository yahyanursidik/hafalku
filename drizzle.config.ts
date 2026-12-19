import { defineConfig } from "drizzle-kit";
import { loadEnv } from "./server/config/env";

export default defineConfig({
  dialect: "postgresql",
  schema: "./server/db/schema.ts",
  out: "./drizzle",
  dbCredentials: process.env.DATABASE_URL ? { url: loadEnv().DATABASE_URL } : undefined,
});
