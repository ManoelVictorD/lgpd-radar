# SLO e recuperação — LGPD Radar — Galáxia de risco de dados pessoais

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Encerramento gracioso, decisão de 2026-12-28, ESP-10

Não há processo servidor neste produto: a galáxia de risco roda inteira no navegador, o artefato é página estática no GitHub Pages e o cenário de exemplo é arquivo público lido na abertura. Não existe sinal de término nem conexão de usuário para drenar, e a célula é N/A nomeado com esta decisão registrada.

Números próprios: zero requisição de usuário atendida pelo projeto, zero sessão guardada e nenhum dado de cenário fora do navegador de quem usa. Gatilho de revisão: se o radar ganhar inventário compartilhado ou API de cenário, o encerramento gracioso com drenagem entra antes dessa publicação, com prazo declarado aqui.
