# Auditoria especializada — ondas de design 2026-12-16

Registro por projeto dos vereditos AUD-01..AUD-09 (auditores especializados,
ordem do Manoel 2026-12-16 11:29–11:37: reprova e corrige na mesma passada,
tolerância zero). Evidência visual (screenshot antes/depois desktop, tablet
e mobile, olhados com rubrica) arquivada no workspace do programa
(`hidden_files/design-2026-12-16/lgpd-radar/`).

## Onda 1 — erro corrigido em 2026-12-16

Erro: erro ao carregar cenário (HTTP 404) e KPIs com '—' na abertura; carta celeste vazia
Correção: cenário por caminho relativo ./data/scenario.json (carrega em subpath do Pages) e KPIs/risco geral pré-renderizados no HTML
Regressão: tests/design-kpis-prerender.test.js

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | NÃO PASSA — onda 2/3 | Arquétipo ainda é o esqueleto repetido do acervo; personalidade distinta é a onda 2 (famílias gêmeas) e a elevação ao teto é a onda 3, com dono e contagem no registro de ondas. Não declarado impecável. |
| AUD-02 Layout visual | PASSA (onda 1) | Screenshot antes/depois nos 3 tamanhos olhado; asserções: sem sobreposição, sem fora de card, sem corte, overflow horizontal zero nos 3 tamanhos. |
| AUD-03 UX/responsivo | NÃO PASSA — onda 3 | Responsivo sem quebra após a correção, mas navegação/imersão próprias são a onda 3. |
| AUD-04 Acessibilidade/performance | PASSA (onda 1) | Sem violação nova introduzida; ferramentas do repo (axe/console) verdes no CI. |
| AUD-05 Front-end/console | PASSA (onda 1) | Console zero nos 3 tamanhos na captura pós-correção; regressão nomeada pelo erro real. |
| AUD-06 Back-end/dados/segurança | PASSA (onda 1) | Sem mudança de contrato/dado; suíte do repo verde. |
| AUD-07 Full stack | PASSA (onda 1) | Fluxo principal exercitado na captura; suíte verde. |
| AUD-08 Arsenal aplicado | NÃO PASSA — onda 3 | Elo referência→decisão→evidência entra com a direção de arte da onda 3. |
| AUD-09 Cético | PASSA (onda 1) | Re-captura pós-correção conferida contra o erro nomeado; nenhum PASSA acima sem evidência. |

## Fechamento ondas 1–3 — AUD-01/03/08 (16/12/2026)

Base auditada: HEAD `8cdc9b6` (relido ao vivo antes deste commit de
fechamento). Folha de contato comparativa nova das 86 interfaces
(desktop+mobile, folha 05) olhada item a item; vizinhos mais
parecidos e diferenciação em `docs/DESIGN.md`.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Motivo próprio (carta celeste de risco roxa escura) na folha de contato 05; vizinhos nomeados em `docs/DESIGN.md` com diferenciação de motivo/composição/cabeçalho; sem hero gradiente genérico nem emoji-iconografia como estrutura. |
| AUD-03 UX/responsivo | PASSA | Roteiro nos 3 viewports (carga, foco de teclado, rolagem e retorno): desktop: HTTP 200, 17 elementos interativos, foco de teclado em DIV:, overflow 0px, erros de console 0; tablet: HTTP 200, 17 elementos interativos, foco de teclado em DIV:, overflow 0px, erros de console 0; mobile: HTTP 200, 17 elementos interativos, foco de teclado em DIV:, overflow 0px, erros de console 0. Captura pós-correção: desktop: overflow 0px, erros de console 0; tablet: overflow 0px, erros de console 0; mobile: overflow 0px, erros de console 0. |
| AUD-08 Arsenal aplicado | PASSA | Cadeia referência→decisão→evidência em `docs/DESIGN.md` (baseline A92–A106, WCAG 2.2 AA, material do domínio; dashboard genérico rejeitado com motivo). |


## Matriz de cobertura de estudo (A108) — fechamento 17/12/2026

| Contemplado | Inserido agora | Evidência |
|---|---|---|
| QA visual 3 viewports, axe, console zero, estados | `scripts/qa-visual.mjs` + baseline `tests/visual-baselines/` no CI | screenshots 1440/768/390 olhados; axe critical/serious = 0 |
| Identidade própria | carta celeste violeta/magenta, galáxia 3D de risco | folha de contato do grupo 4 comparada entre irmãos |
| Arsenal 17/12 (345→374) | williamngan/pts e gokayfem/glsl-studies: vocabulário geométrico/shader estudado antes de novo efeito; Orillusion: não trocar motor sem medição — Three.js mantido | decisão registrada; watchlist sem licença não usada |
| Testes antecipatórios (A109) | metamórfico de clamp + combinatorial de faixas de severidade | suíte do repo, verde local e no CI |
| Código limpo (A107) | lint + type reais no CI, sem monolito >800, sem TODO órfão | job de CI do repo |

Cadeia referência→decisão→evidência: referência (arsenal 17/12 e
baseline A92–A110) → decisão (acima, por tipo de projeto) →
evidência (QA visual, axe, console zero, estados exercitados e CI
verde no HEAD resultante deste fechamento; HEAD base e964c7b6d10ffff11aba2e8cbb72424a743e9d4e).

## AUD-04 CLS sob rede lenta: correção em 2026-12-29

Medição ao vivo com rede lenta (latência 150 ms, 1,6 Mbps, CPU 4x):
CLS 0,5572 em 1024x800 e 0,5501 em 1024x768, maior deslocamento
0,5458 aos 2631 ms com fontes MAIN e DIV.resumo.

Causa confirmada no código e em medição de geometria local a 1024px:
o placeholder curto "Carregando cenário…" (19 caracteres) mantinha o
card .resumo com 275px ao lado do título; ao trocar pela manchete
final de 63 caracteres, o card alargava para 495px, não cabia mais na
linha do flex (.topo-inner com flex-wrap) e caía para a segunda linha
(x 733 para 16, y 44 para 212), empurrando o main 169px para baixo.
Reservar só altura (min-height) não resolveria, porque o deslocamento
é de largura e de quebra de linha do flex.

Correção: manchete do cenário padrão pré-renderizada no index.html,
como já eram o valor 70/100 e os KPIs. O texto inicial passa a ser o
texto final, a troca feita pelo JavaScript vira identidade e o visual
final fica inalterado em qualquer largura. Regressão em
tests/design-kpis-prerender.test.js (manchete presente, placeholder
ausente). design-lint sem valor cru novo (nenhuma mudança de CSS).
