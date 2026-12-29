import { Schema, model, type InferSchemaType } from "mongoose";
import { HOLDING_COST_TYPES } from "../shared";

export const DEMAND_SOURCES = ["auto", "manual"] as const;

const positive = { type: Number, required: true, min: [Number.MIN_VALUE, "{PATH} harus lebih dari 0"] } as const;
const result = { type: Number, required: true, min: 0 } as const;

// Snapshot: input & hasil disalin agar laporan lama tidak berubah saat data barang diubah
const eoqCalculationSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    periodStart: { type: Date, required: true },
    periodEnd: { type: Date, required: true },
 
    // Input
    demandSource: { type: String, enum: DEMAND_SOURCES, required: true },
    periodDemand: positive, // permintaan selama periode
    annualDemand: positive, // D
    orderingCost: positive, // S
    holdingCostType: { type: String, enum: HOLDING_COST_TYPES, required: true },
    holdingCostValue: positive, // nominal atau persen sesuai tipe
    unitPrice: { type: Number, min: 0, default: null },
    annualHoldingCostPerUnit: positive, // H
 
    // Hasil
    eoq: result, // Q* belum dibulatkan
    recommendedQuantity: result, // Q* dibulatkan
    ordersPerYear: result,
    orderIntervalDays: result,
    annualOrderingCost: result,
    annualHoldingCost: result,
    totalRelevantCost: result,
 
    calculatedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);

eoqCalculationSchema.pre("validate", function () {
  if (this.periodStart && this.periodEnd && this.periodEnd < this.periodStart) {
    this.invalidate("periodEnd", "Akhir periode tidak boleh sebelum awal periode");
  }
});

eoqCalculationSchema.index({ product: 1, createdAt: -1 });
eoqCalculationSchema.index({ createdAt: -1 });

export type EoqCalculation = InferSchemaType<typeof eoqCalculationSchema>;
export const EoqCalculationModel = model("EOQ_Calculation", eoqCalculationSchema);