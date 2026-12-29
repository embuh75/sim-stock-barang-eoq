import { Elysia, t } from "elysia";
import { categoryModel } from "./model";
import { auth, authGuard } from "../../config/betterauth";
import { response, ErrorCode } from "../../utils/response";
import { createCategory, listCategory, getCategory, updateCategory, deactivateCategory } from "./service";

export const categoryRoute = new Elysia({ prefix: "/category" }).mount(auth.handler).macro(authGuard);

categoryRoute.post("/create", async ({ body }) => {
    const result = await createCategory(body);

    if (!result) return response.error(ErrorCode.BAD_REQUEST, "input tidak valid.");

    return response.success(result, "berhasil menambahkan category.", 200);
  },
  {
    auth: true,
    body: categoryModel.body,
    detail: {
      tags: ["Category"],
      summary: "Tambah Category",
      description: "Endpoint create untuk menambahkan category.",
      security: [{ bearerAuth: [] }],
    },
  },
);

categoryRoute.get("/list", async ({ query }) => {
    const result = await listCategory(query);

    if (!result) return response.error(ErrorCode.BAD_REQUEST, "input tidak valid.");

    return response.list(result.data, result.meta, "data berhasil didabatkan.", 200);
  },
  {
    auth: true,
    query: categoryModel.query,
    detail: {
      tags: ["Category"],
      summary: "List Category",
      description: "Endpoint list untuk mengambil list category.",
      security: [{ bearerAuth: [] }],
    },
  },
);

categoryRoute.get("/:id", async ({ params }) => {
    const result = await getCategory(params.id);

    if (!result) return response.error(ErrorCode.BAD_REQUEST, "input tidak valid.");

    return response.success(result, "data berhasil didabatkan.", 200);
  },
  {
    auth: true,
    params: categoryModel.params,
    detail: {
      tags: ["Category"],
      summary: "Get Category",
      description: "Endpoint untuk mengambil category berdasarkan id.",
      security: [{ bearerAuth: [] }],
    },
  },
);

categoryRoute.patch("/:id", async ({ params, body }) => {
    const result = await updateCategory(params.id, body);

    if (!result) return response.error(ErrorCode.BAD_REQUEST, "input tidak valid.");

    return response.success(result, "data berhasil diubah.", 200);
  },
  {
    auth: true,
    params: categoryModel.params,
    body: categoryModel.body_optional,
    detail: {
      tags: ["Category"],
      summary: "Update Category",
      description: "Endpoint untuk mengubah data category berdasarkan id.",
      security: [{ bearerAuth: [] }],
    },
  },
);

categoryRoute.delete("/:id", async ({ params }) => {
    const result = await deactivateCategory(params.id);

    if (!result) return response.error(ErrorCode.BAD_REQUEST, "input tidak valid.");

    return response.success(result, "data berhasil dihapus.", 200);
  },
  {
    auth: true,
    params: categoryModel.params,
    detail: {
      tags: ["Category"],
      summary: "Delete Category",
      description: "Endpoint untuk soft delete category berdasarkan id.",
      security: [{ bearerAuth: [] }],
    },
  },
);
