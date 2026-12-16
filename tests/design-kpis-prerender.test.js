/** Regressão design 16/12/2026: cenário 404/KPIs "—" na abertura.
 * KPIs do cenário padrão pré-renderizados; fetch relativo ./data. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const main = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
describe("KPIs pré-renderizados", () => {
  it("sem traço inicial e risco do cenário padrão", () => {
    expect(/id="kpi-[^"]*">—</.test(html)).toBe(false);
    expect(html).toContain('id="resumo-valor">70/100 — Alto<');
  });
  it("cenário por caminho relativo (sem 404 em subpath)", () => {
    expect(main).toContain("'./data/scenario.json'");
  });
});
