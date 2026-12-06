# Política de segurança — lgpd-radar

## Escopo

Este é um site estático de demonstração (GitHub Pages). Não há backend,
banco de dados, autenticação nem coleta de dados de visitantes. Todos os
dados exibidos são **sintéticos e fictícios** (`public/data/scenario.json`).

## Como reportar uma vulnerabilidade

**Não abra uma issue pública** com detalhes da falha. Reporte de forma privada
em [GitHub Security Advisories](https://github.com/ManoelVictorD/lgpd-radar/security/advisories/new)
("Report a vulnerability") ou envie e-mail para **victorduarterabelo@gmail.com**
com o assunto `[lgpd-radar] SECURITY`. Descreva o problema, os passos para
reproduzir e o impacto estimado. Não divulgue a vulnerabilidade em público
antes de uma correção.

Prazo de resposta esperado: até 7 dias úteis.

## Controles aplicados

- **Sem segredos no código nem no histórico** — Gitleaks com varredura de
  histórico completo em CI.
- **Dependências monitoradas** — Dependabot (npm) + `npm audit` em CI.
- **CSP restritiva** — `Content-Security-Policy` em `index.html`
  (`default-src 'self'`, sem `object-src`, sem `form-action`).
- **Sem `innerHTML` com dados** — o DOM é construído com `createElement` /
  `textContent`; nenhum dado do JSON vira HTML.
- **Build reproduzível** — `package-lock.json` versionado, Node 22 fixado no CI.
- **Dados fictícios** — nenhum dado pessoal real é exibido, armazenado ou
  enviado por este projeto.

## O que este projeto NÃO é

- Não é uma ferramenta de diagnóstico LGPD real: os achados são exemplos
  educativos de um cenário inventado.
- Não substitui consultoria jurídica nem um encarregado de dados (DPO).

## Resposta a incidente

Se uma vulnerabilidade ou incidente for encontrado neste projeto:

1. **Quem age:** o mantenedor (Manoel Victor Duarte) — reporte privado
   conforme a seção acima; nada é divulgado antes da correção.
2. **Conter:** remover ou neutralizar a causa (reverter o commit, corrigir a
   dependência, invalidar o que houver); se houver segredo exposto, revogar
   e trocar imediatamente.
3. **Prazo:** vulnerabilidade crítica em até 24h; alta em até 7 dias;
   demais conforme a severidade (resposta ao reporte em até 5 dias úteis).
4. **Comunicar:** avisar quem usa o projeto (CHANGELOG/README/advisory do
   GitHub) quando houver impacto em quem usa.
5. **Registrar:** anotar o ocorrido e a correção no THREAT-MODEL
   (`docs/THREAT-MODEL.md`) — o que aconteceu, o que foi feito e o que
   impede que aconteça de novo.
