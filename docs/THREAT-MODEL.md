# Modelo de ameaça — LGPD Radar

> Método: ativos → atacantes → controles. Revisar a cada mudança de escopo.

## Ativos (o que precisa de proteção)

| Ativo | Valor | Onde vive |
|---|---|---|
| Cenário (15 sistemas, 20 fluxos, 10 achados) | Médio — é o conteúdo educativo; cenário corrompido ensina errado | `public/data/scenario.json` (fictício, versionado) |
| Integridade do cálculo (nota de risco 0–100, prioridade, ranking) | Alto — um cálculo errado faz o usuário corrigir o achado errado primeiro | `src/lib/risk.js` (funções puras, testadas) |
| Código e pipeline (repo, CI, Pages) | Médio — adulteração no deploy atinge todos os visitantes | GitHub (repo, Actions, Pages) |
| Acessibilidade (o conteúdo 3D existe em tabelas) | Médio — sem ela, o diagnóstico não chega a quem não enxerga o 3D | Tabelas HTML + `prefers-reduced-motion` |

## O que NÃO existe aqui (e por quê isso é um controle)

Não há servidor, conta, login, senha, pagamento, coleta de dados, nem dado
real. O cenário é 100% fictício e declarado como tal no JSON, no site e no
README. Não há segredo no código, no log ou no histórico. Essa ausência é
deliberada: a maior parte das superfícies de ataque de um SaaS comum
simplesmente não existe neste projeto.

## Atacantes e cenários

| Atacante / cenário | Como atacaria | Probabilidade | Impacto |
|---|---|---|---|
| Cenário corrompido (importação futura) | Na v2, o usuário importa o próprio JSON; um arquivo malformado ou malicioso pode quebrar a renderização ou injetar conteúdo | Baixa (v1 não importa cenário) | Médio |
| XSS via dados do cenário | Texto do JSON renderizado como HTML sem escapar | Baixa (v1: cenário é do repo e validado) | Alto |
| Cálculo de risco errado (não é ataque, é o maior risco real) | Peso, severidade ou prioridade com erro — o ranking "o que corrigir primeiro" fica errado | Média | Alto (o usuário age na ordem errada) |
| Dependência comprometida (supply chain) | Código malicioso num pacote npm (Three.js, d3-force-3d, ECharts) | Baixa–média | Alto |
| Adulteração do deploy (Pages/Actions) | Commit malicioso ou Action comprometida | Baixa | Alto |
| Interpretação errada (não é ataque) | Tratar o cenário fictício como diagnóstico real da própria empresa | Média | Médio (decisão baseada em dado fictício) |

## Controles

| Camada | Controle |
|---|---|
| Cálculo | Lógica pura separada da apresentação (`risk.js`, `data.js` não tocam DOM nem WebGL); 28 testes automatizados, incluindo validação de integridade do cenário |
| Entrada | `validateScenario` valida o cenário antes de renderizar (estrutura, tipos, intervalos); nenhum `innerHTML` com dados do JSON — o DOM é montado com `textContent`/criação de elementos |
| Navegador | CSP restritiva via `<meta>`; sem script/fonte/imagem de terceiros em runtime (fontes auto-hospedadas); sem `eval` |
| Dependências | Lockfile versionado; Dependabot (npm + Actions); `npm audit` no CI; Trivy (HIGH/CRITICAL) no CI; Semgrep (SAST) no CI |
| Segredos | Nenhum segredo existe no projeto; Gitleaks com varredura de histórico completo no CI (bloqueante) |
| Pipeline | CI com checkout de profundidade total (para o Gitleaks); deploy do Pages só via workflow com permissão mínima; branch `main` protegida (status checks obrigatórios do CI — lint+testes+build, Gitleaks, Trivy, Semgrep, CodeQL — sem exigência de PR; force-push e deleção bloqueados) |
| Privacidade | Sem analytics, sem rastreador; sem coleta de dados; simulação ao vivo usa só os dados fictícios e é rotulada como tal |
| Dados | Cenário fictício declarado no JSON, no site e no README; a v2 (importar o próprio cenário) reutiliza o mesmo `validateScenario` |
| Acessibilidade | Todo o conteúdo do 3D existe em tabelas HTML; risco nunca é comunicado só por cor (rótulo textual + valor); skip link; foco visível; `prefers-reduced-motion` |

## Riscos aceitos (registrados, não ignorados)

1. **O cenário é fictício.** Quem usar os achados como se fossem da própria
   empresa decide errado. Mitigação: declaração de fictício no JSON, no site
   e no README; correção: importar o próprio cenário (roadmap v2).
2. **A nota de risco é um modelo, não uma auditoria.** Os pesos e faixas são
   didáticos. Mitigação: método documentado em `docs/architecture.md`
   (4 passos, fórmula da prioridade); correção: calibrar pesos com casos
   reais (fora do escopo da v1).
3. **Trivy/Semgrep só cobrem vulnerabilidades conhecidas.** Zero-day em
   dependência não é detectado. Mitigação: Dependabot contínuo + poucas
   dependências diretas.
