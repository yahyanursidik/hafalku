import { checkDatabaseConnection } from "../../server/db/client.js";
import { createGetHandler } from "../../server/http/get.js";
import { getHealthResponse } from "../../server/http/health.js";

export default createGetHandler("/api/v1/health", ({ requestId }) =>
  getHealthResponse(checkDatabaseConnection, requestId),
);
