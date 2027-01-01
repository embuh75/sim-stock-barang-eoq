import { t } from "elysia";

const objectId = "^[0-9a-fA-F]{24}$";

const create = t.Object({
  product: t.String({
    pattern: objectId,
    description: "ID barang (ObjectId)",
    examples: ["665f1a2b3c4d5e6f7a8b9c03"],
    error: "product: wajib diisi dengan ID barang yang valid.",
  }),
  periodStart: t.String({
    format: "date",
    description: "Tanggal awal periode perhitungan (YYYY-MM-DD)",
    examples: ["2026-01-01"],
    error: "periodStart: wajib diisi dengan format YYYY-MM-DD.",
  }),
  periodEnd: t.String({
    format: "date",
    description: "Tanggal akhir periode perhitungan, inklusif (YYYY-MM-DD)",
    examples: ["2026-12-31"],
    error: "periodEnd: wajib diisi dengan format YYYY-MM-DD.",
  }),
  manualDemand: t.Optional(
    t.Integer({
      minimum: 1,
      description:
        "Permintaan selama periode, otomatis dari barang keluar jika dikosongkan",
      examples: [1000],
      error: "manualDemand: harus berupa bilangan bulat minimal 1.",
    }),
  ),
});

const list = t.Object({
  product: t.String({
    pattern: objectId,
    description: "ID barang (ObjectId)",
    examples: ["665f1a2b3c4d5e6f7a8b9c03"],
    error: "product: wajib diisi dengan ID barang yang valid.",
  }),
  page: t.Number({
    minimum: 1,
    default: 1,
    description: "Nomor halaman",
    error: "page: harus berupa angka minimal 1.",
  }),
  limit: t.Number({
    minimum: 1,
    maximum: 100,
    default: 10,
    description: "Jumlah data per halaman",
    error: "limit: harus berupa angka 1 sampai 100.",
  }),
});

export const eoqModel = {
  create,
  list: t.Partial(list),
};

const tags = ["EOQ"];
const security = [{ bearerAuth: [] }];

export const eoqDetail = {
  create: {
    tags,
    security,
    summary: "Hitung EOQ",
    description:
      "Endpoint untuk menghitung dan menyimpan EOQ suatu barang pada periode tertentu. Permintaan diambil otomatis dari barang keluar atau diisi manual, lalu disetahunkan.",
  },
  list: {
    tags,
    security,
    summary: "Riwayat Perhitungan EOQ",
    description:
      "Endpoint untuk mengambil daftar hasil perhitungan EOQ dengan pagination dan filter barang.",
  },
};
