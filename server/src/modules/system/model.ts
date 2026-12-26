import { t } from "elysia";

export const statusModel = {
  detail: {
    tags: ["Sistem"],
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
    tags: ["Sistem"],
    summary: "Ambil File",
    description: "Endpoint untuk ambil file (wajib login)",
    security: [{ bearerAuth: [] }],
  },
};
