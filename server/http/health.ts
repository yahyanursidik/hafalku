import { DatabaseUnavailable } from "./errors.js";

export type HealthResponse = {
  data: { status: "ok" };
  meta: { requestId: string };
};

export async function getHealthResponse(
  checkDatabase: () => Promise<void>,
  requestId: string,
): Promise<HealthResponse> {
  try {
    await checkDatabase();
    return { data: { status: "ok" }, meta: { requestId } };
  } catch (error) {
    if (error instanceof DatabaseUnavailable) throw error;
    throw new DatabaseUnavailable();
  }
}
