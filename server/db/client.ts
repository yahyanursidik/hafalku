import { neon, NeonDbError, type NeonQueryFunction } from "@neondatabase/serverless";
import { loadApiDatabaseUrl, loadEnv } from "../config/env.js";
import { DatabaseUnavailable } from "../http/errors.js";

export function getSqlConnection() {
  return neon(loadEnv().DATABASE_URL);
}

let apiConnection: NeonQueryFunction<false, false> | undefined;

function getApiConnection() {
  if (apiConnection) return apiConnection;
  const url = loadApiDatabaseUrl();
  try {
    apiConnection = neon(url, { readOnly: true });
    return apiConnection;
  } catch {
    throw new DatabaseUnavailable("DATABASE_CONFIG_INVALID");
  }
}

export async function readSql(parts: TemplateStringsArray, ...params: unknown[]) {
  const connection = getApiConnection();
  try {
    return await connection(parts, ...params);
  } catch (error) {
    if (error instanceof NeonDbError && (!error.code || /^(08|28|3D|53|57P0)/.test(error.code))) {
      throw new DatabaseUnavailable();
    }
    throw error;
  }
}

export async function checkDatabaseConnection(): Promise<void> {
  const [row] = await readSql`select 1 as ready`;
  if (row?.ready !== 1) throw new DatabaseUnavailable();
}
