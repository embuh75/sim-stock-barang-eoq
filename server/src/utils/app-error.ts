import { ErrorCode } from "./response";

export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const notFound = (what: string) =>
  new AppError(ErrorCode.NOT_FOUND, `${what} tidak ditemukan`);
