import { describe, expect, it } from 'vitest';
import { priorityScore, rankFindings } from '../src/lib/risk.js';

// ESP-14, teste baseado em lista de verificação (ISTQB CTFL v4.0,
// seção 4.4.3), passada de 2026-12-28. Regra central: a prioridade de
// correção do achado, em que severidade pesa mais, impacto soma e
// esforço alto reduz. Cobertura declarada: a lista cobre 7 de 7
// itens da regra, sendo teto da escala, piso da escala, severidade
// acima do esforço, impacto crescente, esforço crescente, entrada
// hostil sem NaN e ordenação estável do ranking por id no empate.
const LISTA = [
  {
    item: 'crítico de alto impacto e baixo esforço bate no teto 100',
    verificar: () => {
      expect(priorityScore({ severity: 'critical', impact: 5, effort: 1 })).toBe(100);
    },
  },
  {
    item: 'baixo de pouco impacto e muito esforço fica perto do piso',
    verificar: () => {
      expect(priorityScore({ severity: 'low', impact: 1, effort: 5 })).toBe(8);
    },
  },
  {
    item: 'severidade pesa mais que esforço na decisão de corrigir antes',
    verificar: () => {
      const critico = priorityScore({ severity: 'critical', impact: 3, effort: 5 });
      const baixo = priorityScore({ severity: 'low', impact: 5, effort: 1 });
      expect(critico).toBeGreaterThan(baixo);
    },
  },
  {
    item: 'impacto maior sobe a prioridade com o resto igual',
    verificar: () => {
      const menor = priorityScore({ severity: 'medium', impact: 2, effort: 3 });
      const maior = priorityScore({ severity: 'medium', impact: 4, effort: 3 });
      expect(maior).toBeGreaterThan(menor);
    },
  },
  {
    item: 'esforço maior desce a prioridade com o resto igual',
    verificar: () => {
      const facil = priorityScore({ severity: 'high', impact: 3, effort: 1 });
      const dificil = priorityScore({ severity: 'high', impact: 3, effort: 5 });
      expect(dificil).toBeLessThan(facil);
    },
  },
  {
    item: 'entrada hostil ou ausente nunca devolve NaN nem sai da escala',
    verificar: () => {
      for (const entrada of [null, undefined, 'texto', {}, { severity: '__proto__' }]) {
        const valor = priorityScore(entrada);
        expect(Number.isFinite(valor)).toBe(true);
        expect(valor).toBeGreaterThanOrEqual(0);
        expect(valor).toBeLessThanOrEqual(100);
      }
    },
  },
  {
    item: 'ranking ordena por prioridade e desempata por id de forma estável',
    verificar: () => {
      const ordenado = rankFindings([
        { id: 'b', severity: 'low', impact: 1, effort: 5 },
        { id: 'a', severity: 'low', impact: 1, effort: 5 },
        { id: 'c', severity: 'critical', impact: 5, effort: 1 },
      ]);
      expect(ordenado.map((f) => f.id)).toEqual(['c', 'a', 'b']);
      expect(rankFindings(null)).toEqual([]);
    },
  },
];

describe('ESP-14 lista de verificação da prioridade de correção', () => {
  for (const caso of LISTA) {
    it(caso.item, caso.verificar);
  }
  it('a lista executada tem os 7 itens declarados', () => {
    expect(LISTA).toHaveLength(7);
  });
});
