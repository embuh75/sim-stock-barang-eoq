/**
 * Response Utility
 *
 * Standardized API response builder for success and error responses.
 * Ensures consistent response format across all endpoints.
 */

export enum ErrorCode {
  VALIDATION_ERROR = "VALIDATION_ERROR",
  NOT_FOUND = "NOT_FOUND",
  UNAUTHORIZED = "UNAUTHORIZED",
  FORBIDDEN = "FORBIDDEN",
  CONFLICT = "CONFLICT",
  INTERNAL_SERVER_ERROR = "INTERNAL_SERVER_ERROR",
  BAD_REQUEST = "BAD_REQUEST",
  UNPROCESSABLE_ENTITY = "UNPROCESSABLE_ENTITY",
}

interface ResponseMetaPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface SuccessResponse<T> {
  success: true;
  message: string;
  data: T;
}

interface ListResponse<T> extends SuccessResponse<T[]> {
  meta: {
    pagination: ResponseMetaPagination;
  };
}

interface ErrorResponse {
  success: false;
  message: string;
  error: {
    code: ErrorCode;
    details?: string | Record<string, any>;
  };
}

/**
 * Map error code to HTTP status and Indonesian message
 */
function getErrorConfig(
  code: ErrorCode,
  customMessage?: string
): { status: number; message: string } {
  const messages: Record<ErrorCode, string> = {
    [ErrorCode.VALIDATION_ERROR]: "Data yang dikirimkan tidak valid",
    [ErrorCode.NOT_FOUND]: "Data tidak ditemukan",
    [ErrorCode.UNAUTHORIZED]: "Anda belum login atau session telah berakhir",
    [ErrorCode.FORBIDDEN]: "Anda tidak memiliki akses ke resource ini",
    [ErrorCode.CONFLICT]: "Data sudah ada atau terjadi konflik",
    [ErrorCode.INTERNAL_SERVER_ERROR]: "Terjadi kesalahan pada server",
    [ErrorCode.BAD_REQUEST]: "Permintaan tidak valid",
    [ErrorCode.UNPROCESSABLE_ENTITY]: "Data tidak dapat diproses",
  };

  const statusMap: Record<ErrorCode, number> = {
    [ErrorCode.VALIDATION_ERROR]: 400,
    [ErrorCode.NOT_FOUND]: 404,
    [ErrorCode.UNAUTHORIZED]: 401,
    [ErrorCode.FORBIDDEN]: 403,
    [ErrorCode.CONFLICT]: 409,
    [ErrorCode.INTERNAL_SERVER_ERROR]: 500,
    [ErrorCode.BAD_REQUEST]: 400,
    [ErrorCode.UNPROCESSABLE_ENTITY]: 422,
  };

  return {
    status: statusMap[code],
    message: customMessage || messages[code],
  };
}

/**
 * Build a success response
 * @param data Response data payload
 * @param message Optional success message (default: "Berhasil")
 * @param statusCode HTTP status code (default: 200)
 */
export function success<T>(
  data: T,
  message: string = "Berhasil",
  statusCode: number = 200
): Response {
  const payload: SuccessResponse<T> = {
    success: true,
    message,
    data,
  };

  return new Response(JSON.stringify(payload), {
    status: statusCode,
    headers: { "content-type": "application/json" },
  });
}

/**
 * Build a list response with pagination metadata
 * @param data Array of items
 * @param pagination Pagination info { page, limit, total, totalPages }
 * @param message Optional success message (default: "Data ditemukan")
 * @param statusCode HTTP status code (default: 200)
 */
export function list<T>(
  data: T[],
  pagination: ResponseMetaPagination,
  message: string = "Data ditemukan",
  statusCode: number = 200
): Response {
  const payload: ListResponse<T> = {
    success: true,
    message,
    data,
    meta: {
      pagination,
    },
  };

  return new Response(JSON.stringify(payload), {
    status: statusCode,
    headers: { "content-type": "application/json" },
  });
}

/**
 * Build an error response
 * @param code Error code enum
 * @param customMessage Optional custom error message (uses default if not provided)
 * @param details Optional error details (validation errors, nested info, etc.)
 */
export function error(
  code: ErrorCode,
  customMessage?: string,
  details?: string | Record<string, any>
): Response {
  const { status, message } = getErrorConfig(code, customMessage);

  const payload: ErrorResponse = {
    success: false,
    message,
    error: {
      code,
      ...(details && { details }),
    },
  };

  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export const response = {
  success,
  list,
  error,
};

export default response;
