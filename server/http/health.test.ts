// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import health from "../../api/v1/health.js";
import { checkDatabaseConnection } from "../db/client.js";
import { AppError, toErrorBody } from "./errors.js";
import { getHealthResponse } from "./health.js";

vi.mock("../db/client.js", () => ({ checkDatabaseConnection: vi.fn() }));
vi.mock("../logging/logger.js");

describe("health response", () => {
  it("returns JSON and hides database details through the Vercel fetch handler", async () => {
    const url = "https://example.test/api/v1/health";
    vi.mocked(checkDatabaseConnection).mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("private"));
    const success = await health.fetch(new Request(url));
    expect(success.status).toBe(200);
    expect(await success.json()).toEqual({ data: { status: "ok" }, meta: { requestId: expect.any(String) } });

    const failure = await health.fetch(new Request(url));
    expect(failure.status).toBe(503);
    expect(await failure.json()).toEqual({
      error: { code: "SERVICE_UNAVAILABLE", message: "Database is unavailable", requestId: expect.any(String) },
    });
  });

  it("returns a versioned success payload when the database is reachable", async () => {
    await expect(getHealthResponse(async () => undefined, "request-1")).resolves.toEqual({
      data: { status: "ok" },
      meta: { requestId: "request-1" },
    });
  });

  it("returns a sanitized service error when the database is unavailable", async () => {
    await expect(getHealthResponse(async () => Promise.reject(new Error("secret connection detail")), "request-2"))
      .rejects.toEqual(new AppError("SERVICE_UNAVAILABLE", "Database is unavailable", 503));
  });

  it("formats application errors using the shared API error contract", () => {
    expect(toErrorBody(new AppError("VALIDATION_ERROR", "Invalid request", 400), "request-3")).toEqual({
      error: { code: "VALIDATION_ERROR", message: "Invalid request", requestId: "request-3" },
    });
  });
});
