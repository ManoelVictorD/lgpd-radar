/**
 * Validação e integridade dos dados sintéticos do cenário (JSON).
 * Regras: ids únicos, arestas apontando para nós existentes, achados
 * apontando para nós existentes, artigos da LGPD conhecidos, riscos 0–100.
 * Testado em `tests/data.test.js`.
 */

// Frescor (elevação 16/12/2026): revisão do cenário sintético e
// dos artigos conhecidos; teste falha após 180 dias sem revisão.
export const CENARIO_ATUALIZADO_EM = '2026-12-16';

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

const MAX_NODES = 1000;
const MAX_EDGES = 5000;
const MAX_FINDINGS = 5000;
const MAX_TEXT = 2000;

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isText(value) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= MAX_TEXT;
}

/**
 * Valida um cenário completo. Retorna a lista de erros (vazia = válido).
 * Nunca lança exceção para dados malformados — acumula os erros.
 * Elementos nulos/não-objeto, números não finitos (NaN/Infinity) e
 * campos de texto ausentes ou de tipo errado são ERROS, nunca exceção
 * nem aceitação silenciosa (auditoria 12/12, frente 3 grupo C): tudo o
 * que a tela renderiza (category/owner/description/articleText/data/
 * volume) precisa existir e ser texto, senão a página mostra
 * "undefined" e o cenário passa como válido sem estar.
 */
export function validateScenario(scenario) {
  const errors = [];
  if (!isRecord(scenario)) return ['cenário ausente ou inválido'];

  const nodes = Array.isArray(scenario.nodes) ? scenario.nodes : null;
  const edges = Array.isArray(scenario.edges) ? scenario.edges : null;
  const findings = Array.isArray(scenario.findings) ? scenario.findings : null;
  if (nodes === null) errors.push('cenário sem lista de nós válida');
  if (edges === null) errors.push('cenário sem lista de fluxos válida');
  if (findings === null) errors.push('cenário sem lista de achados válida');
  const nodeList = nodes ?? [];
  const edgeList = edges ?? [];
  const findingList = findings ?? [];

  if (nodes !== null && !nodeList.length) errors.push('cenário sem nós');
  if (edges !== null && !edgeList.length) errors.push('cenário sem fluxos');
  if (findings !== null && !findingList.length) errors.push('cenário sem achados');
  if (nodeList.length > MAX_NODES) errors.push(`cenário com nós demais (máx. ${MAX_NODES})`);
  if (edgeList.length > MAX_EDGES) errors.push(`cenário com fluxos demais (máx. ${MAX_EDGES})`);
  if (findingList.length > MAX_FINDINGS) errors.push(`cenário com achados demais (máx. ${MAX_FINDINGS})`);

  const nodeIds = new Set();
  nodeList.forEach((node, index) => {
    if (!isRecord(node)) {
      errors.push(`nó ${index} inválido (não é um objeto)`);
      return;
    }
    if (!isText(node.id)) {
      errors.push(`nó sem id válido: ${JSON.stringify(node).slice(0, 80)}`);
      return;
    }
    if (nodeIds.has(node.id)) errors.push(`id de nó duplicado: ${node.id}`);
    nodeIds.add(node.id);
    if (!isText(node.label)) errors.push(`nó ${node.id} sem rótulo válido`);
    if (!isText(node.category)) errors.push(`nó ${node.id} sem categoria válida`);
    if (!isText(node.owner)) errors.push(`nó ${node.id} sem responsável válido`);
    if (!isText(node.description)) errors.push(`nó ${node.id} sem descrição válida`);
    if (typeof node.risk !== 'number' || !Number.isFinite(node.risk) || node.risk < 0 || node.risk > 100) {
      errors.push(`nó ${node.id} com risco fora de 0 a 100: ${node.risk}`);
    }
    if (
      !Array.isArray(node.personalData) ||
      node.personalData.length === 0 ||
      !node.personalData.every((item) => isText(item))
    ) {
      errors.push(`nó ${node.id} sem dados pessoais listados (textos não vazios)`);
    }
  });

  edgeList.forEach((edge, index) => {
    if (!isRecord(edge)) {
      errors.push(`fluxo ${index} inválido (não é um objeto)`);
      return;
    }
    if (!isText(edge.source) || !nodeIds.has(edge.source)) {
      errors.push(`fluxo com origem desconhecida: ${edge.source}`);
    }
    if (!isText(edge.target) || !nodeIds.has(edge.target)) {
      errors.push(`fluxo com destino desconhecido: ${edge.target}`);
    }
    if (edge.source === edge.target && isText(edge.source)) {
      errors.push(`fluxo de um nó para ele mesmo: ${edge.source}`);
    }
    if (!isText(edge.data)) errors.push(`fluxo ${edge.source}→${edge.target} sem descrição dos dados`);
    if (!isText(edge.volume)) errors.push(`fluxo ${edge.source}→${edge.target} sem volume`);
  });

  const findingIds = new Set();
  findingList.forEach((finding, index) => {
    if (!isRecord(finding)) {
      errors.push(`achado ${index} inválido (não é um objeto)`);
      return;
    }
    if (!isText(finding.id)) errors.push('achado sem id válido');
    else if (findingIds.has(finding.id)) errors.push(`id de achado duplicado: ${finding.id}`);
    else findingIds.add(finding.id);
    if (!isText(finding.nodeId) || !nodeIds.has(finding.nodeId)) {
      errors.push(`achado ${finding.id} aponta para nó desconhecido: ${finding.nodeId}`);
    }
    if (!SEVERITIES.includes(finding.severity)) {
      errors.push(`achado ${finding.id} com severidade inválida: ${finding.severity}`);
    }
    if (!KNOWN_ARTICLES.includes(finding.article)) {
      errors.push(`achado ${finding.id} com artigo desconhecido: ${finding.article}`);
    }
    if (!isText(finding.articleText)) {
      errors.push(`achado ${finding.id} sem texto do artigo`);
    }
    if (!isText(finding.title) || !isText(finding.action)) {
      errors.push(`achado ${finding.id} sem título ou ação corretiva`);
    }
    if (typeof finding.impact !== 'number' || !Number.isFinite(finding.impact) || finding.impact < 1 || finding.impact > 5) {
      errors.push(`achado ${finding.id} com impacto fora de 1 a 5`);
    }
    if (typeof finding.effort !== 'number' || !Number.isFinite(finding.effort) || finding.effort < 1 || finding.effort > 5) {
      errors.push(`achado ${finding.id} com esforço fora de 1 a 5`);
    }
  });

  return errors;
}
