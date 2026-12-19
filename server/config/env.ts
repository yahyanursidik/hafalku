import { z } from "zod";
import { DatabaseUnavailable } from "../http/errors.js";

const postgresUrl = z.string().trim().refine((value) => {
  const url = URL.parse(value);
  return Boolean(url && ["postgres:", "postgresql:"].includes(url.protocol)
    && url.hostname && url.username && url.pathname.length > 1);
});

const envSchema = z.object({
  DATABASE_URL: postgresUrl,
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

const objectStorageEnvSchema = z.object({
  S3_ENDPOINT: z.url(),
  S3_REGION: z.string().min(1),
  S3_ACCESS_KEY_ID: z.string().min(1),
  S3_SECRET_ACCESS_KEY: z.string().min(1),
  S3_BUCKET: z.string().min(1),
  S3_PUBLIC_BASE_URL: z.url(),
});

export type AppEnv = z.infer<typeof envSchema>;

export function loadEnv(input: NodeJS.ProcessEnv = process.env): AppEnv {
  return envSchema.parse(input);
}

// Only the read API accepts integration aliases. Imports and migrations require an explicit target.
const apiDatabaseKeys = [
  "DATABASE_URL", "HAFALKU_DATABASE_URL", "NEON_DATABASE_URL", "POSTGRES_URL",
  "DATABASE_URL_UNPOOLED", "POSTGRES_URL_NON_POOLING",
] as const;

export function loadApiDatabaseUrl(input: NodeJS.ProcessEnv = process.env): string {
  const value = apiDatabaseKeys.map((key) => input[key]?.trim()).find(Boolean);
  if (!value) throw new DatabaseUnavailable("DATABASE_NOT_CONFIGURED");
  const parsed = postgresUrl.safeParse(value.replace(/^(["'])(.*)\1$/, "$2"));
  if (!parsed.success) throw new DatabaseUnavailable("DATABASE_CONFIG_INVALID");
  return parsed.data;
}

export type ObjectStorageEnv = z.infer<typeof objectStorageEnvSchema>;

export function loadObjectStorageEnv(input: NodeJS.ProcessEnv = process.env): ObjectStorageEnv {
  return objectStorageEnvSchema.parse(input);
}
