import { randomUUID } from "node:crypto";
import { z } from "zod";
import { logError, logRequest } from "../logging/logger.js";
import { AppError, toErrorBody } from "./errors.js";

type GetContext = {
  requestId: string;
  param: (name: string) => string;
  query: (name: string) => string | undefined;
};

type GetResult = { data: unknown; meta: Record<string, unknown> };

function routeValue(value: string | undefined, name: string): string {
  if (!value) throw new AppError("VALIDATION_ERROR", `Missing route parameter ${name}`, 400);
  try {
    return decodeURIComponent(value);
  } catch {
    throw new AppError("VALIDATION_ERROR", `Invalid route parameter ${name}`, 400);
  }
}

export function createGetHandler(endpoint: string, resolve: (context: GetContext) => Promise<GetResult>) {
  const route = new URLPattern({ pathname: `${endpoint}{/}?` });

  return {
    async fetch(request: Request): Promise<Response> {
      const requestId = randomUUID();
      const startedAt = performance.now();
      const logContext = (status: number) => ({ requestId, endpoint, status, latencyMs: performance.now() - startedAt });

      if (request.method !== "GET") {
        const error = new AppError("METHOD_NOT_ALLOWED", "Method not allowed", 405);
        logRequest(logContext(error.status));
        return Response.json(toErrorBody(error, requestId), { status: error.status, headers: { Allow: "GET" } });
      }

      try {
        const match = route.exec(request.url);
        if (!match) throw new AppError("NOT_FOUND", "Route not found", 404);
        const { searchParams } = new URL(request.url);
        const result = await resolve({
          requestId,
          param: (name) => routeValue(match.pathname.groups[name], name),
          query(name) {
            const values = searchParams.getAll(name);
            if (values.length > 1) throw new AppError("VALIDATION_ERROR", `Query parameter ${name} must not be repeated`, 400);
            return values[0];
          },
        });
        const response = Response.json({ data: result.data, meta: { ...result.meta, requestId } });
        logRequest(logContext(response.status));
        return response;
      } catch (error) {
        const failure = error instanceof z.ZodError ? new AppError("VALIDATION_ERROR", "Invalid request", 400) : error;
        const status = failure instanceof AppError ? failure.status : 500;
        const body = toErrorBody(failure, requestId);
        logError({ ...logContext(status), errorCode: body.error.code });
        return Response.json(body, { status });
      }
    },
  };
}
