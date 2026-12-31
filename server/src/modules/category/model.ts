import { t } from "elysia";

const body = t.Object({
  name: t.String({
    minLength: 1,
    maxLength: 50,
    description: "Nama kategori",
    examples: ["Alat Tulis Kantor"],
    error: "name: minimal 1 karakter, maksimal 50 karakter.",
  }),
  description: t.String({
    minLength: 1,
    maxLength: 100,
    description: "Penjelasan singkat kategori",
    examples: ["Perlengkapan kantor seperti kertas, pulpen, dan map"],
    error: "description: minimal 1 karakter, maksimal 100 karakter.",
  }),
});

export const categoryModel = {
  body,
  body_optional: t.Partial(body),
  query: t.Partial(
    t.Object({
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
      search: t.String({
        minLength: 1,
        maxLength: 50,
        description: "Kata kunci pencarian kategori",
        error: "search: minimal 1 karakter, maksimal 50 karakter.",
      }),
      isActive: t.BooleanString({
        description: "Filter berdasarkan status aktif",
        error: "isActive: hanya menerima true atau false.",
        examples: [true, false],
      }),
    }),
  ),
  params: t.Object({
    id: t.String({
      minLength: 1,
      description: "ID kategori (ObjectId)",
      examples: ["665f1a2b3c4d5e6f7a8b9c01"],
      error: "id: wajib diisi.",
    }),
  }),
};

const tags = ["Category"];
export const categoryDetail = {
  create: {
    tags,
    summary: "Tambah Kategori",
    description: "Endpoint create untuk menambahkan kategori.",
    security: [{ bearerAuth: [] }],
  },
  list: {
    tags,
    summary: "List Kategori",
    description: "Endpoint untuk mengambil list kategori.",
    security: [{ bearerAuth: [] }],
  },
  get: {
    tags,
    summary: "Ambil Kategori",
    description: "Endpoint untuk mengambil kategori berdasarkan id.",
    security: [{ bearerAuth: [] }],
  },
  update: {
    tags,
    summary: "Perbarui Kategori",
    description: "Endpoint untuk mengubah data kategori berdasarkan id.",
    security: [{ bearerAuth: [] }],
  },
  delete: {
    tags,
    summary: "Hapus Category",
    description: "Endpoint untuk soft delete kategori berdasarkan id.",
    security: [{ bearerAuth: [] }],
  },
};
