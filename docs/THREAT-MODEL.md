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

## Conformidade — baseline v2.1 (pente fino final 2026-12-06)

Verificação item a item (A1–A28 + §3) em 2026-12-06. Itens com
ressalva documentada abaixo; o restante passa sem ressalva.

- **Scorecard (A18):** workflow verde; checks abaixo de 10 em 06/12/2026:
  - Maintained 0 — repositório criado há menos de 90 dias; resolve sozinho com o tempo.
  - CodeReview 0 — 0 changesets aprovados por revisão; por decisão (A15: sem exigência de PR, para não quebrar push via API/bot).
  - Fuzzing 0 — N/A: site estático, sem alvo fuzzável (sem servidor nem parser de rede).
  - CIIBestPractices 0 — selo OpenSSF Best Practices não solicitado (P2, processo externo; avaliar depois).
  - PinnedDependencies 8 — `pip install semgrep` sem hash (o Scorecard exige hash); todas as Actions estão fixadas por SHA (A17). Melhoria P2: avaliar instalação do Semgrep com hash.
- **SBOM (A25):** desde 2026-12-07 o CI tem o job `sbom` (CycloneDX,
  artefato `sbom-cyclonedx`, retenção de 90 dias) a cada push/PR no
  `main`. Sem releases no GitHub — o deploy é o build do Pages a
  partir do lockfile versionado. O SBOM do artefato publicado é o do
  job de CI, não um anexo de release.
- **Plano de incidente (A26):** `docs/INCIDENT-RESPONSE.md` (criado em
  2026-12-07, correção da auditoria baseline v2.3). A seção "Resposta a
  incidente" do `SECURITY.md` continua existindo.
- **Domínio (A27):** N/A — o projeto não tem domínio próprio (publicado
  no subdomínio padrão do GitHub Pages).
- **Monitoramento (A28):** workflow `.github/workflows/uptime.yml`
  (diário, 07:00 BRT) verifica HTTP 200 do site publicado; falha do run
  notifica o dono do repositório. Alertas do GitHub (Dependabot, code
  scanning, secret scanning) ativos.
- **Padrões não-provedor + validity checks (A5):** tentativa de habilitar
  via API em 06/12/2026 retornou HTTP 200 sem alterar os status
  (continuam `disabled`) — não há padrão customizado definido, então não
  há o que verificar; reavaliar via interface do GitHub se um padrão
  customizado for criado.

## Correções 2026-12-07 (auditoria baseline v2.3)

- **A34 (`actions.lock`):** lockfile gerado + job `lockfile` no CI
  (`gh actions-lock --verify`).
- **A21 (teste adversário):** `docs/TESTE-ADVERSARIO.md` + suíte
  `tests/adversario.test.js` (12 vetores). Achados e correções em
  `src/lib/risk.js`: severidade pela cadeia de protótipo
  (`__proto__`/`constructor`/`toString`) virava NaN silencioso na
  prioridade (guarda por propriedade própria); contagens por nó e por
  artigo com chave `__proto__` sumiam em silêncio (agora
  `Object.create(null)`).
- **zizmor:** `zizmor .github/workflows/` limpo em 2026-12-07 (job
  `zizmor` no CI); corrigidos `artipacked` (`persist-credentials: false`
  em todos os checkouts) e `excessive-permissions` do `pages.yml`
  (escritas movidas para o job `deploy`).
- **Scorecard — SASTID (detecção desatualizada):** o check fica
  abaixo de 10, mas Semgrep e CodeQL rodam com SARIF no CI e estão
  verdes — a detecção do Scorecard não reconhece o setup atual.
- **Dependabot:** 0 alertas abertos (verificado 2026-12-07).

## Canary token (A49)

- **Canary token (A49):** tripwire de detecção — https://canarytokens.com/terms/tags/about/ymd82qjz7w2ztupy4kpc5vmm3/index.html — se alguém acessar essa URL, um alerta vai para o e-mail de monitoramento do mantenedor. Tipo URL (nunca credencial). A mesma URL está no README; não acessar para "testar" — o acesso é o próprio alerta.

## Canônico

O modelo canônico é o `THREAT-MODEL.md` da raiz. Este arquivo é histórico detalhado; em divergência, vale a raiz.
