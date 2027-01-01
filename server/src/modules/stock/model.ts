import { t } from "elysia";
import { MOVEMENT_TYPES, OUT_REASONS } from "../../collections";

const objectId = "^[0-9a-fA-F]{24}$";

const occurredAt = t.Optional(
  t.Date({
    description: "Tanggal transaksi, otomatis waktu sekarang jika dikosongkan",
    examples: ["2026-12-31T10:00:00+07:00"],
    error: "occurredAt: format tanggal tidak valid.",
  }),
);

const reason = t.UnionEnum(OUT_REASONS, {
  description: "Alasan barang keluar",
  examples: ["DEMAND"],
  error: `reason: hanya menerima ${OUT_REASONS.join(", ")}.`,
});

const stockIn = t.Object({
  product: t.String({
    pattern: objectId,
    description: "ID barang (ObjectId)",
    examples: ["665f1a2b3c4d5e6f7a8b9c03"],
    error: "product: wajib diisi dengan ID barang yang valid.",
  }),
  quantity: t.Number({
    minimum: 1,
    description: "Jumlah barang masuk, dalam satuan barang",
    examples: [100],
    error: "quantity: harus berupa bilangan bulat minimal 1.",
  }),
  referenceNumber: t.String({
    minLength: 1,
    maxLength: 50,
    description: "Nomor referensi, misalnya nomor faktur atau surat jalan",
    examples: ["INV-2027-001"],
    error: "referenceNumber: wajib diisi, maksimal 50 karakter.",
  }),
  note: t.Optional(
    t.String({
      maxLength: 255,
      description: "Catatan tambahan",
      examples: ["Pengiriman lengkap, kondisi baik"],
      error: "note: harus berupa teks, maksimal 255 karakter.",
    }),
  ),
  supplier: t.Optional(
    t.String({
      pattern: objectId,
      description: "ID pemasok (ObjectId), opsional",
      examples: ["665f1a2b3c4d5e6f7a8b9c02"],
      error: "supplier: harus berupa ID pemasok yang valid.",
    }),
  ),
  occurredAt,
});

const stockOut = t.Object({
  product: t.String({
    pattern: objectId,
    description: "ID barang (ObjectId)",
    examples: ["665f1a2b3c4d5e6f7a8b9c03"],
    error: "product: wajib diisi dengan ID barang yang valid.",
  }),
  quantity: t.Number({
    minimum: 1,
    description: "Jumlah barang masuk, dalam satuan barang",
    examples: [100],
    error: "quantity: harus berupa bilangan bulat minimal 1.",
  }),
  referenceNumber: t.String({
    minLength: 1,
    maxLength: 50,
    description: "Nomor referensi, misalnya nomor faktur atau surat jalan",
    examples: ["INV-2027-001"],
    error: "referenceNumber: wajib diisi, maksimal 50 karakter.",
  }),
  note: t.Optional(
    t.String({
      maxLength: 255,
      description: "Catatan tambahan",
      examples: ["Pengiriman lengkap, kondisi baik"],
      error: "note: harus berupa teks, maksimal 255 karakter.",
    }),
  ),
  supplier: t.Optional(
    t.String({
      pattern: objectId,
      description: "ID pemasok (ObjectId), opsional",
      examples: ["665f1a2b3c4d5e6f7a8b9c02"],
      error: "supplier: harus berupa ID pemasok yang valid.",
    }),
  ),
  reason,
  occurredAt,
});

export const stockModel = {
  stockIn,
  stockOut,
  note: t.String({
    maxLength: 255,
    description: "Catatan Koreksi",
    examples: ["Barang rusak."],
    error: "note: Alasan koreksi wajib diisi.",
  }),
  params: t.Object({
    id: t.String({
      minLength: 1,
      pattern: objectId,
      description: "ID (ObjectId)",
      examples: ["665f1a2b3c4d5e6f7a8b9c03"],
      error: "id: wajib diisi.",
    }),
  }),
  query: t.Object({
    product: t.String({
      pattern: "^[0-9a-fA-F]{24}$",
      description: "Filter berdasarkan ID barang",
      examples: ["665f1a2b3c4d5e6f7a8b9c03"],
      error: "product: harus berupa ID barang yang valid.",
    }),
    type: t.UnionEnum(MOVEMENT_TYPES, {
      description: "Filter berdasarkan jenis pergerakan stok",
      examples: ["IN"],
      error: `type: hanya menerima ${MOVEMENT_TYPES.join(", ")}.`,
    }),
    from: t.String({
      format: "date",
      description: "Tanggal awal transaksi (YYYY-MM-DD)",
      examples: ["2027-01-01"],
      error: "from: gunakan format YYYY-MM-DD.",
    }),
    to: t.String({
      format: "date",
      description: "Tanggal akhir transaksi (YYYY-MM-DD)",
      examples: ["2027-01-31"],
      error: "to: gunakan format YYYY-MM-DD.",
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
  }),
};

const tags = ["Stock"];
const security = [{ bearerAuth: [] }];

export const stockDetail = {
  stockIn: {
    tags,
    security,
    summary: "Barang Masuk",
    description:
      "Endpoint untuk mencatat barang masuk. Stok barang bertambah dan tercatat di riwayat pergerakan stok.",
  },
  stockOut: {
    tags,
    security,
    summary: "Barang Keluar",
    description:
      "Endpoint untuk mencatat barang keluar beserta alasannya. Stok barang berkurang dan tidak boleh menjadi negatif.",
  },
  reverseMovement: {
    tags,
    security,
    summary: "Revert Stok",
    description:
      "Endpoint untuk membatalkan transaksi stok berdasarkan id dengan membuat transaksi kebalikannya. Riwayat asli tidak dihapus.",
  },
  list: {
    tags,
    security,
    summary: "Riwayat Stok",
    description:
      "Endpoint untuk mengambil riwayat pergerakan stok dengan pagination dan filter.",
  },
};
