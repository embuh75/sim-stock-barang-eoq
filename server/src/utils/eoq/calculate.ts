// Fungsi murni, tanpa database, mudah diuji
export interface EoqInput {
  annualDemand: number; // D: unit/tahun
  orderingCost: number; // S: biaya per sekali pesan
  holdingCost: number; // H: biaya per unit per tahun
}

export function calculateEoq({ annualDemand: D, orderingCost: S, holdingCost: H }: EoqInput) {
  if (![D, S, H].every((n) => Number.isFinite(n) && n > 0)) {
    throw new RangeError("D, S, dan H harus lebih dari 0");
  }

  const eoq = Math.sqrt((2 * D * S) / H);
  const costOf = (q: number) => (D / q) * S + (q / 2) * H;

  // Pilih pembulatan bawah/atas yang total biayanya paling kecil
  const low = Math.max(Math.floor(eoq), 1);
  const high = Math.max(Math.ceil(eoq), 1);
  const Q = costOf(low) <= costOf(high) ? low : high;

  return {
    eoq,
    recommendedQuantity: Q,
    ordersPerYear: D / Q,
    orderIntervalDays: (365 * Q) / D,
    annualOrderingCost: (D / Q) * S,
    annualHoldingCost: (Q / 2) * H,
    totalRelevantCost: costOf(Q),
  };
}
