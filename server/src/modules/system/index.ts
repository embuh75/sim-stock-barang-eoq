import { Elysia, t } from "elysia";
import { getFile, getReport } from "./service";
import { response } from "../../utils/response";
import { auth, authGuard } from "../../config/betterauth";
import { statusModel, getFileModel, reportModel } from "./model";

export const sistemRoute = new Elysia().mount(auth.handler).macro(authGuard);

sistemRoute.get("/file", ({ query }) => {
    const result = getFile(query.prefix, query.fileName);

    return result;
  },
  {
    auth: true,
    query: getFileModel.query,
    detail: getFileModel.detail,
  },
);

sistemRoute.get("/report",
  async ({}) => {
    const result = await getReport();
    
    return response.success(result, "berhasil mengambil laporan eoq.", 200);
  },
  { auth: true, detail: reportModel.detail },
);

sistemRoute.get("/", () => {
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