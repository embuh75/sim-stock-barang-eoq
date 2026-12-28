import { Schema, model, type InferSchemaType } from "mongoose";

const supplierSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 150 },
    contactName: { type: String, trim: true, maxlength: 100 },
    phone: { type: String, trim: true, maxlength: 20 },
    email: { type: String, trim: true, lowercase: true, maxlength: 150 },
    address: { type: String, trim: true, maxlength: 500 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false },
);
 
supplierSchema.index({ name: 1 });
 
export type Supplier = InferSchemaType<typeof supplierSchema>;
export const SupplierModel = model("Supplier", supplierSchema);