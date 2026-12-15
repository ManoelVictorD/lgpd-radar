# LGPD Radar — Galáxia de risco de dados pessoais

**Radar de risco LGPD/cibersegurança: uma galáxia 3D navegável de sistemas, fluxos de dados e achados — para a pequena empresa enxergar onde está o risco e o que corrigir primeiro.**

🔗 **Site ao vivo:** https://manoelvictord.github.io/lgpd-radar/
🔗 **Repositório:** https://github.com/ManoelVictorD/lgpd-radar

![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-teal)
![CI](https://github.com/ManoelVictorD/lgpd-radar/actions/workflows/ci.yml/badge.svg)

## O que é

Uma PME brasileira recebe um PDF de diagnóstico LGPD uma vez e esquece. Ninguém sabe onde os dados pessoais estão, para onde fluem, nem o que corrigir primeiro. O LGPD Radar transforma esse diagnóstico num objeto navegável: uma galáxia 3D onde cada esfera é um sistema ou fonte de dados pessoais, cada linha é um fluxo de dados e a cor/tamanho codifica o risco. Clique num nó e veja o achado, o artigo da LGPD e a ação corretiva. A lista ranqueada diz o que corrigir primeiro.

O cenário é **100% sintético e fictício** — uma empresa inventada ("Comercial Horizonte Ltda.", 47 funcionários), com 15 sistemas, 20 fluxos de dados e 10 achados. Nenhum dado real.

## Dor validada — as 6 perguntas

1. **Quem sente a dor?** Donos e gestores de pequenas empresas brasileiras (10–200 funcionários) que precisam se adequar à LGPD e não têm DPO nem time de privacidade.
2. **Com que frequência?** Sempre que recebem (ou deveriam receber) um diagnóstico de LGPD — e toda vez que precisam decidir onde investir primeiro em adequação.
3. **O que acontece hoje?** Recebem um PDF de diagnóstico uma vez, guardam na gaveta e esquecem. O risco continua invisível no dia a dia.
4. **Quanto custa não resolver?** Multas da ANPD de até 2% do faturamento (limitadas a R$ 50 milhões por infração), além de incidentes, perda de confiança e retrabalho quando o problema estoura.
5. **Quem já tentou resolver?** Consultorias entregam relatórios em PDF/planilha; ferramentas de GRC são caras e complexas demais para uma PME. Ninguém transformou o diagnóstico numa experiência que o gestor realmente usa.
6. **Por que agora?** A ANPD já aplica sanções (19 processos sancionadores em junho/2026) e a adequação virou exigência de clientes e parceiros — a PME precisa enxergar o risco antes de ser cobrada.

## Como usar

1. Abra https://manoelvictord.github.io/lgpd-radar/
2. Arraste para orbitar a galáxia, use a roda do mouse para zoom.
3. Clique num nó (ou num item da lista) para ver o achado, o artigo da LGPD e a ação corretiva.
4. Comece a correção pelo topo da lista **"O que corrigir primeiro"**.
5. As tabelas no fim da página trazem todo o conteúdo do 3D em texto — para leitores de tela e para quem prefere ler os dados.

## Como rodar em 5 minutos

```bash
git clone https://github.com/ManoelVictorD/lgpd-radar.git
cd lgpd-radar
npm ci
npm test        # testes (Vitest)
npm run dev     # abre em http://localhost:5173
npm run build   # gera dist/ (o que vai para o GitHub Pages)
```

Requisitos: Node.js ≥ 24.24.0.

## O método (4 passos)

1. **Mapear** — onde os dados pessoais vivem e por onde passam.
2. **Medir** — nota de risco 0–100 por sistema (baixo 0–39, médio 40–59, alto 60–79, crítico 80–100).
3. **Priorizar** — prioridade = peso da severidade × 20 + impacto × 8 − esforço × 4.
4. **Agir** — corrigir do topo da lista para baixo e medir de novo.

Detalhes em [`docs/architecture.md`](docs/architecture.md).

## Stack

- **Three.js** — galáxia 3D (esferas = sistemas, linhas = fluxos, cor/tamanho = risco), com OrbitControls.
- **D3.js (d3-force-3d)** — layout de força 3D: nós ligados ficam próximos; maior risco orbita mais longe do centro.
- **Apache ECharts** — painéis 2D (sistemas por faixa de risco; achados por artigo da LGPD).
- **Vite + Vitest + ESLint** — build, testes e lint.
- **GitHub Pages** — deploy estático, custo zero.

## Acessibilidade (WCAG 2.2)

- Todo o conteúdo do gráfico 3D existe em tabelas HTML alternativas.
- Skip link, foco visível, rótulos textuais de risco (nunca só por cor).
- `prefers-reduced-motion`: desliga rotação automática e animação de fluxo.
- Contraste: teal/âmbar sobre navy passam em WCAG AAA.

## Segurança

- Site estático, sem backend, sem coleta de dados de visitantes, sem analytics.
- CSP restritiva (`default-src 'self'`); nenhum `innerHTML` com dados do JSON.
- Gitleaks (histórico completo) + Dependabot + `npm audit` em CI.
- Nenhum dado pessoal real — cenário 100% fictício. Ver [`SECURITY.md`](SECURITY.md).
- **Canary token (A49):** tripwire de detecção — https://canarytokens.com/terms/tags/about/ymd82qjz7w2ztupy4kpc5vmm3/index.html — se alguém acessar essa URL, um alerta vai para o e-mail de monitoramento do mantenedor.

## Limites honestos

- **Demonstrativo, não diagnóstico**: os achados são exemplos educativos de um cenário inventado. Não é consultoria jurídica nem substitui um DPO.
- A "simulação ao vivo" é uma simulação com dados fictícios, rotulada como tal — não há dados reais fluindo.
- O layout de força é aproximado: as posições dos nós variam a cada carregamento.

## Próximos passos / Roadmap

### v2 — expansões planejadas (não prometidas)

- **Importar o próprio cenário** — carregar um JSON/CSV do usuário (validação com o mesmo `validateScenario`, tudo no navegador, nada enviado).
- **Linha do tempo** — simular a evolução do risco ao corrigir achados (marcar achado como corrigido → risco do nó cai → galáxia muda).
- **Comparar cenários** — lado a lado "antes/depois" da adequação.
- **Exportar relatório** — gerar um PDF/HTML do diagnóstico a partir da lista ranqueada (base para a entrega de consultoria).
- **Modo apresentação** — câmera guiada que percorre os nós críticos em sequência (scrollytelling), com narração dos achados.

Detalhes em [`docs/architecture.md`](docs/architecture.md).

## Licença

MIT — ver [`LICENSE`](LICENSE).


Matriz de camadas de testes (baseline A65): [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).
