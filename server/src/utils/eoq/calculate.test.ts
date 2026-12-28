/* import { describe, expect, test } from "bun:test";
import { calculateEoq } from "../../modules/eoq/service";

describe("calculateEoq", () => {
  test("D=1000, S=50, H=4", () => {
    const r = calculateEoq({ annualDemand: 1000, orderingCost: 50, holdingCost: 4 });
    expect(r.eoq).toBeCloseTo(158.11, 2);
    expect(r.recommendedQuantity).toBe(158);
    expect(r.totalRelevantCost).toBeCloseTo(632.46, 1);
  });

  test("menolak H = 0", () => {
    expect(() => calculateEoq({ annualDemand: 10, orderingCost: 10, holdingCost: 0 })).toThrow();
  });
}); */
