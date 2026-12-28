export const HOLDING_COST_TYPES = ["nominal", "percent"] as const;
export type HoldingCostType = (typeof HOLDING_COST_TYPES)[number];

export const isInteger = {
  validator: (value: number) => Number.isSafeInteger(value),
  message: "{PATH} harus bilangan bulat",
};