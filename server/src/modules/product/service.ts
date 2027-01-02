import { ErrorCode } from "../../utils/response";
import { AppError, notFound } from "../../utils/app-error";
import { updateFile, uploadsFile } from "../../utils/file-handling";
import { assertId, escapeRegex, paginate, type PageQuery } from "../../utils/query";
import { CategoryModel, ProductModel, SupplierModel, type HoldingCostType } from "../../collections";

interface ProductType {
  sku: string;
  name: string;
  description?: string;
  category: string;
  supplier?: string | null;
  unit: string;
  unitPrice?: number | null;
  orderingCost?: number | null;
  holdingCost?: { type: HoldingCostType; value: number } | null;
}

interface ProductQuery extends PageQuery {
  search?: string;
  category?: string;
  supplier?: string;
  isActive?: boolean;
  sortBy?: "name" | "sku" | "currentStock" | "createdAt";
  order?: "asc" | "desc";
}

// Daftar putih: currentStock & isActive tidak bisa disisipkan dari client
const FIELDS = [
  "sku", "name", "description", "category", "supplier",
  "unit", "unitPrice", "orderingCost", "holdingCost",
] as const;

/* const pick = (input: Partial<ProductType>) => 
  Object.fromEntries(FIELDS.filter((key) => input[key] !== undefined).map((key) => [key, input[key]])); */

const assertReferences = async ({ category, supplier }: Partial<ProductType>) => {
  if (category) {
    assertId(category, "ID kategori");
    if (!(await CategoryModel.exists({ _id: category, isActive: true }))) throw notFound("Kategori");
  }

  if (supplier) {
    assertId(supplier, "ID pemasok");
    if (!(await SupplierModel.exists({ _id: supplier, isActive: true }))) throw notFound("Pemasok");
  }
}



export const createProduct = async (body: ProductType & { image?: File | string }) => {
  const { image, ...data } = body;
  await assertReferences(data);

  const fileName = (await uploadsFile("product", "prodyct", image)).fileName;
  const dataWithImage = { ...data, image: fileName };

  const result = (await ProductModel.create(dataWithImage)).toObject();
  return result;
}

export const listProducts = async (query: ProductQuery) => {
  if (query.category) assertId(query.category, "ID kategori");
  if (query.supplier) assertId(query.supplier, "ID pemasok");

  const search = query.search && { $regex: escapeRegex(query.search), $options: "i" };
  const filter = {
    isActive: query.isActive ?? true,
    ...(query.category && { category: query.category }),
    ...(query.supplier && { supplier: query.supplier }),
    ...(search && { $or: [{ name: search }, { sku: search }] }),
  };
  const direction = query.order === "desc" ? -1 : 1;

  const { skip, meta } = paginate(await ProductModel.countDocuments(filter), query);
  const data = await ProductModel
    .find(filter)
    .sort({ [query.sortBy ?? "name"]: direction, _id: 1 })
    .skip(skip)
    .limit(meta.limit)
    .populate("category", "name")
    .populate("supplier", "name")
    .lean();

  if(!data) throw notFound("Barang");

  return { data, meta };
}

export const getProduct = async (id: string) => {
  assertId(id);

  const product = await ProductModel
    .findById(id)
    .populate("category", "name")
    .populate("supplier", "name")
    .lean();

  if (!product || !product.isActive) throw notFound("Barang");

  return product;
}

export const updateProduct = async (id: string, body: Partial<ProductType> & { image?: File }) => {
  const { image, ...data } = body;

  assertId(id);
  await assertReferences(data);

  let fileName;
  const product = await ProductModel.findById(id);
  if (!product || !product.isActive) throw notFound("Barang");

  if (image) {
    fileName = product.image ? await updateFile(image, "product", product.image) : (await uploadsFile("product", "product", image)).fileName;
  }

  const dataWithImage = { ...data, image: fileName };
  product.set(dataWithImage);

  // save() menjalankan validasi silang; currentStock tidak ikut ditulis ulang
  const result = (await product.save()).toObject();
  return result;
}

export const deactivateProduct = async (id: string) => {
  assertId(id);

  const product = await ProductModel.findById(id).lean();
  if (!product || !product.isActive) throw notFound("Barang");
  if (product.currentStock > 0) {
    throw new AppError(ErrorCode.CONFLICT, "Barang masih punya stok, tidak bisa dinonaktifkan");
  }

  const deactive = await ProductModel.findOneAndUpdate(
    { _id: id, currentStock: 0 },
    { isActive: false },
    { returnDocument: "after" },
  ).lean();

  if (!deactive) throw new AppError(ErrorCode.CONFLICT, "Stok berubah, silakan coba lagi");

  return deactive;
}
