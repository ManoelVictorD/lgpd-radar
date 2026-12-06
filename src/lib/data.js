/**
 * Validação e integridade dos dados sintéticos do cenário (JSON).
 * Regras: ids únicos, arestas apontando para nós existentes, achados
 * apontando para nós existentes, artigos da LGPD conhecidos, riscos 0–100.
 * Testado em `tests/data.test.js`.
 */

export const KNOWN_ARTICLES = [
  'Art. 5º',
  'Art. 6º',
  'Art. 7º',
  'Art. 7º, I',
  'Art. 8º',
  'Art. 9º',
  'Art. 11',
  'Art. 15',
  'Art. 18',
  'Art. 37',
  'Art. 46',
  'Art. 48',
];

export const SEVERITIES = ['critical', 'high', 'medium', 'low'];

/**
 * Valida um cenário completo. Retorna a lista de erros (vazia = válido).
 * Nunca lança exceção para dados malformados — acumula os erros.
 */
export function validateScenario(scenario) {
  const errors = [];
  if (!scenario || typeof scenario !== 'object') return ['cenário ausente ou inválido'];

  const nodes = Array.isArray(scenario.nodes) ? scenario.nodes : [];
  const edges = Array.isArray(scenario.edges) ? scenario.edges : [];
  const findings = Array.isArray(scenario.findings) ? scenario.findings : [];

  if (!nodes.length) errors.push('cenário sem nós');
  if (!edges.length) errors.push('cenário sem fluxos');
  if (!findings.length) errors.push('cenário sem achados');

  const nodeIds = new Set();
  for (const node of nodes) {
    if (!node.id || typeof node.id !== 'string') {
      errors.push(`nó sem id válido: ${JSON.stringify(node).slice(0, 80)}`);
      continue;
    }
    if (nodeIds.has(node.id)) errors.push(`id de nó duplicado: ${node.id}`);
    nodeIds.add(node.id);
    if (!node.label) errors.push(`nó ${node.id} sem rótulo`);
    if (typeof node.risk !== 'number' || node.risk < 0 || node.risk > 100) {
      errors.push(`nó ${node.id} com risco fora de 0–100: ${node.risk}`);
    }
    if (!Array.isArray(node.personalData) || node.personalData.length === 0) {
      errors.push(`nó ${node.id} sem dados pessoais listados`);
    }
  }

  for (const edge of edges) {
    if (!nodeIds.has(edge.source)) errors.push(`fluxo com origem desconhecida: ${edge.source}`);
    if (!nodeIds.has(edge.target)) errors.push(`fluxo com destino desconhecido: ${edge.target}`);
    if (edge.source === edge.target) errors.push(`fluxo de um nó para ele mesmo: ${edge.source}`);
  }

  const findingIds = new Set();
  for (const finding of findings) {
    if (!finding.id) errors.push('achado sem id');
    else if (findingIds.has(finding.id)) errors.push(`id de achado duplicado: ${finding.id}`);
    else findingIds.add(finding.id);
    if (!nodeIds.has(finding.nodeId)) {
      errors.push(`achado ${finding.id} aponta para nó desconhecido: ${finding.nodeId}`);
    }
    if (!SEVERITIES.includes(finding.severity)) {
      errors.push(`achado ${finding.id} com severidade inválida: ${finding.severity}`);
    }
    if (!KNOWN_ARTICLES.includes(finding.article)) {
      errors.push(`achado ${finding.id} com artigo desconhecido: ${finding.article}`);
    }
    if (!finding.title || !finding.action) {
      errors.push(`achado ${finding.id} sem título ou ação corretiva`);
    }
    if (typeof finding.impact !== 'number' || finding.impact < 1 || finding.impact > 5) {
      errors.push(`achado ${finding.id} com impacto fora de 1–5`);
    }
    if (typeof finding.effort !== 'number' || finding.effort < 1 || finding.effort > 5) {
      errors.push(`achado ${finding.id} com esforço fora de 1–5`);
    }
  }

  return errors;
}
