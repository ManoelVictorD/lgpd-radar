import { describe, expect, it } from 'vitest';
import {
  clampRisk,
  findingsByArticle,
  overallRisk,
  priorityScore,
  rankFindings,
  riskDistribution,
  riskSummary,
  severityForRisk,
} from '../src/lib/risk.js';

describe('severityForRisk', () => {
  it('classifica as faixas corretamente', () => {
    expect(severityForRisk(0).key).toBe('low');
    expect(severityForRisk(39).key).toBe('low');
    expect(severityForRisk(40).key).toBe('medium');
    expect(severityForRisk(59).key).toBe('medium');
    expect(severityForRisk(60).key).toBe('high');
    expect(severityForRisk(79).key).toBe('high');
    expect(severityForRisk(80).key).toBe('critical');
    expect(severityForRisk(100).key).toBe('critical');
  });

  it('limita valores fora de 0–100', () => {
    expect(severityForRisk(-5).key).toBe('low');
    expect(severityForRisk(150).key).toBe('critical');
    expect(severityForRisk(Number.NaN).key).toBe('low');
  });
});

describe('clampRisk', () => {
  it('arredonda e limita', () => {
    expect(clampRisk(72.6)).toBe(73);
    expect(clampRisk('alto')).toBe(0);
  });
});

describe('priorityScore', () => {
  it('crítico com alto impacto e baixo esforço tem prioridade máxima', () => {
    expect(priorityScore({ severity: 'critical', impact: 5, effort: 1 })).toBe(100);
  });

  it('baixo com pouco impacto e muito esforço tem prioridade baixa', () => {
    expect(priorityScore({ severity: 'low', impact: 1, effort: 5 })).toBe(8);
  });

  it('severidade pesa mais que esforço', () => {
    const critical = priorityScore({ severity: 'critical', impact: 3, effort: 5 });
    const low = priorityScore({ severity: 'low', impact: 5, effort: 1 });
    expect(critical).toBeGreaterThan(low);
  });

  it('nunca sai de 0–100', () => {
    expect(priorityScore({ severity: 'critical', impact: 5, effort: 0 })).toBeLessThanOrEqual(100);
    expect(priorityScore({ severity: 'low', impact: 1, effort: 99 })).toBeGreaterThanOrEqual(0);
  });
});

describe('rankFindings', () => {
  it('ordena do mais urgente ao menos urgente', () => {
    const ranked = rankFindings([
      { id: 'F-2', severity: 'low', impact: 1, effort: 5 },
      { id: 'F-1', severity: 'critical', impact: 5, effort: 1 },
      { id: 'F-3', severity: 'high', impact: 4, effort: 2 },
    ]);
    expect(ranked.map((f) => f.id)).toEqual(['F-1', 'F-3', 'F-2']);
    expect(ranked[0].priority).toBe(100);
  });

  it('desempata por id e não muta o array original', () => {
    const input = [
      { id: 'F-B', severity: 'high', impact: 3, effort: 2 },
      { id: 'F-A', severity: 'high', impact: 3, effort: 2 },
    ];
    const ranked = rankFindings(input);
    expect(ranked.map((f) => f.id)).toEqual(['F-A', 'F-B']);
    expect(input[0].id).toBe('F-B');
  });
});

describe('overallRisk', () => {
  it('pondera nós com mais achados', () => {
    const nodes = [
      { id: 'a', risk: 90 },
      { id: 'b', risk: 10 },
    ];
    const plain = overallRisk(nodes, []);
    const weighted = overallRisk(nodes, [{ nodeId: 'a' }, { nodeId: 'a' }]);
    expect(plain).toBe(50);
    expect(weighted).toBeGreaterThan(plain);
  });

  it('retorna 0 sem nós', () => {
    expect(overallRisk([], [])).toBe(0);
  });
});

describe('riskDistribution', () => {
  it('conta nós por faixa', () => {
    expect(
      riskDistribution([{ risk: 10 }, { risk: 50 }, { risk: 70 }, { risk: 90 }, { risk: 95 }]),
    ).toEqual({ low: 1, medium: 1, high: 1, critical: 2 });
  });
});

describe('findingsByArticle', () => {
  it('agrupa achados por artigo', () => {
    expect(
      findingsByArticle([
        { article: 'Art. 46' },
        { article: 'Art. 46' },
        { article: 'Art. 11' },
      ]),
    ).toEqual({ 'Art. 46': 2, 'Art. 11': 1 });
  });
});

describe('riskSummary', () => {
  it('gera resumo coerente com o risco geral', () => {
    const summary = riskSummary(
      [
        { id: 'a', risk: 90 },
        { id: 'b', risk: 85 },
      ],
      [{ nodeId: 'a' }],
    );
    expect(summary.overall).toBeGreaterThanOrEqual(80);
    expect(summary.band).toBe('Crítico');
    expect(summary.criticalNodes).toBe(2);
    expect(summary.headline).toMatch(/imediata/);
  });
});
