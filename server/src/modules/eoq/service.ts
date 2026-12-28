import { Types } from "mongoose";
import { ErrorCode } from "../../utils/response";
import { calculateEoq } from "../../utils/eoq/calculate";
import { endOfDay, startOfDay } from "../../utils/eoq/date";
import { AppError, notFound } from "../../utils/app-error";
import { assertId, paginate, type PageQuery } from "../../utils/eoq/query";
import { EoqCalculationModel, ProductModel, StockMovementModel } from "../../collections";

interface EoqRequestType {
  product: string;
  periodStart: string; // YYYY-MM-DD
  periodEnd: string; // YYYY-MM-DD, inklusif
  manualDemand?: number; // permintaan selama periode; kosong = otomatis
}

const sumDemand = async (productId: string, start: Date, end: Date) => {
  const [row] = await StockMovementModel.aggregate<{ total: number }>([
    {
      $match: {
        product: new Types.ObjectId(productId),
        type: "OUT",
        reason: "DEMAND",
        reversalOf: null,
        reversedAt: null,
        occurredAt: { $gte: start, $lte: end },
      },
    },
    { $group: { _id: null, total: { $sum: "$quantity" } } },
  ]);
  return row?.total ?? 0;
}



export async function createCalculation(body: EoqRequestType, userId: string) {
  assertId(body.product, "ID barang");
  const invalid = (message: string) => new AppError(ErrorCode.UNPROCESSABLE_ENTITY, message);
  
  const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
  const periodStart = startOfDay(body.periodStart);
  const periodEnd = endOfDay(body.periodEnd);
  const auto = body.manualDemand === undefined;
  const product = await ProductModel.findOne({ _id: body.product, isActive: true }).lean();
  
  if (periodEnd < periodStart) throw invalid("Akhir periode tidak boleh sebelum awal periode");
  
  // Periode yang belum berlalu akan membuat D terlalu kecil
  if (auto && periodEnd > endOfDay(today())) {
    throw invalid("Akhir periode tidak boleh di masa depan");
  }
  
  if (!product) throw notFound("Barang");
  
  const { orderingCost, holdingCost, unitPrice } = product;

  if (!orderingCost) throw invalid("Biaya pemesanan (S) barang belum diisi");
  if (!holdingCost?.value) throw invalid("Biaya penyimpanan (H) barang belum diisi");
  if (holdingCost.type === "percent" && !unitPrice) throw invalid("Harga per unit belum diisi");

  const annualHoldingCostPerUnit = holdingCost.type === "percent" ? (holdingCost.value / 100) * unitPrice! : holdingCost.value;
  const periodDemand = body.manualDemand ?? (await sumDemand(body.product, periodStart, periodEnd));
  
  if (!(periodDemand > 0)) throw invalid("Tidak ada permintaan pada periode ini");

  const days = Math.round((periodEnd.getTime() - periodStart.getTime()) / 86_400_000);
  const annualDemand = (periodDemand * 365) / days;

  const calculation = await EoqCalculationModel.create({
    product: product._id,
    periodStart,
    periodEnd,
    demandSource: auto ? "auto" : "manual",
    periodDemand,
    annualDemand,
    orderingCost,
    holdingCostType: holdingCost.type,
    holdingCostValue: holdingCost.value,
    unitPrice,
    annualHoldingCostPerUnit,
    ...calculateEoq({ annualDemand, orderingCost, holdingCost: annualHoldingCostPerUnit }),
    calculatedBy: userId,
  });

  return calculation.toObject();
}

export const listCalculations = async (query: PageQuery & { product?: string }) => {
  if (query.product) assertId(query.product, "ID barang");

  const filter = query.product ? { product: query.product } : {};
  const { skip, meta } = paginate(await EoqCalculationModel.countDocuments(filter), query);

  const data = await EoqCalculationModel
    .find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(meta.limit)
    .populate("product", "sku name unit")
    .populate("calculatedBy", "name username")
    .lean();

  return { data, meta };
}
