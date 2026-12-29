import { t } from "elysia";

const categoryTypes = {
  id: t.String(),
  name: t.String({ minLength: 1, maxLength: 50, error: "name: minimal 1 karakter maksimal 50." }),
  description: t.String({ minLength: 1, maxLength:100,  error: "description: minimal 1 karakter maksimal 100." }),
  search: t.String({ minLength: 1, maxLength: 50, error: "search: minimal 1 karakter maksimal 50." }),
  isActive: t.BooleanString({error: "isActive: format harus berupa boolean.", examples: [true, false]}),
  page: t.Number({
    minimum: 1,
    default: 1,
    error: "format harus angka dan minimal 1.",
  }),
  limit: t.Number({
    minimum: 1,
    default: 10,
    error: "format harus angka dan minimal 1.",
  }),
};

export const categoryModel = {
  body: t.Object({
    name: categoryTypes.name,
    description: categoryTypes.description,
  }),
  body_optional: t.Object({
    name: t.Optional(categoryTypes.name),
    description: t.Optional(categoryTypes.description),
  }),
  query: t.Object({
    page: t.Optional(categoryTypes.page),
    limit: t.Optional(categoryTypes.limit),
    search: t.Optional(categoryTypes.search),
    isActive: t.Optional(categoryTypes.isActive),
  }),
  params: t.Object({
    id: t.Optional(categoryTypes.id),
  }),
};

const tags = ["Category"];
export const categoryDetail = {
  create: {
    tags,
    summary: "Tambah Category",
    description: "Endpoint create untuk menambahkan category.",
    security: [{ bearerAuth: [] }],
  },
  list: {
    tags,
    summary: "List Category",
    description: "Endpoint untuk mengambil list category.",
    security: [{ bearerAuth: [] }],
  },
  get: {
    tags,
    summary: "Get Category",
    description: "Endpoint untuk mengambil category berdasarkan id.",
    security: [{ bearerAuth: [] }],
  },
  update: {
    tags,
    summary: "Update Category",
    description: "Endpoint untuk mengubah data category berdasarkan id.",
    security: [{ bearerAuth: [] }],
  },
  delete: {
    tags,
    summary: "Delete Category",
    description: "Endpoint untuk soft delete category berdasarkan id.",
    security: [{ bearerAuth: [] }],
  },
};
