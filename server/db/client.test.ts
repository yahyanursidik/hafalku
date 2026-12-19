import { neonConfig } from "@neondatabase/serverless";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadApiDatabaseUrl, loadEnv } from "../config/env.js";
import health from "../../api/v1/health.js";
import surahs from "../../api/v1/quran/surahs/index.js";
import surah from "../../api/v1/quran/surahs/[number].js";

vi.mock("../logging/logger.js");

const testUrl = "postgresql://example:private@ep-test.neon.tech/learning?sslmode=require";
const request = (path: string) => new Request("https://example.test/api/v1/" + path);

describe("database environment", () => {
  it.each(["POSTGRES_URL", "NEON_DATABASE_URL", "HAFALKU_DATABASE_URL", "DATABASE_URL_UNPOOLED", "POSTGRES_URL_NON_POOLING"])(
    "reads %s when DATABASE_URL is blank, without using it for imports", (key) => {
      const env = { DATABASE_URL: " ", [key]: testUrl };
      expect(loadApiDatabaseUrl(env)).toBe(testUrl);
      expect(() => loadEnv(env)).toThrow();
    },
  );

  it("honors an explicit URL with whitespace or copied quotes independently of log settings", () => {
    expect(loadApiDatabaseUrl({ DATABASE_URL: ' "' + testUrl + '"\n', LOG_LEVEL: "INFO", POSTGRES_URL: "ignored" })).toBe(testUrl);
  });

  it.each(["broken", "https://example.test/secret", "postgresql://user:private@host/"])(
    "rejects invalid configuration instead of silently reading a different database", (value) => {
      expect(() => loadApiDatabaseUrl({ DATABASE_URL: value, POSTGRES_URL: testUrl }))
        .toThrow(expect.objectContaining({ code: "DATABASE_CONFIG_INVALID", status: 503 }));
    },
  );
});

describe("database checks through the API", () => {
  const originalFetch = neonConfig.fetchFunction;
  const fetchSql = vi.fn();

  beforeEach(() => {
    vi.stubEnv("DATABASE_URL", undefined);
    vi.stubEnv("NEON_DATABASE_URL", undefined);
    vi.stubEnv("HAFALKU_DATABASE_URL", undefined);
    vi.stubEnv("POSTGRES_URL", undefined);
    vi.stubEnv("POSTGRES_URL_NON_POOLING", undefined);
    vi.stubEnv("DATABASE_URL_UNPOOLED", undefined);
    neonConfig.fetchFunction = fetchSql;
  });

  afterEach(() => {
    neonConfig.fetchFunction = originalFetch;
    vi.unstubAllEnvs();
  });

  it("validates the request first, then reports missing server configuration consistently", async () => {
    expect((await surah.fetch(request("quran/surahs/115"))).status).toBe(400);
    expect((await surahs.fetch(request("quran/surahs?limit=0"))).status).toBe(400);
    for (const response of [await health.fetch(request("health")), await surahs.fetch(request("quran/surahs"))]) {
      expect(response.status).toBe(503);
      expect(await response.json()).toMatchObject({ error: { code: "DATABASE_NOT_CONFIGURED" } });
    }
    expect(fetchSql).not.toHaveBeenCalled();
  });

  it("does not return the database URL in a configuration error", async () => {
    vi.stubEnv("DATABASE_URL", "https://user:private@example.test/db");
    const response = await surah.fetch(request("quran/surahs/112"));
    expect(response.status).toBe(503);
    const body = await response.text();
    expect(body).toContain("DATABASE_CONFIG_INVALID");
    expect(body).not.toContain("private");
    expect(fetchSql).not.toHaveBeenCalled();
  });

  it("uses the Neon driver, verifies the result, and recovers after a network failure", async () => {
    vi.stubEnv("POSTGRES_URL", testUrl);
    const result = (ready: string) => Response.json({
      fields: [{ name: "ready", dataTypeID: 23 }], rows: [[ready]], rowCount: 1, command: "SELECT",
    });
    fetchSql.mockRejectedValueOnce(new Error("private"))
      .mockResolvedValueOnce(result("0")).mockResolvedValueOnce(result("1"));
    const unavailable = await surahs.fetch(request("quran/surahs"));
    expect(unavailable.status).toBe(503);
    expect(await unavailable.text()).not.toContain("private");
    expect((await health.fetch(request("health"))).status).toBe(503);
    const healthy = await health.fetch(request("health"));
    expect(healthy.status).toBe(200);
    expect(JSON.parse(fetchSql.mock.calls[2][1].body)).toMatchObject({ query: "select 1 as ready", params: [] });
  });
});
