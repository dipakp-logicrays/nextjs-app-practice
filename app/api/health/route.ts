import { errorResponse, successResponse } from "@/lib/api/response";
import { checkDatabaseHealth } from "@/services/health.service";

/**
 * GET /api/health
 * Reports application and database connectivity status.
 */
export async function GET() {
  try {
    const health = await checkDatabaseHealth();
    return successResponse(health, { status: 200 });
  } catch {
    return errorResponse(
      {
        code: "DATABASE_UNAVAILABLE",
        message: "Database connection check failed",
      },
      503
    );
  }
}
