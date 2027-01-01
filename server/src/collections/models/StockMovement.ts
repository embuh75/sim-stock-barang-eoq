import { Schema, model, type InferSchemaType } from "mongoose";
import { isInteger } from "../shared";
import "./User";

export const MOVEMENT_TYPES = ["IN", "OUT"] as const;
export const OUT_REASONS = ["DEMAND", "DAMAGED", "LOST"] as const;

export type MovementType = (typeof MOVEMENT_TYPES)[number];
export type OutReason = (typeof OUT_REASONS)[number];

const stockMovementSchema = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      immutable: true,
    },
    type: {
      type: String,
      enum: MOVEMENT_TYPES,
      required: true,
      immutable: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: isInteger,
      immutable: true,
    },
    reason: { type: String, enum: OUT_REASONS, immutable: true },
    stockBefore: {
      type: Number,
      required: true,
      min: 0,
      validate: isInteger,
      immutable: true,
    },
    stockAfter: {
      type: Number,
      required: true,
      min: 0,
      validate: isInteger,
      immutable: true,
    },
    supplier: {
      type: Schema.Types.ObjectId,
      ref: "Supplier",
      default: null,
      immutable: true,
    },
    referenceNumber: {
      type: String,
      trim: true,
      maxlength: 100,
      immutable: true,
    },
    note: { type: String, trim: true, maxlength: 500, immutable: true },
    occurredAt: {
      type: Date,
      required: true,
      default: Date.now,
      immutable: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    // Koreksi: buat transaksi pembalik, histori lama tidak dihapus
    reversalOf: {
      type: Schema.Types.ObjectId,
      ref: "Stock_Movement",
      immutable: true,
    },
    reversedAt: { type: Date, default: null }, // diisi pada transaksi yang dibatalkan
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);

stockMovementSchema.pre("validate", function () {
  // transaksi pembalik (koreksi) tidak butuh reason
  if (this.reversalOf) return;

  if (this.type === "OUT" && !this.reason) {
    this.invalidate("reason", "Alasan wajib diisi untuk barang keluar");
  }
  if (this.type === "IN" && this.reason) {
    this.invalidate("reason", "Alasan hanya untuk barang keluar");
  }
});

stockMovementSchema.index({ product: 1, type: 1, occurredAt: -1 }); // hitung D & riwayat
stockMovementSchema.index({ type: 1, occurredAt: -1 }); // laporan masuk/keluar
stockMovementSchema.index({ occurredAt: -1 });
stockMovementSchema.index({ reversalOf: 1 }, { unique: true, partialFilterExpression: { reversalOf: { $exists: true } } }); // Satu transaksi hanya bisa dibatalkan sekali

export type StockMovement = InferSchemaType<typeof stockMovementSchema>;
export const StockMovementModel = model("Stock_Movement", stockMovementSchema);