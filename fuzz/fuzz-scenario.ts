// Alvo de fuzzing A46 (fast-check): validação e lógica de risco do cenário.
//
// O cenário chega como JSON (public/data/scenario.json, via fetch) e é
// validado por `validateScenario` antes de qualquer renderização; as
// funções de risco (`rankFindings`, `priorityScore`, `overallRisk`,
// `countFindingsByNode`) operam sobre esses dados. O property gera
// cenários e achados arbitrários (objetos, no formato do schema) e exige:
// - `validateScenario` nunca lança (devolve a lista de erros);
// - as funções de risco nunca lançam e devolvem valores em 0–100.
// Qualquer exceção é um crash e falha o fuzzing.
//
// Limite documentado do escopo: elementos nulos dentro dos arrays
// (ex.: findings: [null]) fazem `validateScenario`/`rankFindings`
// lançar TypeError — verificado ao vivo em 10/12/2026. É um gap de
// robustez em src/lib/data.js e src/lib/risk.js (fora do escopo deste
// lote, que só toca arquivos de fuzzing/CI); o property cobre o formato
// do schema (arrays de objetos) e o achado está registrado na evidência.
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { validateScenario } from '../src/lib/data.js';
import {
  countFindingsByNode,
  overallRisk,
  priorityScore,
  rankFindings,
} from '../src/lib/risk.js';

const FUZZ_RUNS = Number(process.env.FUZZ_RUNS ?? 1000);

const arbNode = fc.record({
  id: fc.string(),
  label: fc.string(),
  risk: fc.oneof(fc.integer(), fc.double(), fc.string(), fc.boolean()),
  personalData: fc.oneof(fc.array(fc.string()), fc.string()),
  category: fc.string(),
});

const arbFinding = fc.record({
  id: fc.string(),
  nodeId: fc.string(),
  severity: fc.oneof(
    fc.constant('critical'),
    fc.constant('high'),
    fc.constant('medium'),
    fc.constant('low'),
    fc.string(),
  ),
  impact: fc.oneof(fc.integer(), fc.double(), fc.string()),
  effort: fc.oneof(fc.integer(), fc.double(), fc.string()),
  article: fc.string(),
  title: fc.string(),
  action: fc.string(),
});

const arbScenario = fc.record({
  nodes: fc.array(arbNode),
  edges: fc.array(fc.record({ source: fc.string(), target: fc.string() })),
  findings: fc.array(arbFinding),
});

describe('fuzz: cenário e risco', () => {
  it('validateScenario nunca lança e devolve lista de strings', () => {
    fc.assert(
      fc.property(arbScenario, (scenario) => {
        const errors = validateScenario(scenario);
        expect(Array.isArray(errors)).toBe(true);
        for (const e of errors) expect(typeof e).toBe('string');
      }),
      { numRuns: FUZZ_RUNS },
    );
  });

  it('funções de risco nunca lançam e ficam em 0–100', () => {
    fc.assert(
      fc.property(fc.array(arbNode), fc.array(arbFinding), (nodes, findings) => {
        const ranked = rankFindings(findings);
        expect(Array.isArray(ranked)).toBe(true);
        for (const f of ranked) {
          expect(f.priority).toBeGreaterThanOrEqual(0);
          expect(f.priority).toBeLessThanOrEqual(100);
        }
        const overall = overallRisk(nodes, findings);
        expect(overall).toBeGreaterThanOrEqual(0);
        expect(overall).toBeLessThanOrEqual(100);
        const counts = countFindingsByNode(findings);
        expect(typeof counts).toBe('object');
        for (const f of findings) {
          const p = priorityScore(f);
          expect(p).toBeGreaterThanOrEqual(0);
          expect(p).toBeLessThanOrEqual(100);
        }
      }),
      { numRuns: FUZZ_RUNS },
    );
  });
});
