import { Elysia } from "elysia";
import mongoose from "mongoose";
import { AppError } from "../utils/app-error";
import logger from "../utils/logger";
import response, { ErrorCode } from "../utils/response";

export const errorHandler = new Elysia({ name: "error-handler" }).onError(
  { as: "global" },
  ({ error, code }) => {
    if (error instanceof AppError) return response.error(error.code, error.message);
    if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
      return response.error(ErrorCode.VALIDATION_ERROR, error.message);
    }
    if ((error as { code?: number }).code === 11000) return response.error(ErrorCode.CONFLICT);
    // validasi input & route tidak ditemukan tetap ditangani Elysia
    if (code === "VALIDATION" || code === "NOT_FOUND" || code === "PARSE") return;

    logger.error(String(error));
    return response.error(ErrorCode.INTERNAL_SERVER_ERROR);
  },
);
