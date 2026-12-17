// Testes antecipatórios (A109): metamórfico + combinatorial.
import { describe, expect, it } from "vitest";
import { clampRisk, priorityScore, severityForRisk } from "../src/lib/risk.js";

describe("antecipatorios: metamorfico de risco", () => {
  it("clampRisk é idempotente e limitado a 0-100 (metamorfico)", () => {
    for (const v of [-50, 0, 42, 100, 500]) {
      expect(clampRisk(clampRisk(v))).toBe(clampRisk(v));
      expect(clampRisk(v)).toBeGreaterThanOrEqual(0);
      expect(clampRisk(v)).toBeLessThanOrEqual(100);
    }
  });
  it("severityForRisk cobre toda a faixa sem buraco (combinatorial)", () => {
    for (let risco = 0; risco <= 100; risco += 1) {
      expect(["critical", "high", "medium", "low"]).toContain(severityForRisk(risco).key);
    }
    expect(priorityScore({ severity: "critical" })).toBeGreaterThan(priorityScore({ severity: "low" }));
  });
});
