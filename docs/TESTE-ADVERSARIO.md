# Teste adversário — lgpd-radar (baseline A21)

Vetores tentados contra a lógica pura de risco (`src/lib/risk.js`), a
validação do cenário (`src/lib/data.js`), o layout 3D (`src/lib/force3d.js`)
e a renderização (`src/main.js`). Executados de verdade em
`tests/adversario.test.js` (`npm test`).

## Resultado

**12 vetores, 12 passam.** 3 deles só passam depois da correção de
2026-12-07 (falhavam no código original — verificado rodando a suíte
contra o `risk.js` do `main` antes da correção: 3 falharam, 9 passaram).

## Vetores e resultados

| # | Vetor | Resultado |
|---|---|---|
| 1 | Severidade `__proto__` / `constructor` / `toString` em `priorityScore` | **BLOQUEADO (corrigido)** — antes devolvia NaN silencioso (`SEVERITY_WEIGHTS[x] ?? 1` devolvia o valor herdado); agora usa guarda por propriedade própria e peso padrão 1 |
| 2 | `rankFindings` com severidade hostil | **BLOQUEADO (corrigido)** — ordenação sem NaN; o achado crítico real continua no topo |
| 3 | Contagem por nó/artigo com chave `__proto__` | **BLOQUEADO (corrigido)** — antes a contagem sumia em silêncio num objeto comum; agora os mapas usam `Object.create(null)` e a chave é contada normalmente. Sem poluição de protótipo |
| 4 | Risco NaN, Infinity, negativo e string (`"90"`) | **TRATADO** — `clampRisk` vira 0 (faixa baixa) ou 100 (crítico, para Infinity/150); nunca lança, nunca vira NaN |
| 5 | Risco como string na distribuição | **TRATADO** — `"90"` vai para a faixa baixa (não infla o crítico) |
| 6 | Título com `<img src=x onerror=alert(1)>` | **TRATADO** — fica como dado; a renderização usa `textContent` (`el()` em `main.js`); os `innerHTML` do arquivo só limpam contêineres (`= ''`) |
| 7 | Layout 3D com risco NaN/ausente | **TRATADO** — `computeLayout` devolve posições finitas (`finite()`), nó vai para a origem |
| 8 | Severidade/artigo hostis no cenário | **REJEITADO** — `validateScenario` recusa severidade fora da lista e artigo desconhecido |
| 9 | Risco 101, −1, NaN, `"90"`, `null` no nó | **REJEITADO** — fora de 0–100 ou não-numérico |
| 10 | Id de nó duplicado, aresta para nó fantasma, self-loop, achado para nó fantasma | **REJEITADO** — todos com mensagem específica |
| 11 | Impacto/esforço fora de 1–5, achado sem título | **REJEITADO** |
| 12 | Cenário válido (controle positivo) | **ACEITO** — `validateScenario` retorna `[]` |

## Notas

- A validação do cenário é o ponto de estrangulamento: dado que não
  passa por `validateScenario` não chega à galáxia. A correção do
  vetor 1–3 é defesa em profundidade — as funções puras são exportadas
  e não podem confiar que o chamador validou antes.
- O cenário publicado (`public/data/scenario.json`) é sintético e
  validado pelos testes existentes (`tests/data.test.js`).
