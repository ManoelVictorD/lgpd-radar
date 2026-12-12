// Teste adversário (A21) — lgpd-radar.
//
// Vetores tentados contra a lógica pura de risco e a validação do
// cenário: severidade pela cadeia de protótipo, contagens com chave
// `__proto__`, riscos NaN/Infinity/fora da faixa, cenário malformado
// e texto hostil (XSS) nos campos exibidos. O sistema deve REJEITAR
// (validação) ou tratar como dado com valor seguro — nunca devolver
// NaN, nunca perder contagem em silêncio e nunca executar nada.
//
// Executado com `npm test` (inclui este arquivo).
import { describe, expect, it } from 'vitest';
import {
  countFindingsByNode,
  findingsByArticle,
  overallRisk,
  priorityScore,
  rankFindings,
  riskDistribution,
  severityForRisk,
} from '../src/lib/risk.js';
import { validateScenario } from '../src/lib/data.js';
import { computeLayout } from '../src/lib/force3d.js';

function finding(parcial = {}) {
  return {
    id: 'f1',
    nodeId: 'n1',
    severity: 'high',
    title: 'Achado teste',
    article: 'Art. 7º',
    action: 'Corrigir.',
    articleText: 'Texto do artigo de teste.',
    impact: 3,
    effort: 2,
    ...parcial,
  };
}

function node(parcial = {}) {
  return {
    id: 'n1',
    label: 'Sistema teste',
    category: 'interno',
    owner: 'TI',
    description: 'Sistema de teste.',
    risk: 50,
    personalData: ['CPF'],
    ...parcial,
  };
}

function scenarioValido() {
  return {
    nodes: [node(), node({ id: 'n2', label: 'Outro', risk: 20 })],
    edges: [{ source: 'n1', target: 'n2', data: 'dados de teste', volume: 'diário' }],
    findings: [finding()],
  };
}

describe('vetores 1–3: severidade pela cadeia de protótipo (NaN silencioso)', () => {
  it('severidade __proto__/constructor/toString usa o peso padrão, nunca NaN', () => {
    for (const hostil of ['__proto__', 'constructor', 'toString']) {
      const score = priorityScore(finding({ severity: hostil }));
      expect(Number.isFinite(score)).toBe(true);
      expect(score).toBeGreaterThanOrEqual(0);
    }
  });

  it('rankFindings com severidade hostil ordena sem NaN', () => {
    const ranked = rankFindings([
      finding({ id: 'a', severity: '__proto__' }),
      finding({ id: 'b', severity: 'critical', impact: 5, effort: 1 }),
    ]);
    expect(ranked[0].id).toBe('b');
    for (const f of ranked) expect(Number.isFinite(f.priority)).toBe(true);
  });

  it('contagens com chave __proto__ não somem nem poluem o protótipo', () => {
    const porNo = countFindingsByNode([
      finding({ nodeId: '__proto__' }),
      finding({ nodeId: 'n1' }),
    ]);
    expect(porNo.__proto__).toBe(1);
    expect(porNo.n1).toBe(1);
    const porArtigo = findingsByArticle([
      finding({ article: '__proto__' }),
      finding({ article: 'Art. 7º' }),
    ]);
    expect(porArtigo.__proto__).toBe(1);
    expect(porArtigo['Art. 7º']).toBe(1);
    expect(({}).poluido).toBeUndefined();
  });
});

describe('vetores 4–6: riscos absurdos e texto hostil', () => {
  it('risco NaN, Infinity, negativo e string viram faixa segura, sem lançar', () => {
    expect(severityForRisk(Number.NaN).key).toBe('low');
    expect(severityForRisk(Number.POSITIVE_INFINITY).key).toBe('critical');
    expect(severityForRisk(-5).key).toBe('low');
    expect(severityForRisk('90').key).toBe('low');
    expect(severityForRisk(150).key).toBe('critical');
    expect(Number.isFinite(overallRisk([node({ risk: Number.NaN })], []))).toBe(true);
  });

  it('risco como string não infla a distribuição (vai para a faixa baixa)', () => {
    const dist = riskDistribution([node({ risk: '90' }), node({ risk: 90 })]);
    expect(dist.low).toBe(1);
    expect(dist.critical).toBe(1);
  });

  it('título com HTML hostil fica como dado (a renderização usa textContent)', () => {
    const hostil = '<img src=x onerror=alert(1)>';
    const ranked = rankFindings([finding({ title: hostil })]);
    expect(ranked[0].title).toBe(hostil);
    expect(ranked[0].title).not.toContain('&lt;');
  });

  it('layout com risco NaN/ausente devolve posições finitas', () => {
    const positions = computeLayout(
      [node({ risk: Number.NaN }), node({ id: 'n2', risk: undefined })],
      [{ source: 'n1', target: 'n2' }],
      { seed: 1 },
    );
    for (const p of Object.values(positions)) {
      expect(Number.isFinite(p.x)).toBe(true);
      expect(Number.isFinite(p.y)).toBe(true);
      expect(Number.isFinite(p.z)).toBe(true);
    }
  });
});

describe('vetores 7–10: cenário malformado (validateScenario)', () => {
  it('severidade e artigo hostis são rejeitados', () => {
    const c1 = scenarioValido();
    c1.findings = [finding({ severity: '__proto__' })];
    expect(validateScenario(c1).join(' ')).toMatch(/severidade inválida/);
    const c2 = scenarioValido();
    c2.findings = [finding({ article: 'Art. 999' })];
    expect(validateScenario(c2).join(' ')).toMatch(/artigo desconhecido/);
  });

  it('risco fora de 0–100, NaN e string são rejeitados', () => {
    for (const hostil of [101, -1, Number.NaN, '90', null]) {
      const c = scenarioValido();
      c.nodes = [node({ risk: hostil })];
      expect(validateScenario(c).length).toBeGreaterThan(0);
    }
  });

  it('ids duplicados, aresta para nó desconhecido e self-loop são rejeitados', () => {
    const c1 = scenarioValido();
    c1.nodes = [node(), node()];
    expect(validateScenario(c1).join(' ')).toMatch(/duplicado/);
    const c2 = scenarioValido();
    c2.edges = [{ source: 'n1', target: 'fantasma' }];
    expect(validateScenario(c2).join(' ')).toMatch(/desconhecido/);
    const c3 = scenarioValido();
    c3.edges = [{ source: 'n1', target: 'n1' }];
    expect(validateScenario(c3).join(' ')).toMatch(/ele mesmo/);
    const c4 = scenarioValido();
    c4.findings = [finding({ nodeId: 'fantasma' })];
    expect(validateScenario(c4).join(' ')).toMatch(/desconhecido/);
  });

  it('impacto/esforço fora de 1–5 e achado sem título são rejeitados', () => {
    const c1 = scenarioValido();
    c1.findings = [finding({ impact: 0 }), finding({ id: 'f2', impact: 6 })];
    expect(validateScenario(c1).length).toBeGreaterThan(0);
    const c2 = scenarioValido();
    c2.findings = [finding({ title: '' })];
    expect(validateScenario(c2).join(' ')).toMatch(/sem título/);
  });

  it('cenário válido passa (controle positivo)', () => {
    expect(validateScenario(scenarioValido())).toEqual([]);
  });
});

describe('regressão auditoria 12/12 frente 3 grupo C', () => {
  it('validateScenario nunca lança com elementos nulos e rejeita cada um', () => {
    for (const campo of ['nodes', 'edges', 'findings']) {
      const c = scenarioValido();
      c[campo] = [...c[campo], null];
      expect(() => validateScenario(c)).not.toThrow();
      expect(validateScenario(c).length).toBeGreaterThan(0);
    }
    const c = scenarioValido();
    c.nodes = [...c.nodes, 'texto', 42];
    expect(validateScenario(c).length).toBeGreaterThan(0);
  });

  it('NaN em risco/impacto/esforço é rejeitado (não passa como válido)', () => {
    const c1 = scenarioValido();
    c1.nodes[0].risk = Number.NaN;
    expect(validateScenario(c1).join(' ')).toMatch(/risco fora/);
    const c2 = scenarioValido();
    c2.findings[0].impact = Number.NaN;
    expect(validateScenario(c2).join(' ')).toMatch(/impacto fora/);
    const c3 = scenarioValido();
    c3.findings[0].effort = Number.POSITIVE_INFINITY;
    expect(validateScenario(c3).join(' ')).toMatch(/esforço fora/);
  });

  it('campos renderizados ausentes ou de tipo errado são rejeitados', () => {
    const c = scenarioValido();
    delete c.nodes[0].category;
    delete c.nodes[0].owner;
    delete c.nodes[0].description;
    c.nodes[0].label = 123;
    c.nodes[0].personalData = [123, null];
    delete c.findings[0].articleText;
    delete c.edges[0].data;
    delete c.edges[0].volume;
    const erros = validateScenario(c).join(' ');
    expect(erros).toMatch(/categoria/);
    expect(erros).toMatch(/responsável/);
    expect(erros).toMatch(/descrição/);
    expect(erros).toMatch(/dados pessoais/);
    expect(erros).toMatch(/texto do artigo/);
    expect(erros).toMatch(/volume/);
  });

  it('funções de risco não lançam com nulos nem ids não-texto', () => {
    expect(Number.isFinite(priorityScore(null))).toBe(true);
    expect(() =>
      rankFindings([
        { severity: 'high', impact: 3, effort: 2 },
        { id: 2, severity: 'high', impact: 3, effort: 2 },
        null,
      ]),
    ).not.toThrow();
    expect(rankFindings(null)).toEqual([]);
    expect(overallRisk([null, node()], [null])).toBe(50);
    expect(countFindingsByNode([null, { nodeId: '__proto__' }])['__proto__']).toBe(1);
  });

  it('layout com id __proto__ e risco NaN devolve posição própria finita', () => {
    const positions = computeLayout(
      [node({ id: '__proto__', risk: Number.NaN }), null],
      [null, { source: '__proto__', target: 'fantasma' }],
      { seed: 1, ticks: Number.POSITIVE_INFINITY },
    );
    expect(Object.prototype.hasOwnProperty.call(positions, '__proto__')).toBe(true);
    expect(Number.isFinite(positions['__proto__'].x)).toBe(true);
    expect({}.polluted).toBeUndefined();
  });
});
