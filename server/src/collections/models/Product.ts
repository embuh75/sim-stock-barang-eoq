import { Schema, model, type InferSchemaType } from "mongoose";
import { HOLDING_COST_TYPES, isInteger } from "../shared";
import { required } from "zod/mini";

// H per tahun: nominal (Rp/unit/tahun) atau persen dari harga per unit
const holdingCostSchema = new Schema(
  {
    type: { type: String, enum: HOLDING_COST_TYPES, required: true },
    value: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const productSchema = new Schema(
  {
    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: 50,
    },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 1000 },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    supplier: { type: Schema.Types.ObjectId, ref: "Supplier", required: false },
    unit: { type: String, required: true, trim: true, maxlength: 20 }, // pcs, box, dll.
    unitPrice: { type: Number, min: 0, default: null }, // harga beli per unit

    // Hanya boleh diubah lewat transaksi stok, jangan dari endpoint edit barang
    currentStock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      validate: isInteger,
    },

    // Parameter EOQ: null = belum diisi (jangan dianggap 0)
    orderingCost: { type: Number, min: 0, default: null }, // S, biaya per sekali pesan
    holdingCost: { type: holdingCostSchema, default: null }, // H

    isActive: { type: Boolean, default: true },
    image: { type: String, default: null }
  },
  { timestamps: true, versionKey: false },
);

productSchema.pre("validate", function () {
  if (this.holdingCost?.type === "percent" && !this.unitPrice) {
    this.invalidate(
      "unitPrice",
      "Harga per unit wajib diisi jika biaya simpan berupa persen",
    );
  }
});

productSchema.index({ name: 1 });
productSchema.index({ category: 1, name: 1 });
productSchema.index({ supplier: 1 });

export type Product = InferSchemaType<typeof productSchema>;
export const ProductModel = model("Product", productSchema);
