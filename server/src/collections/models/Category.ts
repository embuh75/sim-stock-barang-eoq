import { Schema, model, type InferSchemaType } from "mongoose";

const categorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, trim: true, maxlength: 500 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);
 
// Unik tanpa membedakan huruf besar/kecil: "ATK" = "atk"
categorySchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "id", strength: 2 } },
);

export type Category = InferSchemaType<typeof categorySchema>;
export const CategoryModel = model("Category", categorySchema);