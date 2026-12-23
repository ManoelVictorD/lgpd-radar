# RUNBOOK de operação: LGPD Radar : Galáxia de risco de dados pessoais

Procedimento operacional derivado do README, dos workflows,
do SLO, do plano de rollback e da resposta a incidentes deste
repositório (ESP-20, registrado em 2026-12-23). Nada aqui
substitui esses documentos; em conflito, eles vencem.

## O que é

Radar de risco LGPD/cibersegurança: uma galáxia 3D navegável de sistemas, fluxos de dados e achados : para a pequena empresa enxergar onde está o risco e o que corrigir primeiro.

## Subida e verificação local

Comandos documentados no README:

```bash
npm ci
npm test        # testes (Vitest)
npm run dev     # abre em http://localhost:5173
npm run build   # gera dist/ (o que vai para o GitHub Pages)
```

Antes de publicar: suíte de testes verde, CI verde no HEAD
novo e página publicada conferida como visitante (título,
conteúdo e console sem erro).

## Saúde e monitoramento

Workflows que guardam a operação:
- `canary-trava.yml` (Trava do canário (A49)): push, pull request, manual
- `ci.yml` (CI): push, pull request
- `elevacao-esp.yml` (Elevacao ESP (teclado, formato, lint)): push, pull request, manual
- `fuzz.yml` (fuzz): agendado, push, pull request
- `mutacao.yml` (Mutação (Stryker)): agendado, manual
- `pages.yml` (Deploy GitHub Pages): push, manual
- `pre-commit.yml` (pre-commit): push, pull request
- `release.yml` (release): push
- `scorecard.yml` (Scorecard): agendado, push, manual
- `secret-scan.yml` (Secret scan (TruffleHog --verify)): agendado, push, pull request, manual
- `socket.yml` (socket): agendado, push, pull request
- `uptime.yml` (Uptime (Pages)): agendado, manual
- `zap.yml` (ZAP DAST (baseline)): agendado, push, manual

Alvos do SLO (`docs/SLO.md`):
- de erro mensal de 1% das verificações de uptime (quando há uptime).

Sinal de problema: workflow vermelho no HEAD, página fora do
ar ou conteúdo divergente do publicado. A primeira ação é
confirmar o sintoma na página publicada e no último run do
workflow, sem republicar por cima no escuro.

## Incidente

- 2. Como conter
- P0 (vazamento de segredo, cálculo errado no ar, RCE): conter em até 24 h.
- 4. Como comunicar

Registrar o incidente com horário, sintoma, causa e correção;
a correção entra na mesma passada, com teste que reprova se o
problema voltar, e a página é conferida de novo ao vivo.

## Rollback

- 1. Identifique a última release/tag boa (GitHub Releases).
- 2. Restaure o artefato dela (Pages: redeploy do commit da tag;
- serviço: imagem/binário da release) sem tocar dado do usuário.
- 4. Registre causa e correção no CHANGELOG antes de nova release.
- Drill: exercitar este roteiro a cada release maior.

Caminho curto: voltar para a última release boa conhecida,
republicar pelo workflow normal, conferir a página ao vivo e
só então corrigir a causa com calma. Nunca forçar histórico
nem apagar release sem registro.

## Contatos

- Bug ou melhoria: templates de issue do GitHub.
- Segurança: SECURITY.md (nunca issue pública com detalhe explorável).
- Como reportar uma vulnerabilidade
- Não abra uma issue pública com detalhes da falha. Reporte de forma privada

Mantenedor: Manoel Victor Duarte (conta ManoelVictorD no
GitHub). Vulnerabilidade: seguir o `SECURITY.md` do repo.
A URL do canário de segurança nunca deve ser acessada.
