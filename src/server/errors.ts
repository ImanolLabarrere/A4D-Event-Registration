export type MappedError = {
  status: number;
  code: string;
  message: string;
};

const TRANSIENT_PRISMA_CODES = new Set([
  "P1001", // Can't reach database server
  "P1002", // Database server timed out
  "P1008", // Operations timed out
  "P1017", // Server has closed the connection
  "P2024", // Timed out fetching a new connection from the connection pool (DEF-02)
  "P2028", // Transaction API error
]);

/**
 * Maps unhandled errors forwarded to Express error middleware into uniform D-08 responses,
 * converting Prisma connection/pool timeouts to 503 (DEF-02) and stripping internal details (NFR-07).
 */
export function mapUnhandledError(err: unknown): MappedError {
  const e = err as { status?: unknown; code?: unknown; name?: unknown; type?: unknown; message?: unknown } | null;

  if (e && (e.type === "entity.parse.failed" || (e instanceof SyntaxError && e.status === 400))) {
    return {
      status: 400,
      code: "INVALID_JSON",
      message: "Malformed JSON request body.",
    };
  }

  if (
    e &&
    ((typeof e.code === "string" && TRANSIENT_PRISMA_CODES.has(e.code)) ||
      e.name === "PrismaClientInitializationError")
  ) {
    return {
      status: 503,
      code: "SERVICE_UNAVAILABLE",
      message: "Service temporarily unavailable.",
    };
  }

  if (e && typeof e.status === "number" && e.status >= 400 && e.status < 500) {
    return {
      status: e.status,
      code: typeof e.code === "string" ? e.code : "BAD_REQUEST",
      message: typeof e.message === "string" ? e.message : "Request could not be processed.",
    };
  }

  return {
    status: 500,
    code: "INTERNAL_ERROR",
    message: "An unexpected error occurred.",
  };
}
