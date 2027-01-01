import { Elysia } from "elysia";
import { response } from "../../utils/response";
import { eoqModel, eoqDetail } from "./model";
import { auth, authGuard } from "../../config/betterauth";
import { createCalculation, listCalculations } from "./service";

export const eoqRoute = new Elysia({ prefix: "/eoq" }).mount(auth.handler).macro(authGuard);

eoqRoute.post("/create", async ({ body, user }) => {
    try {
      const result = await createCalculation(body, user.id);

      return response.success(result,"berhasil menambahkan perhitungan eoq", 200);
    } 
    catch (error: any) {
      return response.error(error.code, "terjadi kesalahan.", error.message);
    }
  },
  { auth: true, body: eoqModel.create, detail: eoqDetail.create },
);

eoqRoute.get("/list", async ({ query }) => {
    try {
      const result = await listCalculations(query);

      return response.list(result.data, result.meta, "berhasil mengambil list perhitungan eoq", 200);
    } 
    catch (error: any) {
      return response.error(error.code, "terjadi kesalahan.", error.message);
    }
  },
  { auth: true, query: eoqModel.list, detail: eoqDetail.list },
);
