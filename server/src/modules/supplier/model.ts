import { t } from "elysia";

const body = t.Object(
  {
    name: t.String({
      minLength: 1,
      description: "Nama perusahaan atau toko pemasok",
      examples: ["PT Sumber Kertas Nusantara"],
      error: "name: wajib diisi dan berupa teks.",
    }),
    contactName: t.String({
      minLength: 1,
      description: "Nama orang yang bisa dihubungi",
      examples: ["Budi Santoso"],
      error: "contactName: wajib diisi dan berupa teks.",
    }),
    phone: t.String({
      pattern: "^\\+?[0-9]{8,15}$",
      description: "Nomor telepon, 8-15 digit, boleh diawali '+'",
      examples: ["081234567890", "+6281234567890"],
      error: "phone: harus berupa 8-15 digit angka, boleh diawali '+'.",
    }),
    email: t.String({
      format: "email",
      description: "Alamat email pemasok",
      examples: ["supplier@email.com"],
      error: "email: wajib diisi dengan format email yang valid.",
    }),
    address: t.String({
      minLength: 1,
      description: "Alamat lengkap pemasok",
      examples: ["Jl. Industri Raya No. 12, Bekasi"],
      error: "address: wajib diisi dan berupa teks.",
    }),
  },
  { description: "Data pemasok" },
);

export const supplierModel = {
  body,
  body_optional: t.Partial(body, {
    description: "Data pemasok yang ingin diubah, semua field opsional",
  }),
  params: t.Object({
    id: t.String({
      minLength: 1,
      description: "ID pemasok (ObjectId)",
      examples: ["665f1a2b3c4d5e6f7a8b9c02"],
      error: "id: wajib diisi.",
    }),
  }),
  query: t.Object({
    page: t.Optional(
      t.Number({
        minimum: 1,
        default: 1,
        description: "Nomor halaman",
        error: "page: harus berupa angka minimal 1.",
      }),
    ),
    limit: t.Optional(
      t.Number({
        minimum: 1,
        maximum: 100,
        default: 10,
        description: "Jumlah data per halaman",
        error: "limit: harus berupa angka 1 sampai 100.",
      }),
    ),
    search: t.Optional(
      t.String({
        description: "Kata kunci pencarian pemasok",
        error: "search: harus berupa teks.",
      }),
    ),
    isActive: t.Optional(
      t.BooleanString({
        default: true,
        description: "Filter berdasarkan status aktif",
        error: "isActive: hanya menerima true atau false.",
      }),
    ),
  }),
};

const tags = ["Supplier"];
const security = [{ bearerAuth: [] }];
export const supplierDetail = {
  create: {
    tags,
    security,
    summary: "Tambah Pemasok",
    description: "Endpoint untuk menambahkan data pemasok baru.",
  },
  list: {
    tags,
    security,
    summary: "List Pemasok",
    description:
      "Endpoint untuk mengambil daftar pemasok dengan pagination, pencarian, dan filter status aktif.",
  },
  get: {
    tags,
    security,
    summary: "Ambil Pemasok",
    description: "Endpoint untuk mengambil detail pemasok berdasarkan id.",
  },
  update: {
    tags,
    security,
    summary: "Perbarui Pemasok",
    description: "Endpoint untuk mengubah data pemasok berdasarkan id.",
  },
  delete: {
    tags,
    security,
    summary: "Hapus Pemasok",
    description: "Endpoint untuk menonaktifkan (soft delete) pemasok berdasarkan id.",
  },
};
