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
      { name: "Sistem", description: "Endpoint untuk fitur2" },
      { name: "Autentikasi", description: "Endpoint untuk login, logout, cek session, dan memperbarui data user" },
      { name: "Category", description: "Endpoint untuk mengelola data kategori barang" },
      { name: "Product", description: "Endpoint untuk mengelola data barang beserta parameter biaya untuk perhitungan EOQ" },
      { name: "Supplier", description: "Endpoint untuk mengelola data pemasok" },
      { name: "Stock", description: "Endpoint untuk mencatat barang masuk, barang keluar, dan melihat riwayat pergerakan stok" },
      { name: "EOQ", description: "Endpoint untuk menghitung Economic Order Quantity (EOQ) dan melihat hasil perhitungannya" },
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
