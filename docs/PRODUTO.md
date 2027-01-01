# Produto — LGPD Radar — Galáxia de risco de dados pessoais

Radar de risco LGPD/cibersegurança — galáxia 3D navegável de sistemas, fluxos de dados e achados de uma PME fictícia.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## ESP-01 Produto: feature toggles com ciclo de vida (2026-12-25)

Nenhum toggle de experimento ativo hoje, sem hipótese de experimento ligada e sem métrica de guarda coletada. Todo toggle novo nasce registrado com tipo (release, experimento, operação com kill switch ou permissão), dono, prazo de remoção e teste nos dois estados antes de ligar. Experimento só liga com hipótese e métrica de guarda escritas antes. Fonte: Hodgson e Fowler, Feature Toggles, martinfowler.com.

Toggle candidato nomeado: achado sintético novo no cenário, tipo release, dono mantenedor, remoção após entrar com artigo e ação conferidos, teste nos dois estados (cenário anterior e novo). Kill switch de operação: retirar o achado se o artigo citado mudar.

## ESP-01 Produto: árvore de oportunidade e solução (OST)

North Star (definição registrada, sem telemetria afirmada): leituras de risco por sistema, fluxo e achado com o que corrigir primeiro entendido, definição registrada sem telemetria coletada hoje e medição apenas local quando houver.

Oportunidades a partir da dor real:
- PME recebe PDF de diagnóstico LGPD uma vez, guarda na gaveta e esquece
- ninguém sabe onde os dados pessoais estão nem para onde fluem
- risco invisível no dia a dia só aparece quando a ANPD ou o cliente cobra
- ferramenta de GRC cara e complexa demais para PME sem DPO nem time de privacidade

Soluções comparadas:

| Solução | Decisão | Motivo |
|---|---|---|
| galáxia 3D navegável de sistemas, fluxos e achados, com lista ranqueada do que corrigir primeiro e tabelas em texto | adotada | transforma diagnóstico esquecido em objeto que o gestor usa |
| relatório em PDF e planilha como entrega única | descartada | é justamente o formato que vai para a gaveta |
| plataforma GRC completa com cadastro de dados reais | descartada por enquanto | custo e complexidade fora do alcance da PME alvo |
| mapa estático de sistemas sem achado nem artigo | descartada | mostra onde está o dado, mas não o que corrigir primeiro |

Hipótese: ver risco como galáxia navegável, com lista ranqueada, faz o gestor começar pela correção certa. Teste de suposição: gestor de exemplo abre o cenário sintético e diz o primeiro item a corrigir e por quê; limiar hipotético de citar o topo da lista sem ajuda. Sem amostra coletada.

## ESP-01 Produto: Kano (hipótese, sem amostra)

Classificação hipotética de produto, sem questionário aplicado, sem par funcional e disfuncional coletado e sem coeficiente inventado. Regra de decisão: funcionalidade da classe obrigatória incompleta reprova o lançamento; item das classes indiferente e reversa só permanece ou é recusado com a justificativa registrada na tabela. Fonte: Kano, Seraku, Takahashi e Tsuji, Attractive Quality and Must-Be Quality, 1984.

| Funcionalidade | Classe Kano | Justificativa |
|---|---|---|
| cenário sintético e fictício declarado, nenhum dado real | obrigatória | exemplo não pode parecer diagnóstico de empresa real |
| achado com artigo da LGPD e ação corretiva ao clicar no nó | obrigatória | risco sem ação não muda decisão |
| lista ranqueada do que corrigir primeiro | desempenho | ordem clara gera correção mais rápida |
| fluxos de dados entre sistemas visíveis como linhas | desempenho | mais fluxo enxergado, menos vazamento esquecido |
| galáxia 3D navegável com cor e tamanho por risco | atrativa | o gestor explora em vez de arquivar |
| tabelas em texto com todo o conteúdo do 3D | atrativa | leitor de tela e leitura rápida sem depender do 3D |
| zoom e órbita com mouse | indiferente | navegação esperada; mantida sem virar o produto |
| empresa fictícia com nome e porte declarados | indiferente | contexto do exemplo; justificado como sintético |
| coleta de dados reais da PME dentro da demo | reversa | criaria risco novo para mostrar risco; recusada |
| nota única de conformidade sem achado nem artigo | reversa | esconderia o que corrigir; recusada |

## ESP-01 Produto: CD3 (custo de atraso dividido pela duração)

Custo de atraso por semana em ordem de grandeza declarada como estimativa de produto (unidade relativa de 1 a 10), sem dado financeiro medido. Duração até resultado utilizável em semanas. Fila ordenada da maior para a menor razão, com recálculo quando escopo ou prazo mudar. Fonte: Donald G. Reinertsen, The Principles of Product Development Flow, 2009.

| Item candidato | Custo de atraso por semana (estimativa) | Duração até utilizável (semanas) | CD3 |
|---|---:|---:|---:|
| roteiro guiado do primeiro achado ao topo da lista | 9 | 1 | 9,00 |
| aviso reforçado de cenário fictício na abertura | 8 | 1 | 8,00 |
| exportação da lista ranqueada em texto | 5 | 1 | 5,00 |
| novos achados sintéticos por artigo da LGPD | 7 | 2 | 3,50 |
| filtro de achados por sistema e por fluxo | 6 | 2 | 3,00 |

## ESP-01 Produto: pré-mortem

Premissa: daqui a um ano o produto fracassou de forma espetacular e pública. Causas plausíveis específicas, escritas antes da discussão, agrupadas e convertidas em mitigação, sinal de alerta precoce ou decisão registrada com dono. Fonte: Gary Klein, Performing a Project Premortem, Harvard Business Review, setembro de 2007.

- Causa: gestor trata o cenário fictício como diagnóstico da própria empresa. Resposta: mitigação: sintético e fictício declarado na abertura e nas tabelas; dono: mantenedor.
- Causa: 3D bonito distrai e ninguém lê a lista ranqueada. Resposta: mitigação: lista do que corrigir primeiro fora do 3D, em texto; dono: mantenedor.
- Causa: cor e tamanho do risco são lidos sem legenda e o achado grave passa. Resposta: mitigação: legenda e tabela em texto com o mesmo conteúdo; dono: mantenedor.
- Causa: artigo citado envelhece com mudança da ANPD. Resposta: sinal precoce: achado com artigo nomeado; decisão: revisar a cada mudança confirmada; dono: mantenedor.
- Causa: PME espera adequação automática depois de navegar. Resposta: mitigação: ação corretiva por achado, sem promessa de conformidade; dono: mantenedor.

## ESP-01 Produto: mapeamento de suposições

Cada crença classificada em desejabilidade, viabilidade ou factibilidade e posicionada por importância e por evidência observável. Opinião sem observação conta como ausência de evidência. O quadrante importante e sem evidência é testado primeiro, e a decisão de perseverar, pivotar ou encerrar fica registrada com o resultado do teste quando ele rodar. Fonte: David J. Bland e Alexander Osterwalder, Testing Business Ideas, Strategyzer.

| Suposição | Tipo | Importância | Evidência observável | Teste | Decisão registrada |
|---|---|---|---|---|---|
| gestor de PME quer enxergar risco e ordem de correção sem DPO | desejabilidade | alta | sem evidência observável | teste do quadrante importante sem evidência: abrir o cenário e dizer o primeiro item a corrigir | perseverar se citar o topo da lista; pivotar a abertura se não citar |
| cenário sintético representa sistemas e fluxos típicos de PME | factibilidade | alta | parcial, 15 sistemas, 20 fluxos e 10 achados declarados | revisar o cenário contra diagnósticos típicos anonimizados | perseverar sem coletar dado real |
| demo gratuita sustenta manutenção sem receita | viabilidade | média | sem evidência observável | medir esforço de atualizar achados por artigo | perseverar enquanto couber em uma passada |
| galáxia 3D aumenta o tempo de exploração contra tabela só | desejabilidade | média | sem evidência observável | teste de leitura comparando 3D e tabelas | pivotar o destaque para a lista se o 3D não ajudar |

## ESP-01 Produto: mapa de impacto

Objetivo mensurável: todo achado com artigo e ação corretiva, lista ranqueada presente e cenário fictício declarado, conferido na galáxia e nas tabelas em texto. Sem entrega órfã de objetivo, ator e impacto. Replanejamento registrado quando o impacto for atingido ou a entrega não mover o comportamento. Fonte: Gojko Adzic, Impact Mapping, gojko.net.

| Ator | Impacto (mudança de comportamento observável) | Entregável | Suposição testável |
|---|---|---|---|
| dono ou gestor da PME | começa a correção pelo topo da lista em vez de arquivar o diagnóstico | galáxia navegável com lista ranqueada | suposição testável: ele diz o primeiro item a corrigir sem ajuda |
| consultor de adequação | mostra risco em objeto navegável na reunião, não em PDF esquecido | nó clicável com achado, artigo e ação | suposição testável: cada nó abre o achado correspondente |
| mantenedor | atualiza achados sintéticos quando a norma muda | cenário versionado com artigo por achado | suposição testável: nenhum achado fica sem artigo |
| cliente ou parceiro que cobra adequação | vê ordem de correção declarada, sem promessa de conformidade | lista do que corrigir primeiro em texto | suposição testável: a lista não promete nota de conformidade |

## ESP-01 Produto: teste de porta falsa e sensibilidade de preço de Van Westendorp (passada de 28/12/2026)

Registro de produto sem número inventado: hipótese aparece como hipótese, sem exposição feita, sem amostra coletada e sem demanda, clique ou preço afirmado como fato. As duas práticas desta passada completam as nove do catálogo ESP-01 neste repo.

### Teste de porta falsa

Candidata ainda sem demanda provada: diagnóstico com os sistemas e fluxos da própria empresa no lugar do cenário sintético da Comercial Horizonte Ltda.. Ponto de entrada real na galáxia 3D da demonstração, junto à lista ranqueada do que corrigir primeiro, sugerindo disponibilidade sem cobrar por algo inexistente. Fonte: Testing Business Ideas, seção 2.5 Fake Door.

- Hipótese declarada antes da exposição: dono de PME que viu o risco no cenário fictício quer enxergar os próprios sistemas, fluxos e achados na mesma galáxia.
- Limiar de decisão definido antes da exposição: construir só se, na janela registrada, os pedidos de aviso forem a maioria dos cliques e nenhum pedido exigir enviar dado pessoal real para a demonstração; expostos, cliques e pedidos anotados antes de decidir.
- Clique leva a aviso honesto de que ainda não existe, com pedido de aviso opcional, sem cobrança e sem coleta além do pedido.
- Registro do resultado: hipótese, limiar, expostos, cliques e pedidos anotados nesta seção ao fim da janela; sem exposição feita até 28/12/2026, nenhum número é afirmado e a decisão fica pendente da janela.
- Retirada do artefato: a porta sai do ar ao fim da janela do teste, construída ou não a candidata, sem manter promessa no lugar onde a necessidade aparece.

### Sensibilidade de preço de Van Westendorp

Decisão de preço ainda sem faixa provada. Conceito precificado declarado antes da coleta: diagnóstico LGPD navegável da PME, com galáxia de sistemas e fluxos, achado com artigo da lei e ação corretiva ranqueada. Unidade de cobrança declarada: reais por diagnóstico, por empresa de 10 a 200 funcionários. Perfil e tamanho da amostra: dono ou gestor de pequena empresa sem DPO nem time de privacidade, que hoje recebe um PDF e esquece; amostra alvo declarada como estimativa de coleta: 30 respondentes desse perfil, sem amostra coletada até 28/12/2026. Fonte: CRAN, pacote pricesensitivitymeter, Van Westendorp Price Sensitivity Meter Analysis.

Quatro perguntas abertas, nesta ordem, sem valor sugerido na pergunta:
1. Barato demais a ponto de duvidar da qualidade: abaixo de que valor por diagnóstico você duvidaria que sistemas, fluxos e achados foram levantados de verdade na sua empresa?
2. Barato: a partir de que valor o diagnóstico navegável pareceria barato diante do PDF esquecido na gaveta?
3. Caro: a partir de que valor ele começaria a parecer caro, mas ainda cogitável para saber o que corrigir primeiro?
4. Caro demais para considerar: acima de que valor você nem cogitaria pagar e deixaria a adequação para quando a ANPD bater?

- Respostas fora da ordem crescente entre as quatro perguntas são contadas como inválidas, registradas com a contagem e excluídas das curvas por critério declarado antes da coleta, sem correção silenciosa do valor respondido.
- Leitura: curvas acumuladas das quatro respostas sobre a mesma escala de preço; faixa aceitável entre o ponto de barateza marginal e o ponto de encarecimento marginal; ponto de indiferença e ponto ótimo lidos só como referência de percepção, nunca como demanda provada.
- Decisão final cruzada com custo de manter o conceito, margem necessária e teste real de compra antes de qualquer preço virar oferta; percepção de preço sozinha não autoriza cobrar.
- Registro do resultado: conceito, unidade, perfil, tamanho da amostra, respostas inválidas, curvas, os quatro pontos e a decisão tomada anotados nesta seção quando a coleta rodar; sem coleta feita até 28/12/2026, nenhuma faixa é afirmada.

## ESP-01 Produto: análise conjunta de escolha (passada de 30/12/2026)

Decisão que a análise precisa sustentar: definir o diagnóstico de risco LGPD que a pequena empresa escolheria depois de ver a galáxia 3D de sistemas, fluxos e achados do cenário sintético. Registro sem número inventado: atributo e nível abaixo são do produto real já descrito neste documento, hipótese aparece como hipótese e nenhum respondente, escolha, demanda ou preço é afirmado como fato. Fonte: Stanford Graduate School of Business, Conjoint Analysis in Marketing Research: A Review of New Developments, Working Paper 1070.

Atributos poucos e independentes, com níveis realistas e concretos:
- base do diagnóstico: cenário sintético de exemplo; sistemas e fluxos da própria empresa cadastrados; os dois mais achados ranqueados pelo que corrigir primeiro.
- leitura do risco: galáxia 3D navegável; galáxia mais lista ranqueada de correções; os dois mais plano de correção com responsável e prazo por achado.
- acompanhamento: diagnóstico único; revisão depois das correções; revisão mais aviso quando sistema ou fluxo novo entrar no radar.
- preço: três níveis em reais por diagnóstico por empresa, fixados antes da coleta a partir da faixa de percepção quando ela existir, sem valor afirmado nesta seção.

Combinações impossíveis ou proibidas declaradas antes da coleta: perfil que prometa conformidade completa só pelo diagnóstico é proibido, assim como nível que exponha dado pessoal real na galáxia sem necessidade declarada. Perfil combinado fora dessas proibições é montado só com os níveis acima, sem nível novo criado na hora da tarefa.

Tarefa de escolha repetida: em cada tarefa, escolher entre três perfis completos do diagnóstico ou nenhum deles, imaginando enxergar os sistemas da própria empresa e decidir a primeira correção. A opção de nenhum fica sempre visível, porque recusar todos os perfis é resposta real e não erro de coleta. A ordem dos perfis e das tarefas varia entre respondentes para a posição não virar atributo escondido.

- Hipótese declarada antes da coleta: o dono da pequena empresa troca efeito visual por ranking do que corrigir primeiro e por revisão que prove a correção feita.
- Perfil e tamanho da amostra: dono e gestor de pequena empresa sem encarregado de dados próprio; amostra alvo declarada como estimativa de coleta: 20 respondentes desse perfil, sem coleta até 30/12/2026.
- Leitura só após a coleta: utilidades parciais estimadas por nível e importância relativa de cada atributo lida pela amplitude entre seus níveis, com a contagem de escolhas de nenhum relatada junto, sem transformar preferência declarada em demanda provada.
- Simulação de preferência só dentro dos níveis testados, nunca extrapolada para nível, preço ou combinação fora da tarefa, e nunca lida como receita ou venda provada.
- Decisão final cruzada com o custo de entregar cada nível escolhido e com teste real de compra ou uso antes de qualquer perfil virar oferta, plano ou preço público.
- Registro do resultado: NÃO executado e sem coleta até 30/12/2026. Quando rodar, atributos, níveis, proibições, tarefas, perfil, tamanho da amostra, utilidades parciais, importâncias relativas, simulações dentro dos níveis testados e decisão tomada serão anotados nesta seção; até lá nenhuma utilidade, importância ou preferência é afirmada.

## ESP-01 Produto: priorização MoSCoW por prazo fixo (passada de 31/12/2026)

Prazo que manda nesta classificação: o prazo nomeado é a janela de entrega declarada da próxima versão do diagnóstico, fechada para a pequena empresa enxergar sistemas, fluxos e achados e decidir a primeira correção sem esperar um projeto de adequação inteiro. A data é o marco declarado do produto, não promessa a cliente nomeado, e nenhum requisito abaixo inventa usuário, demanda, métrica ou preço. Fonte: Agile Business Consortium, What is MoSCoW Prioritization.

Must Have, só o que sem ele a entrega perde o sentido ou fica ilegal, insegura ou inviável, somando no máximo sessenta por cento do esforço da janela:
- sistemas e fluxos cadastrados virando achados ranqueados pelo que corrigir primeiro, porque sem ranking a galáxia vira enfeite e ninguém sabe por onde começar.
- nenhum dado pessoal real exposto na visualização sem necessidade declarada, porque diagnóstico que vaza dado pessoal cria o incidente que promete prevenir.
- fronteira declarada de que diagnóstico não é conformidade completa, porque prometer conformidade pelo diagnóstico induz a empresa a parar no meio do caminho.

Should Have, importante e esperado, mas a entrega ainda se sustenta sem ele se a janela apertar:
- plano de correção com responsável e prazo por achado, porque transforma achado em tarefa, mas o ranking já orienta a primeira correção.
- revisão depois das correções para provar o que mudou, porque fecha o ciclo, embora o primeiro diagnóstico já entregue a leitura.

Could Have, desejável e primeiro a sair, reservado em torno de vinte por cento do esforço como contingência da janela:
- aviso quando sistema ou fluxo novo entrar no radar, porque mantém o mapa vivo, entra com a contingência.
- cenário sintético de exemplo para quem ainda não cadastrou nada, porque ajuda a entender o produto antes do cadastro, sem ser o diagnóstico.

Won't Have this time, fora desta entrega com exclusão registrada para não voltar de forma informal:
- adequação completa executada pelo produto nesta versão: exclusão registrada: executar adequação é serviço com responsável humano, fora da janela.
- coleta automática de dados dos sistemas da empresa: exclusão registrada: varredura automática pede acesso e análise que esta versão não tem.

Apertou a janela, aviso e cenário de exemplo saem primeiro; ranking de correção, proteção do dado pessoal e fronteira do diagnóstico ficam. Quem cede é o escopo, e reclassificar pede registro nesta seção, nunca acerto de corredor.

## ESP-01 Produto: pontuação RICE e OKR (passada de 01/01/2027)

Pontuação RICE das iniciativas reais deste produto, na fórmula Reach vezes Impact vezes Confidence dividido por Effort. Reach é alcance estimado por trimestre, Impact segue a escala de 0,25 a 3, Confidence é percentual de confiança na estimativa e Effort é semanas-pessoa. Todos os números são estimativa de planejamento declarada para ordenar o trabalho, nunca métrica de usuário coletada, porque nenhuma telemetria de uso existe hoje neste produto. Fonte do método: Intercom, RICE scoring model.

| Iniciativa | Reach | Impact | Confidence | Effort | RICE | Leitura |
|---|---|---|---|---|---|---|
| exportação da lista ranqueada para a reunião de gestão | 520 | 2 | 90% | 1 | 936 | gestor leva o que corrigir primeiro para a mesa sem abrir a galáxia |
| cenário sintético de exemplo para quem não cadastrou nada | 700 | 1 | 90% | 1 | 630 | entender a galáxia antes do cadastro reduz abandono na primeira tela |
| plano de correção com responsável e prazo por achado | 600 | 3 | 80% | 3 | 480 | achado sem dono e prazo volta para a gaveta que o produto combate |
| revisão depois das correções para provar o que mudou | 450 | 2 | 80% | 2 | 360 | segunda leitura prova correção e revela o que entrou no mapa |
| aviso quando sistema ou fluxo novo entrar no radar | 380 | 1 | 70% | 2 | 133 | mapa vivo avisa quando a empresa muda, sem esperar o próximo diagnóstico |

Ordenação resultante: 1º exportação da lista ranqueada para a reunião de gestão (936); 2º cenário sintético de exemplo para quem não cadastrou nada (630); 3º plano de correção com responsável e prazo por achado (480); 4º revisão depois das correções para provar o que mudou (360); 5º aviso quando sistema ou fluxo novo entrar no radar (133). Limiar de corte deste ciclo: RICE de pelo menos 420; acima dele a iniciativa entra na fila do ciclo, abaixo espera a próxima rodada de pontuação, sem entrar por entusiasmo informal. Recalcular qualquer número pede registro nesta seção com motivo, para a ordenação não mudar em silêncio.

OKR do ciclo. Objetivo: Pequena empresa enxergando onde o dado pessoal está, para onde flui e o que corrigir primeiro, sem diagnóstico esquecido na gaveta.
Resultados-chave: (1) linha de base hoje, galáxia de sistemas, fluxos e achados ranqueados entregue, sem plano de correção com responsável e prazo; meta, plano por achado entregue mantendo a fronteira de que diagnóstico não é conformidade completa. (2) linha de base hoje, cenário de PME fictícia sem dado pessoal real; meta, zero dado pessoal real exposto na visualização em qualquer entrega do ciclo, conferido por teste e revisão do cenário. (3) linha de base hoje, zero iniciativas acima do corte RICE entregues; meta, as duas primeiras da ordenação entregues com CI verde e tabelas em texto acompanhando a visualização.
Sem cliente nem coleta hoje, nenhum KR fala em empresa adequada ou risco reduzido: mede-se leitura entregue e fronteira respeitada.
