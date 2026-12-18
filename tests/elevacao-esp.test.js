import { describe, expect, it } from 'vitest';
import { clampRisk, countFindingsByNode, findingsByArticle, overallRisk,
  priorityScore, rankFindings, riskDistribution, riskSummary, severityForRisk }
  from '../src/lib/risk.js';

// Elevação ESP-14: fronteiras exatas que matam mutantes de comparação,
// aritmética e clamp (break de mutação elevado nesta passada).
describe('fronteiras exatas do risco', () => {
  it('clampRisk arredonda .5 para cima e limita nos extremos', () => {
    expect(clampRisk(0)).toBe(0); expect(clampRisk(100)).toBe(100);
    expect(clampRisk(39.5)).toBe(40); expect(clampRisk(39.4)).toBe(39);
    expect(clampRisk(-0.6)).toBe(0); expect(clampRisk(100.6)).toBe(100);
    expect(clampRisk(Infinity)).toBe(100); expect(clampRisk(null)).toBe(0);
    expect(clampRisk(undefined)).toBe(0); expect(clampRisk({})).toBe(0);
  });
  it('severityForRisk nas bordas 39/40 59/60 79/80', () => {
    expect(severityForRisk(39).label).toBe('Baixo');
    expect(severityForRisk(40).label).toBe('Médio');
    expect(severityForRisk(60).label).toBe('Alto');
    expect(severityForRisk(80).label).toBe('Crítico');
    expect(severityForRisk(80).color).toBe('#E11D48');
  });
  it('priorityScore fórmula exata peso*20+impacto*8-esforço*4', () => {
    expect(priorityScore({ severity: 'critical', impact: 5, effort: 1 })).toBe(100);
    expect(priorityScore({ severity: 'low', impact: 1, effort: 5 })).toBe(8);
    expect(priorityScore({ severity: 'medium', impact: 3, effort: 3 })).toBe(52);
    expect(priorityScore({ severity: 'high', impact: 2, effort: 2 })).toBe(68);
    expect(priorityScore({ severity: '__proto__', impact: 1, effort: 1 })).toBe(24);
    expect(priorityScore(null)).toBe(24);
    expect(priorityScore({ severity: 'low', impact: 99, effort: -3 })).toBe(56);
  });
  it('rankFindings ordena por prioridade e desempata por id', () => {
    const r = rankFindings([
      { id: 'b', severity: 'low', impact: 1, effort: 5 },
      { id: 'a', severity: 'low', impact: 1, effort: 5 },
      { id: 'c', severity: 'critical', impact: 5, effort: 1 },
    ]);
    expect(r.map((x) => x.id)).toEqual(['c', 'a', 'b']);
    expect(rankFindings(null)).toEqual([]);
  });
  it('overallRisk ponderado exato e vazio zero', () => {
    expect(overallRisk([], [])).toBe(0);
    expect(overallRisk([{ id: 'n1', risk: 100 }, { id: 'n2', risk: 0 }],
      [{ nodeId: 'n1' }])).toBe(67);
    expect(overallRisk([{ id: 'n1', risk: 50 }], null)).toBe(50);
  });
  it('contagens ignoram tipo errado e contam __proto__ como chave', () => {
    const c = countFindingsByNode([{ nodeId: '__proto__' }, { nodeId: 7 }, null]);
    expect(c['__proto__']).toBe(1);
    const a = findingsByArticle([{ article: 'Art. 46' }, { article: 'Art. 46' }, {}]);
    expect(a['Art. 46']).toBe(2);
  });
  it('distribuição e resumo nas bordas de headline', () => {
    expect(riskDistribution([{ risk: 0 }, { risk: 40 }, { risk: 60 }, { risk: 80 }]))
      .toEqual({ low: 1, medium: 1, high: 1, critical: 1 });
    expect(riskSummary([{ risk: 80 }], []).headline).toContain('crítico');
    expect(riskSummary([{ risk: 60 }], []).headline).toContain('alto');
    expect(riskSummary([{ risk: 40 }], []).headline).toContain('moderado');
    expect(riskSummary([{ risk: 39 }], []).headline).toContain('baixo');
    expect(riskSummary([{ risk: 80 }, { risk: 79 }], [{}, {}]).criticalNodes).toBe(1);
  });
});
