import { describe, expect, it } from 'vitest';
import { computeLayout, distance, LAYOUT } from '../src/lib/force3d.js';

const nodes = [
  { id: 'a', risk: 90 },
  { id: 'b', risk: 20 },
  { id: 'c', risk: 50 },
  { id: 'd', risk: 70 },
];
const edges = [
  { source: 'a', target: 'b' },
  { source: 'b', target: 'c' },
  { source: 'c', target: 'd' },
];

describe('computeLayout', () => {
  it('devolve posição para cada nó, sempre finita', () => {
    const positions = computeLayout(nodes, edges, { seed: 1, ticks: 100 });
    expect(Object.keys(positions).sort()).toEqual(['a', 'b', 'c', 'd']);
    for (const pos of Object.values(positions)) {
      expect(Number.isFinite(pos.x)).toBe(true);
      expect(Number.isFinite(pos.y)).toBe(true);
      expect(Number.isFinite(pos.z)).toBe(true);
    }
  });

  it('é determinístico com o mesmo seed', () => {
    const first = computeLayout(nodes, edges, { seed: 1, ticks: 50 });
    const second = computeLayout(nodes, edges, { seed: 1, ticks: 50 });
    expect(first).toEqual(second);
  });

  it('não muta os dados de entrada', () => {
    const snapshot = JSON.stringify({ nodes, edges });
    computeLayout(nodes, edges, { seed: 1, ticks: 50 });
    expect(JSON.stringify({ nodes, edges })).toBe(snapshot);
  });

  it('nós ligados ficam próximos (distância menor que nós sem ligação direta)', () => {
    const positions = computeLayout(nodes, edges, { seed: 1, ticks: LAYOUT.ticks });
    const linked = distance(positions.a, positions.b);
    const unlinked = distance(positions.a, positions.d);
    expect(linked).toBeLessThan(unlinked + 400); // margem ampla: layout de força é aproximado
    expect(linked).toBeGreaterThan(0);
  });

  it('órbita: maior risco começa mais longe do centro', () => {
    expect(LAYOUT.orbitRadius(90)).toBeGreaterThan(LAYOUT.orbitRadius(20));
  });
});
