import { Elysia, t } from "elysia";
import { categoryModel, categoryDetail } from "./model";
import { auth, authGuard } from "../../config/betterauth";
import { response, ErrorCode } from "../../utils/response";
import { createCategory, listCategory, getCategory, updateCategory, deactivateCategory } from "./service";

export const categoryRoute = new Elysia({ prefix: "/category" }).mount(auth.handler).macro(authGuard);

categoryRoute.post("/create", async ({ body }) => {
    try {
      const result = await createCategory(body);

      return response.success(result, "berhasil menambahkan category.", 200);
    }
    catch(error: any) {
      return response.error(ErrorCode.INTERNAL_SERVER_ERROR, "terjadi kesalahan di sisi server.", error.message);
    }
  },
  {
    auth: true,
    body: categoryModel.body,
    detail: categoryDetail.create,
  },
);

categoryRoute.get("/list", async ({ query }) => {
  try {
      const result = await listCategory(query);

      return response.list(result.data, result.meta, "berhasil mengambil list category.", 200);
    }
    catch(error: any) {
      return response.error(ErrorCode.INTERNAL_SERVER_ERROR, "terjadi kesalahan di sisi server.", error.message);
    }
  },
  {
    auth: true,
    query: categoryModel.query,
    detail: categoryDetail.list
  },
);

categoryRoute.get("/:id", async ({ params }) => {
    try {
      const result = await getCategory(params.id);

      if (!result || !result?.isActive) return response.error(ErrorCode.NOT_FOUND, "category tidak ditemukan atau sudah dihapus.");
      
      return response.success(result, "data berhasil didabatkan.", 200);
    }
    catch(error: any) {
      return response.error(ErrorCode.INTERNAL_SERVER_ERROR, "terjadi kesalahan di sisi server.", error.message);
    }
  },
  {
    auth: true,
    params: categoryModel.params,
    detail: categoryDetail.get
  },
);

categoryRoute.patch("/:id", async ({ params, body }) => {
    try {
      const result = await updateCategory(params.id, body);

      if (!result || !result?.isActive) return response.error(ErrorCode.NOT_FOUND, "category tidak ditemukan atau sudah dihapus.");

      return response.success(result, "data berhasil diubah.", 200);
    }
    catch(error: any) {
      return response.error(ErrorCode.INTERNAL_SERVER_ERROR, "terjadi kesalahan di sisi server.", error.message);
    }
  },
  {
    auth: true,
    params: categoryModel.params,
    body: categoryModel.body_optional,
    detail: categoryDetail.update
  },
);

categoryRoute.delete("/:id", async ({ params }) => {
    try {
      const result = await deactivateCategory(params.id);

      if (!result) return response.error(ErrorCode.NOT_FOUND, "category tidak ditemukan.");
      
      return response.success(result, "data berhasil dihapus.", 200);
    }
    catch(error: any) {
      return response.error(ErrorCode.INTERNAL_SERVER_ERROR, "terjadi kesalahan di sisi server.", error.message);
    }
  },
  {
    auth: true,
    params: categoryModel.params,
    detail: categoryDetail.delete
  },
);
