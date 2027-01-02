import { Elysia, t } from "elysia";
import { response } from "../../utils/response";
import { productModel, productDetail } from "./model";
import { auth, authGuard } from "../../config/betterauth";
import { createProduct, listProducts, getProduct, updateProduct, deactivateProduct } from "./service";

export const productRoute = new Elysia({ prefix: "/product" }).mount(auth.handler).macro(authGuard);

productRoute.post("/create", async ({ body }) => {
    const result = await createProduct(body);

    return response.success(result, "berhasil menambahkan product.", 200);
  },
  {
    auth: true,
    body: productModel.body,
    detail: productDetail.create,
  },
);

productRoute.get("/list", async ({ query }) => {
    const result = await listProducts(query);

    return response.list(
      result.data,
      result.meta,
      "berhasil mengambil list product.",
      200,
    );
  },
  {
    auth: true,
    query: productModel.query,
    detail: productDetail.list,
  },
);

productRoute.get("/:id", async ({ params }) => {
    const result = await getProduct(params.id);

    return response.success(result, "berhasil mengambil product.", 200);
  },
  {
    auth: true,
    params: productModel.params,
    detail: productDetail.get,
  },
);

productRoute.patch("/update/:id", async ({ params, body }) => {
    const result = await updateProduct(params.id, body);

    return response.success(result, "berhasil memperbarui data product.", 200);
  },
  {
    auth: true,
    params: productModel.params,
    body: productModel.body_optional,
    detail: productDetail.update,
  },
);

productRoute.delete("/delete/:id", async ({ params }) => {
    const result = await deactivateProduct(params.id);

    return response.success(result, "berhasil menghapus product.", 200);
  },
  {
    auth: true,
    params: productModel.params,
    detail: productDetail.delete,
  },
);
