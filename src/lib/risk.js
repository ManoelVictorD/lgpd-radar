/**
 * Lógica pura de risco LGPD — sem dependência de DOM ou de Three.js.
 * Tudo aqui é testado em `tests/risk.test.js`.
 */

/** Faixas de risco (0–100) → severidade. */
export const SEVERITY_BANDS = [
  { max: 39, key: 'low', label: 'Baixo', color: '#A78BFA' },
  { max: 59, key: 'medium', label: 'Médio', color: '#E879F9' },
  { max: 79, key: 'high', label: 'Alto', color: '#C026D3' },
  { max: 100, key: 'critical', label: 'Crítico', color: '#E11D48' },
];

export function severityForRisk(risk) {
  const value = clampRisk(risk);
  return SEVERITY_BANDS.find((band) => value <= band.max);
}

export function clampRisk(risk) {
  if (typeof risk !== 'number' || Number.isNaN(risk)) return 0;
  return Math.max(0, Math.min(100, Math.round(risk)));
}

/** Peso de cada severidade de achado no cálculo de prioridade. */
export const SEVERITY_WEIGHTS = { critical: 4, high: 3, medium: 2, low: 1 };

/**
 * Prioridade de correção de um achado (0–100).
 * Severidade pesa mais, impacto em seguida; esforço alto reduz a prioridade.
 * Fórmula documentada — mudar aqui exige atualizar os testes e o README.
 */
function asRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? value : {};
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

export function priorityScore(findingInput) {
  const finding = asRecord(findingInput);
  // Guarda por propriedade PRÓPRIA: SEVERITY_WEIGHTS['__proto__'] /
  // ['constructor'] / ['toString'] devolveriam valores herdados (objeto
  // ou função) pelo `??`, e o peso viraria NaN silencioso. Sem a guarda,
  // uma severidade fora da lista corrompia a ordenação do ranking.
  const weight = Object.prototype.hasOwnProperty.call(SEVERITY_WEIGHTS, finding.severity)
    ? SEVERITY_WEIGHTS[finding.severity]
    : 1;
  const impact = clampInt(finding.impact, 1, 5);
  const effort = clampInt(finding.effort, 1, 5);
  const raw = weight * 20 + impact * 8 - effort * 4;
  return Math.max(0, Math.min(100, raw));
}

function clampInt(value, min, max) {
  if (typeof value !== 'number' || Number.isNaN(value)) return min;
  return Math.max(min, Math.min(max, Math.round(value)));
}

/** Ordena achados do mais urgente para o menos urgente (estável, por id). */
export function rankFindings(findings) {
  return asArray(findings)
    .map((finding) => ({ ...asRecord(finding), priority: priorityScore(finding) }))
    .sort(
      (a, b) =>
        b.priority - a.priority ||
        String(a.id ?? '').localeCompare(String(b.id ?? '')),
    );
}

/** Risco geral do cenário: média ponderada pelo nº de achados do nó. */
export function overallRisk(nodesInput, findings) {
  const nodes = asArray(nodesInput).filter(
    (node) => typeof node === 'object' && node !== null,
  );
  if (!nodes.length) return 0;
  const findingsByNode = countFindingsByNode(findings);
  let weighted = 0;
  let weightSum = 0;
  for (const node of nodes) {
    const weight = 1 + (findingsByNode[node.id] ?? 0);
    weighted += clampRisk(node.risk) * weight;
    weightSum += weight;
  }
  return Math.round(weighted / weightSum);
}

export function countFindingsByNode(findings) {
  // Objeto de protótipo nulo: counts['__proto__'] = 1 precisa criar uma
  // chave normal — num objeto comum a atribuição some em silêncio (o
  // achado desaparece da contagem) ou, com objeto, poluiria o protótipo.
  const counts = Object.create(null);
  for (const finding of asArray(findings)) {
    const nodeId = asRecord(finding).nodeId;
    if (typeof nodeId !== 'string') continue;
    counts[nodeId] = (counts[nodeId] ?? 0) + 1;
  }
  return counts;
}

/** Distribuição de nós por faixa de severidade. */
export function riskDistribution(nodes) {
  const dist = { low: 0, medium: 0, high: 0, critical: 0 };
  for (const node of asArray(nodes)) {
    dist[severityForRisk(asRecord(node).risk).key] += 1;
  }
  return dist;
}

/** Contagem de achados por artigo da LGPD. */
export function findingsByArticle(findings) {
  // Mesmo motivo de countFindingsByNode: objeto de protótipo nulo para
  // que um artigo `__proto__` seja contado como chave normal.
  const counts = Object.create(null);
  for (const finding of asArray(findings)) {
    const article = asRecord(finding).article;
    if (typeof article !== 'string') continue;
    counts[article] = (counts[article] ?? 0) + 1;
  }
  return counts;
}

/** Resumo em linguagem simples para o cabeçalho do painel. */
export function riskSummary(nodesInput, findingsInput) {
  const nodes = asArray(nodesInput);
  const findings = asArray(findingsInput);
  const overall = overallRisk(nodes, findings);
  const band = severityForRisk(overall);
  const criticalNodes = nodes.filter(
    (n) => clampRisk(asRecord(n).risk) >= 80,
  ).length;
  return {
    overall,
    band: band.label,
    color: band.color,
    criticalNodes,
    totalNodes: nodes.length,
    totalFindings: findings.length,
    headline:
      overall >= 80
        ? 'Risco crítico: há pontos que precisam de ação imediata.'
        : overall >= 60
          ? 'Risco alto: há achados importantes para corrigir nesta semana.'
          : overall >= 40
            ? 'Risco moderado: a base está no caminho, mas há pontos a ajustar.'
            : 'Risco baixo: cenário sob controle — mantenha a rotina.',
  };
}
