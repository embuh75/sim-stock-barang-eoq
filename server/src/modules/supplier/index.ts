import { Elysia, t } from "elysia";
import { response } from "../../utils/response";
import { supplierModel, supplierDetail } from "./model";
import { auth, authGuard } from "../../config/betterauth";
import { createSupplier, deactivateSupplier, getSupplier, listSupplier, updateSupplier } from "./service";

export const supplierRoute = new Elysia({ prefix: "/supplier" }).mount(auth.handler).macro(authGuard);

supplierRoute.post("/create", async ({ body }) => {
    const result = await createSupplier(body);

    return response.success(result, "berhasil menambahkan pemasok.", 200);
  },
  { auth: true, body: supplierModel.body, detail: supplierDetail.create },
);

supplierRoute.get("/list", async ({ query }) => {
    const result = await listSupplier(query);

    return response.list(result.data, result.meta, "berhasil mengambil list pemasok.", 200);
  },
  { auth: true, query: supplierModel.query, detail: supplierDetail.list },
);

supplierRoute.get("/:id", async ({ params }) => {
    const result = await getSupplier(params.id);

    return response.success(result, "berhasil mendapatkan data pemasok.", 200);
  },
  { auth: true, params: supplierModel.params, detail: supplierDetail.get },
);

supplierRoute.patch("/update/:id", async ({ params, body }) => {
    const result = await updateSupplier(params.id, body);

    return response.success(result, "berhasil memperbarui data pemasok.", 200);
  },
  {
    auth: true,
    params: supplierModel.params,
    body: supplierModel.body_optional,
    detail: supplierDetail.update,
  },
);

supplierRoute.delete("/delete/:id", async ({ params }) => {
    const result = await deactivateSupplier(params.id);

    return response.success(result, "berhasil menghapus pemasok.", 200);
  },
  { auth: true, params: supplierModel.params, detail: supplierDetail.delete },
);
