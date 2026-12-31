import { openapi } from "@elysia/openapi";
import { z } from "zod";

export const openApi = openapi({
  enabled: process.env.NODE_ENV !== "Production",
  mapJsonSchema: {
    zod: (schema: z.ZodType) =>
      z.toJSONSchema(schema, { unrepresentable: "any", io: "input" }),
  },
  documentation: {
    info: {
      title: "REST API Sistem Informasi Stok Barang (EOQ)",
      version: "1.0.0",
      description: "REST API untuk pengelolaan barang masuk, barang keluar, stok, dan perhitungan Economic Order Quantity (EOQ).",
    },
    tags: [
      { name: "Sistem", description: "Endpoint seputar sistem" },
      { name: "Autentikasi", description: "Endpoint autentikasi untuk mengatur session dan user" },
      { name: "Category", description: "Endpoint category untuk manajemen kategori" },
      { name: "Product", description: "Endpoint product untuk manajemen barang" },
      { name: "Supplier", description: "Endpoint supplier untuk manajemen pemasok" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
});
