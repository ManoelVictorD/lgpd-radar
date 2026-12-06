/**
 * Layout de força 3D (d3-force-3d) para a galáxia de risco.
 * Recebe nós e arestas do cenário e devolve posições x/y/z.
 * Regras: nunca muta os dados de entrada; posições sempre finitas;
 * nós de maior risco ficam mais afastados do centro (órbita externa).
 */
import { forceCenter, forceLink, forceManyBody, forceSimulation, forceX, forceY, forceZ } from 'd3-force-3d';

export const LAYOUT = {
  ticks: 300,
  linkDistance: 90,
  chargeStrength: -260,
  // Raio da "órbita" por faixa de risco: quanto maior o risco,
  // mais longe do centro — o perigo fica na periferia, visível.
  orbitRadius: (risk) => 40 + (risk / 100) * 160,
};

/**
 * Calcula o layout. `seed` opcional: quando informado, as posições
 * iniciais são determinísticas (útil para testes e depuração).
 */
export function computeLayout(nodes, edges, { ticks = LAYOUT.ticks, seed = null } = {}) {
  const simNodes = nodes.map((node, i) => {
    const angle = seed === null ? Math.random() * Math.PI * 2 : (i * 2.39996) % (Math.PI * 2);
    const radius = LAYOUT.orbitRadius(node.risk ?? 50);
    return {
      id: node.id,
      risk: node.risk ?? 50,
      x: Math.cos(angle) * radius,
      y: (seed === null ? Math.random() - 0.5 : Math.sin(i * 1.7)) * 60,
      z: Math.sin(angle) * radius,
    };
  });
  const simLinks = edges.map((edge) => ({ source: edge.source, target: edge.target }));

  const simulation = forceSimulation(simNodes)
    .force('link', forceLink(simLinks).id((d) => d.id).distance(LAYOUT.linkDistance).strength(0.6))
    .force('charge', forceManyBody().strength(LAYOUT.chargeStrength))
    .force('center', forceCenter(0, 0, 0))
    .force('x', forceX(0).strength(0.04))
    .force('y', forceY(0).strength(0.04))
    .force('z', forceZ(0).strength(0.04))
    .stop();

  for (let i = 0; i < ticks; i += 1) simulation.tick();

  const positions = {};
  for (const node of simNodes) {
    positions[node.id] = {
      x: finite(node.x),
      y: finite(node.y),
      z: finite(node.z),
    };
  }
  return positions;
}

function finite(value) {
  return Number.isFinite(value) ? value : 0;
}

/** Distância euclidiana entre dois nós no layout (para testes). */
export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}
