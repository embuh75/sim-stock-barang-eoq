import { t } from "elysia";

const objectId = "^[0-9a-fA-F]{24}$";

const holdingCost = t.Object(
  {
    type: t.UnionEnum(["nominal", "percent"], {
      description:
        "'nominal' = rupiah per unit per tahun, 'percent' = persen dari unitPrice per tahun",
      examples: ["nominal"],
      error: "holdingCost.type: hanya menerima 'nominal' atau 'percent'.",
    }),
    value: t.Number({
      exclusiveMinimum: 0,
      description: "Nilai biaya simpan sesuai type",
      examples: [5000],
      error: "holdingCost.value: wajib berupa angka lebih dari 0.",
    }),
  },
  {
    description: "Biaya simpan (H) per tahun",
    error: "holdingCost: wajib berupa object berisi type dan value.",
  },
);

const body = t.Object(
  {
    sku: t.String({
      minLength: 1,
      description: "Kode unik barang",
      examples: ["ATK-001"],
      error: "sku: wajib diisi dan berupa teks.",
    }),
    name: t.String({
      minLength: 1,
      description: "Nama barang",
      examples: ["Kertas HVS A4 80gsm"],
      error: "name: wajib diisi dan berupa teks.",
    }),
    description: t.String({
      description: "Penjelasan barang",
      examples: ["Kertas HVS ukuran A4, 500 lembar per rim"],
      error: "description: wajib berupa teks.",
    }),
    category: t.String({
      minLength: 1,
      pattern: objectId,
      description: "ID kategori (ObjectId)",
      examples: ["665f1a2b3c4d5e6f7a8b9c01"],
      error: "category: wajib diisi dengan ID kategori yang valid..",
    }),
    supplier: t.Optional(
      t.String({
        pattern: objectId,
        description: "ID pemasok (ObjectId), opsional",
        examples: ["665f1a2b3c4d5e6f7a8b9c02"],
        error: "supplier: diisi dengan ID pemasok yang valid..",
      }),
    ),
    unit: t.String({
      minLength: 1,
      description: "Satuan barang",
      examples: ["rim"],
      error: "unit: wajib diisi dan berupa teks.",
    }),
    unitPrice: t.Optional(
      t.Number({
        minimum: 0,
        description: "Harga per satuan (rupiah)",
        examples: [50000],
        error: "unitPrice: harus berupa angka minimal 0.",
      }),
    ),
    orderingCost: t.Optional(
      t.Number({
        minimum: 0,
        description: "Biaya per sekali pesan (S), dalam rupiah",
        examples: [25000],
        error: "orderingCost: harus berupa angka minimal 0.",
      }),
    ),
    holdingCost: t.Optional(holdingCost),
    image: t.Optional(
      t.File({
        type: "image/*",
        maxSize: "1m",
        description: "Gambar barang (opsional), maksimal 1 MB",
        error: "image: harus berupa gambar dengan ukuran maksimal 1 MB.",
      }),
    ),
  },
  { description: "Data barang" },
);

export const productModel = {
  body,
  body_optional: t.Partial(body, {
    description: "Data barang yang ingin diubah, semua field opsional",
  }),
  query: t.Object({
    search: t.Optional(
      t.String({
        description: "Kata kunci pencarian barang",
        error: "search: harus berupa teks.",
      }),
    ),
    category: t.Optional(
      t.String({
        pattern: objectId,
        description: "Filter berdasarkan ID kategori",
        error: "category: diisi dengan ID kategori yang valid.",
      }),
    ),
    supplier: t.Optional(
      t.String({
        pattern: objectId,
        description: "Filter berdasarkan ID pemasok",
        error: "supplier: diisi dengan ID pemasok yang valid..",
      }),
    ),
    isActive: t.Optional(
      t.BooleanString({
        description: "Filter berdasarkan status aktif",
        error: "isActive: hanya menerima true atau false.",
        default: true,
      }),
    ),
    sortBy: t.Optional(
      t.UnionEnum(["name", "sku", "currentStock", "createdAt"], {
        description: "Field untuk pengurutan",
        error:
          "sortBy: hanya menerima 'name', 'sku', 'currentStock', 'createdAt'.",
      }),
    ),
    order: t.Optional(
      t.UnionEnum(["asc", "desc"], {
        description: "Arah pengurutan",
        error: "order: hanya menerima 'asc' atau 'desc'.",
      }),
    ),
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
  }),
  params: t.Object({
    id: t.String({
      minLength: 1,
      description: "ID barang (ObjectId)",
      examples: ["665f1a2b3c4d5e6f7a8b9c03"],
      error: "id: wajib diisi.",
    }),
  }),
};

const tags = ["Product"];
const security = [{ bearerAuth: [] }];
export const productDetail = {
  create: {
    tags,
    security,
    summary: "Tambah Barang",
    description: "Endpoint untuk menambahkan Barang baru.",
  },
  list: {
    tags,
    security,
    summary: "List Barang",
    description:
      "Endpoint untuk mengambil daftar Barang dengan pagination, pencarian, filter, dan sorting.",
  },
  get: {
    tags,
    security,
    summary: "Ambil Barang",
    description: "Endpoint untuk mengambil Barang berdasarkan id.",
  },
  update: {
    tags,
    security,
    summary: "Perbarui Barang",
    description: "Endpoint untuk memperbarui Barang berdasarkan id.",
  },
  delete: {
    tags,
    security,
    summary: "Hapus Barang",
    description: "Endpoint untuk soft delete Barang berdasarkan id.",
  },
};
