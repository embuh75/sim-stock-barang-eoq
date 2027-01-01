import { Elysia, t } from "elysia";
import { getFile, getReport } from "./service";
import { statusModel, getFileModel, reportModel } from "./model";
import { auth, authGuard } from "../../config/betterauth";
import { response } from "../../utils/response";

export const sistem = new Elysia().mount(auth.handler).macro(authGuard);

sistem.get("/file/:prefix/:fileName", ({ params, set }) => {
    try {
      const result = getFile(params, set);

      return result;
    }
    catch (error: any) {
      return response.error(error.code, "terjadi kesalahan.", error.message);
    }
  },
  {
    auth: true,
    params: getFileModel.params,
    detail: getFileModel.detail,
  },
);

sistem.get("/status", () => {
    return {
      info: {
        title: "API Sistem Informasi Stok Barang (EOQ)",
        version: "v1.0.0",
        description:
          "REST API untuk pengelolaan barang masuk, barang keluar, stok, dan perhitungan Economic Order Quantity (EOQ).",
      },
      status: "online",
      date: new Date().toISOString(),
    };
  },
  { detail: statusModel.detail },
);

sistem.get("/report", async ({}) => {
    try {
      const result = await getReport();

      return response.success(result, "berhasil mengambil laporan eoq.", 200);
    }
    catch (error: any) {
      return response.error(error.code, "terjadi kesalahan.", error.message);
    }
  },
  { detail: reportModel.detail },
);
