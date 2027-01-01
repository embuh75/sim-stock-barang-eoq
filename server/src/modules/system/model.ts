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
  params: t.Object({
    prefix: t.String({
      minLength: 1,
      maxLength: 20,
      error: "prefix harus minimal 1 karakter maksimal 20 karakter",
    }),
    fileName: t.String({
      maxLength: 100,
      error: "maksimal nama file 100 karakter",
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
