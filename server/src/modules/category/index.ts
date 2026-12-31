import { Elysia } from "elysia";
import { response } from "../../utils/response";
import { categoryModel, categoryDetail } from "./model";
import { auth, authGuard } from "../../config/betterauth";
import { createCategory, listCategory, getCategory, updateCategory, deactivateCategory } from "./service";

export const categoryRoute = new Elysia({ prefix: "/category" }).mount(auth.handler).macro(authGuard);

categoryRoute.post("/create", async ({ body }) => {
    try {
      const result = await createCategory(body);

      return response.success(result, "berhasil menambahkan category.", 200);
    }
    catch(error: any) {
      return response.error(error.code, "terjadi kesalahan.", error.message);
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
      return response.error(error.code, "terjadi kesalahan.", error.message);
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

      return response.success(result, "berhasil mengambil data category.", 200);
    }
    catch(error: any) {
      return response.error(error.code, "terjadi kesalahan.", error.message);
    }
  },
  {
    auth: true,
    params: categoryModel.params,
    detail: categoryDetail.get
  },
);

categoryRoute.patch("/update/:id", async ({ params, body }) => {
    try {
      const result = await updateCategory(params.id, body);

      return response.success(result, "data category berhasil diubah.", 200);
    }
    catch(error: any) {
      return response.error(error.code, "terjadi kesalahan.", error.message);
    }
  },
  {
    auth: true,
    params: categoryModel.params,
    body: categoryModel.body_optional,
    detail: categoryDetail.update
  },
);

categoryRoute.delete("/delete/:id", async ({ params }) => {
    try {
      const result = await deactivateCategory(params.id);
      
      return response.success(result, "category berhasil dihapus.", 200);
    }
    catch(error: any) {
      return response.error(error.code, "terjadi kesalahan.", error.message);
    }
  },
  {
    auth: true,
    params: categoryModel.params,
    detail: categoryDetail.delete
  },
);
