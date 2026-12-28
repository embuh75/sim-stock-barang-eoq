import { CategoryModel, type Category } from "../../collections";
import { assertId, escapeRegex, paginate, type PageQuery } from "../../utils/eoq/query";
import { notFound } from "../../utils/app-error";

type CategoryType = Omit<Category, "createdAt" | "updatedAt" | "isActive">;



export async function createCategory(body: CategoryType) {
  const data = (await CategoryModel.create(body)).toObject();

  return data;
}

export const listCategory = async (query: PageQuery & { search?: string; isActive?: boolean }) => {
  const filter = { 
    isActive: query.isActive ?? true,
    ...(query.search && { name: { $regex: escapeRegex(query.search), $options: "i" }})
  };
  const { skip, meta } = paginate(await CategoryModel.countDocuments(filter), query);

  const data = await CategoryModel
    .find(filter)
    .sort({ name: 1, _id: 1 })
    .skip(skip)
    .limit(meta.limit)
    .lean();

  return { data, meta };
}

export const getCategory = async (id: string) => { 
  assertId(id);
  const doc = await CategoryModel.findById(id).lean();
  if (!doc) throw notFound("Kategori");

  return doc;
}

export const updateCategory = async (id: string, body: Partial<Body>) => {
  assertId(id);
  const doc = await CategoryModel.findById(id);
  if (!doc) throw notFound("Kategori");
  doc.set(body);

  const data = (await doc.save()).toObject();
  return data;
}

// Soft delete agar referensi pada histori tetap utuh
export const deactivateCategory = async (id: string) => {
  assertId(id); 
  const doc = await CategoryModel.findByIdAndUpdate(id, { isActive: false }, { returnDocument: "after" }).lean();
  if (!doc) throw notFound("Kategori");
  
  return doc;
}
