import { startOfDay } from "../../utils/eoq/date";
import { serveFile } from "../../utils/file-handling";
import { ProductModel, StockMovementModel, type MovementType } from "../../collections";

export const status = () => {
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
};

export const getFile = async ( params: { prefix: string; fileName: string }, set: any ) => {
  set.headers["cache-control"] = "private, max-age=3600";
  return serveFile(params.prefix, params.fileName);
};

export const getDashboard = async () => {
  const month = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date()).slice(0, 7);

  const [totalProducts, outOfStock, value, monthly, recentMovements] = await Promise.all([
    ProductModel.countDocuments({ isActive: true }),
    ProductModel.countDocuments({ isActive: true, currentStock: 0 }),
    ProductModel.aggregate<{ total: number }>([
      { $match: { isActive: true, unitPrice: { $ne: null } } },
      { $group: { _id: null, total: { $sum: { $multiply: ["$currentStock", "$unitPrice"] } } } },
    ]),
    StockMovementModel.aggregate<{ _id: MovementType; total: number }>([
      { $match: { reversalOf: null, reversedAt: null, occurredAt: { $gte: startOfDay(`${month}-01`) } } },
      { $group: { _id: "$type", total: { $sum: "$quantity" } } },
    ]),
    StockMovementModel.find().sort({ occurredAt: -1 }).limit(5).populate("product", "sku name unit").lean(),
  ]);

  const totalOf = (type: MovementType) => monthly.find((row) => row._id === type)?.total ?? 0;

  return {
    totalProducts,
    outOfStock,
    inventoryValue: value[0]?.total ?? 0, // barang tanpa harga tidak dihitung
    monthIn: totalOf("IN"),
    monthOut: totalOf("OUT"),
    recentMovements,
  };
}
