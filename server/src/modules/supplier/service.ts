import { notFound } from "../../utils/app-error";
import { SupplierModel, type Supplier } from "../../collections";
import { assertId, escapeRegex, paginate, type PageQuery } from "../../utils/query";

type SupplierType = Omit<Supplier, "createdAt" | "updatedAt" | "isActive">;



export const createSupplier = async (body: SupplierType) => {
  const data = (await SupplierModel.create(body)).toObject();

  return data;
}

export const listSupplier = async (query: PageQuery & { search?: string; isActive?: boolean }) => {
  const filter = {
    isActive: query.isActive ?? true,
    ...(query.search && { name: { $regex: escapeRegex(query.search), $options: "i" } }),
  };
  const { skip, meta } = paginate(await SupplierModel.countDocuments(filter), query);
  const data = await SupplierModel.find(filter).sort({ name: 1, _id: 1 }).skip(skip).limit(meta.limit).lean();

  if(!data) throw notFound("Pemasok");

  return { data, meta };
}

export const getSupplier = async (id: string) => {
  assertId(id);

  const doc = await SupplierModel.findById(id).lean();
  if (!doc || !doc.isActive) throw notFound("Pemasok");

  return doc;
}

export const updateSupplier = async (id: string, body: Partial<SupplierType>) => {
  assertId(id);

  const doc = await SupplierModel.findById(id);
  if (!doc || !doc.isActive) throw notFound("Pemasok");

  doc.set(body);
  return (await doc.save()).toObject();
}

// Soft delete agar referensi pada histori tetap utuh
export const deactivateSupplier = async (id: string) => {
  assertId(id);

  const doc = await SupplierModel.findByIdAndUpdate(id, { isActive: false }, { returnDocument: "after" }).lean();
  if (!doc || !doc.isActive) throw notFound("Pemasok");
  
  return doc;
}
