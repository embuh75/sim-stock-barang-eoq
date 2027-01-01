import { dateRange } from "../../utils/date";
import { ErrorCode } from "../../utils/response";
import mongoose, { type ClientSession } from "mongoose";
import { AppError, notFound } from "../../utils/app-error";
import { assertId, paginate, type PageQuery } from "../../utils/query";
import { ProductModel, StockMovementModel, SupplierModel, type MovementType, type OutReason } from "../../collections";

interface BaseType {
  product: string;
  quantity: number;
  referenceNumber?: string;
  note?: string;
  occurredAt?: Date;
}

interface MovementQuery extends PageQuery {
  product?: string;
  type?: MovementType;
  from?: string;
  to?: string;
}

type StockInType = BaseType & { supplier?: string | null };
type StockOutType = BaseType & { reason: OutReason };

const assertbody = ({ product, quantity, occurredAt }: BaseType) => {
  assertId(product, "ID barang");

  if (!Number.isSafeInteger(quantity) || quantity < 1) {
    throw new AppError(ErrorCode.VALIDATION_ERROR, "Jumlah harus bilangan bulat minimal 1");
  }
  
  if (occurredAt && occurredAt.getTime() > Date.now()) {
    throw new AppError(ErrorCode.VALIDATION_ERROR, "Tanggal transaksi tidak boleh di masa depan");
  }
}

// Ubah stok secara atomik. Filter $gte mencegah stok negatif saat transaksi bersamaan.
const changeStock = async (productId: string, delta: number, session: ClientSession, { requireActive = true } = {}) => {
  const product = await ProductModel.findOneAndUpdate(
    {
      _id: productId,
      ...(requireActive && { isActive: true }),
      ...(delta < 0 && { currentStock: { $gte: -delta } }),
    },
    { $inc: { currentStock: delta } },
    { returnDocument: "after", session },
  ).lean();

  if (!product) {
    const exists = await ProductModel.exists({_id: productId, ...(requireActive && { isActive: true })}).session(session);
    
    if (!exists) throw notFound("Barang aktif");
    throw new AppError(ErrorCode.UNPROCESSABLE_ENTITY, "Stok tidak mencukupi");
  }

  return { stockBefore: product.currentStock - delta, stockAfter: product.currentStock };
}

const record = async (type: MovementType, body: BaseType & { supplier?: string | null; reason?: OutReason }, userId: string) => {
  assertbody(body);

  const session = await mongoose.startSession();
  const transaction =  await session.withTransaction(async (session) => {
    const delta = type === "IN" ? body.quantity : -body.quantity;
    const stock = await changeStock(body.product, delta, session);
    const movement = new StockMovementModel({
      product: body.product,
      type,
      quantity: body.quantity,
      reason: body.reason,
      supplier: body.supplier,
      referenceNumber: body.referenceNumber,
      note: body.note,
      occurredAt: body.occurredAt,
      createdBy: userId, // dari session, bukan dari body
      ...stock,
    });

    return (await movement.save({ session })).toObject();
  });

  return transaction;
}



export const stockIn = async (body: StockInType, userId: string) => {
  if (body.supplier) {
    assertId(body.supplier, "ID pemasok");

    if (!(await SupplierModel.exists({ _id: body.supplier, isActive: true }))) {
      throw notFound("Pemasok");
    }
  }

  const { product, quantity, supplier, referenceNumber, note, occurredAt } = body;
  const rekord = record("IN", { product, quantity, supplier, referenceNumber, note, occurredAt }, userId);

  return rekord;
}

export const stockOut = async (body: StockOutType, userId: string) => {
  const { product, quantity, reason, referenceNumber, note, occurredAt } = body;

  if (!reason) throw new AppError(ErrorCode.VALIDATION_ERROR, "Alasan barang keluar wajib diisi");

  const rekord = record("OUT", { product, quantity, reason, referenceNumber, note, occurredAt }, userId);

  return rekord;
}

// Koreksi: transaksi asli ditandai, lalu dibuat transaksi pembalik
export const reverseMovement = async (id: string, note: string, userId: string) => {
  assertId(id);

  if (!note?.trim()) throw new AppError(ErrorCode.VALIDATION_ERROR, "Alasan koreksi wajib diisi");

  const transaction = mongoose.connection.transaction(async (session) => {
    const original = await StockMovementModel.findOneAndUpdate(
      { _id: id, reversedAt: null, reversalOf: null },
      { reversedAt: new Date() },
      { returnDocument: "after", session },
    ).lean();
    
    if (!original) {
      throw new AppError(ErrorCode.CONFLICT, "Transaksi tidak ditemukan atau tidak bisa dikoreksi");
    }

    const type: MovementType = original.type === "IN" ? "OUT" : "IN";
    const delta = type === "IN" ? original.quantity : -original.quantity;
    const stock = await changeStock(String(original.product), delta, session, { requireActive: false });
    const reversal = new StockMovementModel({
      product: original.product,
      type,
      quantity: original.quantity,
      supplier: original.supplier,
      note,
      reversalOf: original._id,
      createdBy: userId,
      ...stock,
    });
    
    await reversal.save({ session });
    return reversal.toObject();
  });

  return transaction;
}

// Dipakai juga untuk laporan barang masuk/keluar
export const listMovements = async (query: MovementQuery) => {
  if (query.product) assertId(query.product, "ID barang");

  const range = dateRange(query.from, query.to);
  const filter = {
    ...(query.product && { product: query.product }),
    ...(query.type && { type: query.type }),
    ...(range && { occurredAt: range }),
  };
  const { skip, meta } = paginate(await StockMovementModel.countDocuments(filter), query);
  const data = await StockMovementModel
    .find(filter)
    .sort({ occurredAt: -1, _id: -1 })
    .skip(skip)
    .limit(meta.limit)
    .populate("product", "sku name unit")
    .populate("supplier", "name")
    .populate("createdBy", "name username")
    .lean();

  return { data, meta };
}
