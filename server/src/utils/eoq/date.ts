import { AppError } from "../app-error";
import { response, ErrorCode } from "../response";

// Input "YYYY-MM-DD" dibaca sebagai tanggal WIB
function parse(date: string, time: string) {
  const value = new Date(`${date}T${time}+07:00`);
  const valid =
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(value.getTime()) &&
    // tolak tanggal seperti 2026-02-30
    new Date(value.getTime() + 7 * 3_600_000).toISOString().startsWith(date);

  if (!valid) throw new AppError(ErrorCode.BAD_REQUEST, `Tanggal tidak valid: ${date}`);
  return value;
}

export const startOfDay = (date: string) => parse(date, "00:00:00.000");
export const endOfDay = (date: string) => parse(date, "23:59:59.999");

export function dateRange(from?: string, to?: string) {
  if (!from && !to) return undefined;
  return {
    ...(from && { $gte: startOfDay(from) }),
    ...(to && { $lte: endOfDay(to) }),
  };
}
