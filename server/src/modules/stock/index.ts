import { Elysia, t } from "elysia";
import { response } from "../../utils/response";
import { stockModel, stockDetail } from "./model";
import { auth, authGuard } from "../../config/betterauth";
import { stockIn, stockOut, reverseMovement, listMovements } from "./service";

export const stockRoute = new Elysia({ prefix: "/stock" }).mount(auth.handler).macro(authGuard);

stockRoute.post("/stockin", async ({ user, body }) => {
    try {
      const result = await stockIn(body, user.id);

      return response.success(result, "stok barang masuk berhasil dicatat.", 200);
    } 
    catch (error: any) {
      return response.error(error.code, "terjadi kesalahan.", error.message);
    }
  },
  { auth: true, body: stockModel.stockIn, detail: stockDetail.stockIn },
);

stockRoute.post("/stockout", async ({ user, body }) => {
    try {
      const result = await stockOut(body, user.id);

      return response.success(result, "stok barang keluar berhasil dicatat.", 200);
    } 
    catch (error: any) {
      return response.error(error.code, "terjadi kesalahan.", error.message);
    }
  },
  { auth: true, body: stockModel.stockOut, detail: stockDetail.stockOut },
);

stockRoute.post("/reverse/:id", async ({ params, query, user }) => {
    try {
      const result = await reverseMovement(params.id, query.note, user.id);

      return response.success(result, "stock barang berhasil dikembalikan.", 200);
    } 
    catch (error: any) {
      return response.error(error.code, "terjadi kesalahan.", error.message);
    }
  },
  { auth: true, query: t.Object({note: stockModel.note}), detail: stockDetail.reverseMovement },
);

stockRoute.get("/list", async ({ query }) => {
    try {
      const result = await listMovements(query);

      return response.list(result.data, result.meta, "list riwayat stok berhasil diambil.", 200);
    } 
    catch (error: any) {
      return response.error(error.code, "terjadi kesalahan.", error.message);
    }
  },
  { auth: true, query: t.Partial(stockModel.query), detail: stockDetail.list },
);
