// console-silencioso.test.js — regressão A69 do achado A39 (14/12/2026):
// src/main.js tinha console.error no caminho de cenário inválido, o que
// quebra o console totalmente silencioso fora do fluxo feliz. Esta trava
// falha se qualquer console.* voltar ao código de navegador (src/ e
// index.html); o erro de validação vive só na UI (resumo-texto).
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

function arquivos(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const url = new URL(`${e.name}${e.isDirectory() ? '/' : ''}`, dir);
    return e.isDirectory() ? arquivos(url) : [url];
  });
}

describe('A39 — console do navegador silencioso (regressão A69)', () => {
  it('nenhum console.* em src/ nem em index.html', () => {
    const alvos = [
      ...arquivos(new URL('../src/', import.meta.url)),
      new URL('../index.html', import.meta.url),
    ].filter((u) => /\.(js|html)$/.test(u.pathname));
    expect(alvos.length).toBeGreaterThan(0);
    for (const url of alvos) {
      const texto = readFileSync(url, 'utf-8');
      expect(texto, url.pathname).not.toMatch(/\bconsole\s*\./);
    }
  });
});

describe('A7 — frame-buster (regressão auditoria 15/12/2026)', () => {
  it('src/main.js tem frame-buster sem lançar erro', () => {
    const texto = readFileSync(new URL('../src/main.js', import.meta.url), 'utf-8');
    expect(texto).toMatch(/window\.top !== window\.self/);
    expect(texto).not.toMatch(/throw new Error\(['"]embutido/);
  });
});
