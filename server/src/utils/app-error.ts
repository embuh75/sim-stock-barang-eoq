import Elysia from "elysia";
import logger from "./logger";
import mongoose from "mongoose";
import { ErrorCode, response } from "./response";

export class AppError extends Error {
  constructor(public readonly code: ErrorCode, message: string) {
    super(message);
    this.name = "AppError";
  }
}

export const errorHandler = new Elysia({ name: "error-handler" }).onError({ as: "global" }, ({ error, code }) => {
    if (error instanceof AppError) return response.error(error.code, error.message);

    if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
      return response.error(ErrorCode.VALIDATION_ERROR, error.message);
    }

    const dbError = error as { code?: unknown; keyValue?: Record<string, unknown> };
    if (dbError.code === 11000) {
      const field = Object.keys(dbError.keyValue ?? {})[0] ?? "data";
      return response.error(ErrorCode.CONFLICT, `${field} sudah digunakan`);
    }

    // validasi input & route tidak ditemukan tetap ditangani Elysia
    if (code === "VALIDATION" || code === "NOT_FOUND" || code === "PARSE") return;

    logger.error(String(error));
    return response.error(ErrorCode.INTERNAL_SERVER_ERROR);
  },
);

export const notFound = (what: string) => new AppError(ErrorCode.NOT_FOUND, `${what} tidak ditemukan`);
