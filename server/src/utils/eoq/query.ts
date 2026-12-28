import { isValidObjectId } from "mongoose";
import { AppError } from "../app-error";
import { ErrorCode } from "../response";

export interface PageQuery {
  page?: number;
  limit?: number;
}

export const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function assertId(id: string, label = "ID") {
  if (!isValidObjectId(id)) {
    throw new AppError(ErrorCode.BAD_REQUEST, `${label} tidak valid`);
  }
}

// Halaman yang melebihi total diarahkan ke halaman terakhir
export function paginate(total: number, { page = 1, limit = 10 }: PageQuery) {
  const safeLimit = Math.min(Math.max(Math.trunc(limit) || 10, 1), 100);
  const totalPages = Math.max(Math.ceil(total / safeLimit), 1);
  const safePage = Math.min(Math.max(Math.trunc(page) || 1, 1), totalPages);

  return {
    skip: (safePage - 1) * safeLimit,
    meta: { page: safePage, limit: safeLimit, total, totalPages },
  };
}
