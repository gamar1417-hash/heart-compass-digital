import { describe, expect, it } from "vitest";
import { NAR_LAYERS, reflectionTotals } from "./nar-model";

describe("private symbolic reflections", () => {
  it("has exactly seven distinct layers", () => {
    expect(NAR_LAYERS.map((layer) => layer.id)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
  it("separates daily from cumulative records", () => {
    const result = reflectionTotals([
      { id: "a", day: "2026-11-30", layer: 1, repaired: false },
      { id: "b", day: "2026-11-29", layer: 7, repaired: false },
    ], "2026-11-30");
    expect(result.today).toBe(1);
    expect(result.lifetime).toBe(2);
    expect(result.layers[6]?.lifetime).toBe(1);
  });
  it("a repair reduces pending reviews without erasing cumulative history", () => {
    const entries = [{ id: "a", day: "2026-11-30", layer: 3, repaired: false }];
    expect(reflectionTotals(entries, "2026-11-30").pending).toBe(1);
    const result = reflectionTotals([{ ...entries[0], id: "a", day: "2026-11-30", layer: 3, repaired: true }], "2026-11-30");
    expect(result.pending).toBe(0);
    expect(result.repaired).toBe(1);
    expect(result.lifetime).toBe(1);
  });
});