import { file } from "elysia";
import logger from "./logger";
import { join } from "node:path";
import { ErrorCode } from "./response";
import { AppError } from "./app-error";
import { randomInt } from "node:crypto";

// fromat tanggal: "2024-05-21"
const date = (): string => new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
}).format(new Date()).replaceAll("-", ""); 

// fileName generator
const nameGenerate = (prefix: string, file: any) => {
  const uid = randomInt(100_000_000, 1_000_000_000);
  const ext = file.name.split(".").pop();

  return `${prefix}_${uid}_${date()}.${ext}`;
};

const notFound = (file: string) => new AppError(ErrorCode.NOT_FOUND, `File "${file}" tidak ditemukan`);

// Upload File
export const uploadsFile = async ( folder: string, prefix: string, file: any, ) => {
  const filename = nameGenerate(prefix, file);
  const path = join(import.meta.dir, `../../public/${folder}`);

  await Bun.write(`${path}/${filename}`, file);

  return { fileName: filename, url: `/public/${folder}/${filename}` };
};

// Delete File
export const deleteFile = async (prefix: string, fileName: string) => {
  const path = join(import.meta.dir, `../../public/${prefix}/${fileName}`);
  if (!(await Bun.file(path).exists())) throw notFound(fileName);

  await Bun.file(path).delete();

  logger.info(`berhasil menghapus file "${fileName}" di "${path}/${fileName}"`);
};

export const updateFile = async (file: File, prefix: string, oldFileName: string ): Promise<string> => {
  let fileName: string;

  try {
    ({ fileName } = await uploadsFile(prefix, prefix, file));
  } 
  catch (error) {
    logger.error(`Gagal upload ${prefix}`, { error: String(error) });
    throw new AppError(ErrorCode.INTERNAL_SERVER_ERROR, `Gagal memperbarui ${prefix}`);
  }

  // file lama baru dihapus setelah database berhasil diperbarui
  await deleteFile(prefix, oldFileName).catch((e) => logger.warn(String(e)));

  return fileName;
};

export const serveFile = async (prefix: string, fileName: string) => {
  const path = join(import.meta.dir, `../../public/${prefix}/${fileName}`);

  if (!(await Bun.file(path).exists())) throw notFound(fileName);

  return file(path);
};
