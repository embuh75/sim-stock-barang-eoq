import { t } from "elysia";

const tags = ["Sistem"];
const security = [{ bearerAuth: [] }];

export const statusModel = {
  detail: {
    tags,
    summary: "Status API",
    description: "Endpoint untuk cek status",
  },
};

export const getFileModel = {
  query: t.Object({
    prefix: t.UnionEnum(["avatar", "product"], {
      description: "Kategori file",
      examples: ["avatar"],
      error: "prefix: hanya menerima 'avatar' atau 'product'.",
    }),
    fileName: t.String({
      maxLength: 50,
      description: "Nama file beserta ekstensinya",
      examples: ["avatar_485040485_20261225.gif"],
      error: "fileName: format tidak valid, maksimal 50 karakter.",
    }),
  }),
  detail: {
    tags,
    security,
    summary: "Ambil File",
    description: "Endpoint untuk ambil file (wajib login)",
  },
};

export const reportModel = {
  detail: {
    tags,
    security,
    summary: "Laporan EOQ",
    description: "Mengambil data laporan EOQ (wajib login)",
  },
};
