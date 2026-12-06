import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { validateScenario } from '../src/lib/data.js';

const scenario = JSON.parse(readFileSync(new URL('../public/data/scenario.json', import.meta.url), 'utf-8'));

describe('cenário sintético (public/data/scenario.json)', () => {
  it('é válido segundo as regras de integridade', () => {
    expect(validateScenario(scenario)).toEqual([]);
  });

  it('tem tamanho realista de PME', () => {
    expect(scenario.nodes.length).toBeGreaterThanOrEqual(10);
    expect(scenario.nodes.length).toBeLessThanOrEqual(20);
    expect(scenario.edges.length).toBeGreaterThanOrEqual(scenario.nodes.length);
    expect(scenario.findings.length).toBeGreaterThanOrEqual(8);
  });

  it('declara que é fictício', () => {
    expect(scenario.meta.company.fictitious).toBe(true);
    expect(scenario.meta.note).toMatch(/sintético/i);
  });

  it('todo nó tem dono, categoria e dados pessoais', () => {
    for (const node of scenario.nodes) {
      expect(node.owner, node.id).toBeTruthy();
      expect(node.category, node.id).toBeTruthy();
      expect(node.personalData.length, node.id).toBeGreaterThan(0);
    }
  });

  it('todo achado tem artigo, ação corretiva e texto do artigo', () => {
    for (const finding of scenario.findings) {
      expect(finding.articleText.length, finding.id).toBeGreaterThan(20);
      expect(finding.action.length, finding.id).toBeGreaterThan(20);
      expect(finding.title.length, finding.id).toBeGreaterThan(10);
    }
  });

  it('há pelo menos um achado crítico e um de dado sensível (art. 11)', () => {
    expect(scenario.findings.some((f) => f.severity === 'critical')).toBe(true);
    expect(scenario.findings.some((f) => f.article === 'Art. 11')).toBe(true);
  });
});

describe('validateScenario — casos de erro', () => {
  it('rejeita aresta para nó inexistente', () => {
    const errors = validateScenario({
      nodes: [{ id: 'a', label: 'A', risk: 10, personalData: ['nome'] }],
      edges: [{ source: 'a', target: 'fantasma' }],
      findings: [{ id: 'F-1', nodeId: 'a', severity: 'low', article: 'Art. 46', title: 'T', action: 'A', impact: 1, effort: 1 }],
    });
    expect(errors.some((e) => e.includes('fantasma'))).toBe(true);
  });

  it('rejeita achado com artigo desconhecido e id duplicado', () => {
    const errors = validateScenario({
      nodes: [{ id: 'a', label: 'A', risk: 10, personalData: ['nome'] }],
      edges: [{ source: 'a', target: 'a' }],
      findings: [
        { id: 'F-1', nodeId: 'a', severity: 'low', article: 'Art. 99', title: 'T', action: 'A', impact: 1, effort: 1 },
        { id: 'F-1', nodeId: 'a', severity: 'low', article: 'Art. 46', title: 'T', action: 'A', impact: 1, effort: 1 },
      ],
    });
    expect(errors.length).toBeGreaterThanOrEqual(3);
  });

  it('não lança exceção com cenário vazio', () => {
    expect(() => validateScenario(null)).not.toThrow();
    expect(validateScenario(null).length).toBeGreaterThan(0);
    expect(validateScenario({}).length).toBeGreaterThan(0);
  });
});
