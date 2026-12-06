# Arquitetura — lgpd-radar

## O que o projeto faz

Uma "galáxia" de risco LGPD: um grafo 3D navegável (Three.js) onde cada nó
é um sistema ou fonte de dados pessoais de uma PME fictícia, as arestas são
os fluxos de dados e a cor/tamanho codifica o risco. Clicar num nó mostra o
achado, o artigo da LGPD violado e a ação corretiva. Uma lista ranqueada
("o que corrigir primeiro") e painéis ECharts acompanham. Site 100%
estático, sem backend, sem coleta de dados.

## Método em 4 passos (o mesmo do produto)

1. **Mapear** — listar onde os dados pessoais vivem (`nodes`) e por onde
   passam (`edges`) no cenário JSON.
2. **Medir** — nota de risco 0–100 por sistema + severidade por faixa
   (`src/lib/risk.js`: baixo 0–39, médio 40–59, alto 60–79, crítico 80–100).
3. **Priorizar** — `priorityScore = peso(severidade) × 20 + impacto × 8 − esforço × 4`,
   limitado a 0–100; a lista é ordenada por essa prioridade (`rankFindings`).
4. **Agir** — cada achado traz a ação corretiva e o artigo da LGPD; corrigir
   do topo da lista para baixo e medir de novo.

## Estrutura

```
lgpd-radar/
├── index.html                 # Estrutura, CSP, tabelas acessíveis
├── public/data/scenario.json  # Cenário sintético (15 nós, 20 fluxos, 10 achados)
├── src/
│   ├── main.js                # Cena 3D, painéis, lista, tabelas, simulação ao vivo
│   ├── styles.css             # Identidade navy/teal/âmbar
│   └── lib/
│       ├── risk.js            # Lógica pura de risco/prioridade (testada)
│       ├── data.js            # Validação de integridade do cenário (testada)
│       └── force3d.js         # Layout de força 3D via d3-force-3d (testado)
├── tests/                     # Vitest (risk, data, force3d)
└── docs/architecture.md       # Este arquivo
```

## Decisões de arquitetura

- **3D só onde comunica melhor que 2D** (o grafo de rede). O resto é 2D
  limpo: painéis ECharts, lista ranqueada, tabelas HTML. Contraponto honesto
  ao "No 3D anything": aqui o 3D mostra a rede de fluxos de um golpe — uma
  tabela não mostraria.
- **Tamanho/cor = risco; órbita = risco.** Nós de maior risco começam mais
  longe do centro (órbita externa), para o perigo ficar visível na periferia.
- **Layout de força em 3D** (`d3-force-3d`): nós ligados ficam próximos;
  repulsão evita sobreposição. As posições iniciais são determinísticas com
  seed nos testes; no navegador, aleatórias.
- **Lógica pura separada da apresentação**: `risk.js` e `data.js` não tocam
  DOM nem WebGL — são testáveis sem navegador.
- **Acessibilidade (WCAG 2.2)**: todo o conteúdo do 3D existe em tabelas
  HTML; skip link; foco visível; `prefers-reduced-motion` desliga rotação e
  animação; risco nunca é comunicado só por cor (rótulo textual + valor).
- **Segurança**: CSP restritiva; nenhum `innerHTML` com dados do JSON;
  nenhum segredo; nenhum dado real — o cenário é 100% fictício e declarado
  como tal no JSON, no site e no README.
- **Custo zero**: site estático no GitHub Pages; fontes auto-hospedadas
  (`@fontsource`); sem serviço pago, sem analytics, sem backend.

## Fluxo de dados (tempo de execução)

1. `fetch('./data/scenario.json')` → valida com `validateScenario`.
2. `computeLayout` → posições x/y/z dos nós.
3. Three.js renderiza nós (esferas + rótulos), arestas e pontos de fluxo.
4. ECharts renderiza os dois painéis; a lista e as tabelas são montadas no DOM.
5. Simulação ao vivo: a cada 5 s um fluxo aleatório entra no feed — é uma
   simulação com os dados fictícios, rotulada como tal.

## Próximos passos / Roadmap

### v2 — expansões planejadas (não prometidas)

- **Importar o próprio cenário**: carregar um JSON/CSV do usuário (validação
  com o mesmo `validateScenario`, tudo no navegador, nada enviado).
- **Linha do tempo**: simular a evolução do risco ao corrigir achados
  (marcar achado como corrigido → risco do nó cai → galáxia muda).
- **Comparar cenários**: lado a lado "antes/depois" da adequação.
- **Exportar relatório**: gerar um PDF/HTML do diagnóstico a partir da lista
  ranqueada (base para a entrega de consultoria).
- **Modo apresentação**: câmera guiada que percorre os nós críticos em
  sequência (scrollytelling), com narração dos achados.
- **Acessibilidade**: navegação por teclado entre nós da galáxia (setas) e
  descrição sonora do nó selecionado.
- **Testes visuais**: captura da cena 3D em CI (Playwright) para detectar
  regressões de renderização.
