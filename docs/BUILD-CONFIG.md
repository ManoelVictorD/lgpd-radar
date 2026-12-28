# Configuração aprovada de construção: LGPD Radar

Registro de 2026-12-28, prática PW.6 do NIST SSDF, para a galáxia 3D de risco de dados pessoais publicada como página estática.

## Configuração aprovada

- Node maior ou igual a 24.24.0, Vite para empacotar, TypeScript só para conferência de tipos da lógica, dependências travadas no package-lock.json.
- Vitest com cobertura sobre src/lib e pisos altos declarados no vitest.config.js, incluindo 100 por cento de funções da lógica de risco.
- ESLint sobre o repositório, Stryker em workflow de mutação e fuzz do cenário com configuração própria.
- CI com Gitleaks, Trivy, Semgrep, CodeQL, npm audit, Socket, Zizmor, SBOM, Scorecard, ZAP sobre a página e orçamento de performance medido em script próprio.
- Three.js, d3-force-3d e ECharts entram pelo lockfile; fonte vem de pacote Fontsource auto-hospedado, sem chamada a CDN na construção nem na página.
- Artefato aprovado é o site estático do GitHub Pages com o cenário de exemplo em public/data/scenario.json.

## Achados triados nesta passada

- Achado: a cena 3D não entra na cobertura de src/lib e depende de qa-visual e de teste de qualidade de GPU. Decisão: compensação registrada, sem baixar piso da lógica.
- Achado: o cenário publicado é dado de exemplo, não inventário real de empresa. Decisão: qualquer cenário real continua sendo entrada local de quem usa, fora do artefato.
- Achado: nenhuma biblioteca gráfica foi atualizada nesta passada; troca de Three.js exige rever baseline visual e orçamento de performance.
