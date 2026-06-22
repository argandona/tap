import { describe, it, expect, vi } from "vitest";

// metrics importa @/lib/prisma (instancia el cliente). Lo mockeamos para
// testear solo la lógica pura.
vi.mock("@/lib/prisma", () => ({ prisma: {} }));

import {
  conversionRatio,
  formatRatio,
  isHistoryPeriod,
} from "@/lib/metrics";

describe("conversionRatio (decisión 5)", () => {
  it("0 escaneos → ratio 0 (nunca divide por cero)", () => {
    expect(conversionRatio(0, 0)).toBe(0);
    expect(conversionRatio(0, 5)).toBe(0);
  });

  it("calcula clics/escaneos", () => {
    expect(conversionRatio(10, 5)).toBe(0.5);
    expect(conversionRatio(4, 1)).toBe(0.25);
    expect(conversionRatio(3, 3)).toBe(1);
  });
});

describe("formatRatio", () => {
  it("formatea como porcentaje con un decimal", () => {
    expect(formatRatio(0)).toBe("0.0%");
    expect(formatRatio(0.5)).toBe("50.0%");
    expect(formatRatio(1)).toBe("100.0%");
  });
});

describe("isHistoryPeriod", () => {
  it("acepta day/week/month y rechaza el resto", () => {
    expect(isHistoryPeriod("day")).toBe(true);
    expect(isHistoryPeriod("week")).toBe(true);
    expect(isHistoryPeriod("month")).toBe(true);
    expect(isHistoryPeriod("year")).toBe(false);
    expect(isHistoryPeriod(undefined)).toBe(false);
  });
});
