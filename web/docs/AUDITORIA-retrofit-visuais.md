# Auditoria — Retrofit de visuais por trilha

Registro do `PLANO-retrofit-visuais` (ícones, `natureza` e animação seletiva, trilha por trilha),
sem tocar no player: o congelamento de 01/dez/2026 vale durante todo o plano.

- **Base:** `main` em `a548560` (05/dez/2026).
- **Organização:** este arquivo guarda o que é comum (a onda 0 e o resumo final). Cada trilha
  tem o seu, `web/docs/auditoria-retrofit/<trilha>.md`, criado no PR da trilha, com a
  re-auditoria, a triagem, a natureza, as animações, as divergências entre o plano e o código e
  os pedidos ao player. Assim os PRs de trilhas diferentes não se tocam e não conflitam entre si.
- **Regra das divergências:** onde o plano e o código ou o marco divergem, vale o código ou o
  marco, e a divergência fica registrada aqui.

## 0. Onda 0 — congelamento, catraca e linha de base

### 0.1 Nota de congelamento

**Divergência.** O plano (§2) diz que a nota de congelamento estava só no fim da
`AUDITORIA-player-camera.md` (§8.4). Na verdade, ela já está no README desde o PR #215, no
parágrafo "Player frozen since 01/dez/2026". Neste PR, o parágrafo só ganha o foco atual: o
retrofit trilha por trilha e o destino dos pedidos que o player não atende ("Pedidos ao player",
abaixo).

### 0.2 Catraca

A catraca é o campo `cobertura_completa: true` no `course.yaml` da trilha, validado por
`aggregator/internal/course/diagrams_catraca.go`. A trilha entra no PR que a completa e não sai.

**Divergência (06/dez/2026).** Até aqui a catraca era uma lista, `trilhasComCoberturaCompleta`,
no próprio `diagrams_catraca.go`. Com um PR por trilha abertos em paralelo, todo merge fazia os
outros conflitarem nessa lista e na seção de cada trilha deste arquivo. A lista virou o campo do
`course.yaml` e as seções viraram arquivos por trilha; a regra não mudou.

- **O que ela barra:** numa trilha com o campo, falha o build:
  - um nó de `topologia` sem `icone`;
  - um participante de `sequencia` sem `icone`;
  - um estado de `estados` sem `natureza`.
- **O que fica de fora:** `fluxo` e `grafico`, cujos nós são atividades e séries.
- **Alcance:** a catraca olha **todos os arquivos** de `diagramas/` da trilha, inclusive as
  camadas de walkthrough.
- **Testes:** `diagrams_catraca_test.go` cobre um caso válido e um inválido por tipo, e uma trilha
  fora da catraca, que não falha.
- **Natureza:** isto é validação de conteúdo no compilador, não recurso de player.

O `cmd/cobertura` ganhou duas coisas: a coluna **Natureza** (estados com `natureza` sobre o total
de estados) e a marca 🔒 nas trilhas que estão na catraca.

### 0.3 Linha de base (05/dez/2026, por nó)

**Divergência de medida.** A tabela da §6 do plano conta **arquivos**. Aqui a contagem é **por
nó**, e é essa que vale para a catraca.

Ela também difere da do `cmd/cobertura` num ponto: o relatório olha só os diagramas citados por
um marco ou por um walkthrough, e esta tabela olha todos os arquivos de `diagramas/`, que são os
que a catraca valida.

| Trilha | Arquivos | Ícones (nós com ícone/total) | Natureza (estados com natureza/total) | Animados |
|---|---:|---:|---:|---:|
| `arquitetura-de-software` | 7 | 0/25 | — | 0 |
| `arquitetura-de-solucoes` | 7 | 0/24 | — | 0 |
| `arquitetura-eventos` | 11 | 9/39 | 0/8 | 3 |
| `concorrencia-e-recursos` | 10 | 0/20 | — | 2 |
| `conectividade-multicloud` | 13 | 0/40 | 0/11 | 2 |
| `credito-e-risco` | 17 | 0/12 | 0/20 | 0 |
| `dados-distribuidos` | 14 | 10/37 | — | 4 |
| `engenharia-de-dados` | 7 | 0/9 | 0/7 | 1 |
| `engenharia-de-plataforma` | 6 | 0/19 | 0/6 | 0 |
| `entrega-continua-e-devops` | 7 | 0/19 | 0/5 | 2 |
| `go-fintech` | 4 | 0/18 | — | 0 |
| `java-e-jvm` | 1 | 0/8 | — | 0 |
| `kafka` | 13 | 44/44 | 0/5 | 2 |
| `kubernetes` | 14 | 20/68 | — | 5 |
| `ledger-e-contabilidade` | 6 | 0/14 | 0/4 | 1 |
| `lideranca-tecnica` | 7 | 0/10 | — | 0 |
| `ml-em-producao` | 8 | 0/19 | 0/5 | 0 |
| `observabilidade` | 13 | 24/30 | 4/4 | 2 |
| `open-finance-brasil` | 7 | 14/27 | 3/3 | 2 |
| `pagamentos-e-liquidacao` | 8 | 16/25 | 0/10 | 2 |
| `seguranca-aplicacao` | 10 | 8/25 | 0/5 | 2 |
| `spring-boot` | 16 | 17/38 | 3/3 | 3 |
| `system-design` | 11 | 34/34 | 9/9 | 2 |

**Animados antes do plano, por tipo** (217 diagramas e 7 walkthroughs):

| Tipo | Animados/total |
|---|---|
| `topologia` | 6/82 |
| `sequencia` | 18/41 |
| `estados` | 8/21 |
| `fluxo` | 3/63 |
| `grafico` | 0/10 (fora do escopo) |
| **Total** | **35** |

**Pontos que as ondas 3 e 4 precisam resolver.** O retrofit anterior (PRs #216 a #219) deixou
três casos sem ícone de propósito. A regra do plano (§3) não admite isso, então cada nó desses
recebe um ícone ou vira registro em "Pedidos ao player":

- `spring-boot`: os diagramas de nível de código (proxy, threads, lost-update, versão otimista).
- `observabilidade`: `obs-saltos-de-correlacao`, cujos nós são sinais.
- `kafka`: os 5 estados de `kafka-membro-no-rebalance` ainda estão sem `natureza`.

## Pedidos ao player

Casos em que uma trilha pediu algo que o player não faz. Nada disso é implementado durante o
congelamento. Cada trilha registra os seus na seção "Pedidos ao player" do próprio arquivo, em
`auditoria-retrofit/<trilha>.md`, com o diagrama, o que faltou e o contorno usado. O resumo final
os consolida.

## Resumo final

Escrito com as 23 trilhas do plano retrofitadas, em 5 de dezembro de 2026.

Estado das trilhas:

- **PRs:** um por trilha, #221 a #244. As 5 trilhas da onda 1, de domínio regulado
  (`pagamentos-e-liquidacao`, `open-finance-brasil`, `ledger-e-contabilidade`, `credito-e-risco` e
  `go-fintech`), entraram depois da revisão do Julio. O estado de cada PR fica no GitHub. Os números
  abaixo assumem as 23 trilhas como estão nos seus PRs.
- **Orçamento de rotas:** `arquitetura-de-software` segue sendo a rota "marco com diagrama estático".
  Por isso ficou sem animação, e o player dessa rota foi remedido com o sprite de ícones (+1088 B),
  por decisão do Julio. Os detalhes estão na seção da trilha.
- **Na catraca:** 22 trilhas. `arquitetura-eventos` fica fora por decisão do Julio: ESCALADA sem
  natureza até fechar o risco do fin-flow.

Fora do plano ficam as 6 trilhas `aws-para-backend`, `azure-para-backend`, `ia-na-engenharia`,
`kotlin-backend`, `redis-em-producao` e `terraform-e-iac`.

### Animados antes e depois, por tipo

A contagem é das especificações com `animacao` nas 23 trilhas do plano. As camadas de walkthrough não
entram. O "antes" é a `main` no congelamento (merge do #220).

| Tipo | Antes | Depois | Novos |
|---|---|---|---|
| sequencia | 18 | 31 | 13 |
| estados | 8 | 17 | 9 |
| fluxo | 3 | 9 | 6 |
| topologia | 6 | 19 | 13 |
| **Total** | **35** | **76** | **41** |

**Pós-retrofit (#249):** a animação de `as-portas-e-adaptadores` voltou, quando o orçamento por rota
passou a medir o marco. São **77** animados, e 20 em `topologia`.

| Trilha | Antes | Depois |
|---|---|---|
| `pagamentos-e-liquidacao` | 2 | 3 |
| `open-finance-brasil` | 2 | 4 |
| `ledger-e-contabilidade` | 1 | 3 |
| `credito-e-risco` | 0 | 7 |
| `go-fintech` | 0 | 2 |
| `arquitetura-eventos` | 3 | 3 |
| `dados-distribuidos` | 4 | 7 |
| `concorrencia-e-recursos` | 2 | 5 |
| `seguranca-aplicacao` | 2 | 4 |
| `system-design` | 2 | 3 |
| `kubernetes` | 5 | 6 |
| `kafka` | 2 | 5 |
| `spring-boot` | 3 | 5 |
| `observabilidade` | 2 | 3 |
| `conectividade-multicloud` | 2 | 4 |
| `entrega-continua-e-devops` | 2 | 3 |
| `engenharia-de-plataforma` | 0 | 2 |
| `engenharia-de-dados` | 1 | 3 |
| `ml-em-producao` | 0 | 2 |
| `arquitetura-de-software` | 0 | 0 |
| `arquitetura-de-solucoes` | 0 | 1 |
| `java-e-jvm` | 0 | 1 |
| `lideranca-tecnica` | 0 | 0 |

### Candidatos a walkthrough

Ficam só registrados: criar walkthrough é autoria, fora do congelamento.

| Trilha | Candidato | Motivo |
|---|---|---|
| `credito-e-risco` | `cr-ciclo` com `cr-saga`, `cr-buckets` e `cr-estagios` | Contam um contrato da proposta à baixa, com mudança de escala do contrato para a carteira |
| `concorrencia-e-recursos` | `cr-debito-ponta-a-ponta` | O débito atravessa todas as camadas da trilha, e cada uma cobre uma falha: a lição é o caminho inteiro |

### Pedidos ao player

São **10 linhas** na tabela "Pedidos ao player", sobre **6 pedidos distintos**: 5 de ícone e 1 de
comportamento do player.

**Atualização de 06/dez/2026 (#248, primeiro descongelamento):** os 5 pedidos de ícone foram
atendidos com `thread`, `memoria`, `telemetria`, `mensagem`, `conta` e `lancamento`. Das 10 linhas,
**9 estão atendidas** e **1 segue em aberto**: animar um par lado a lado sem acionar a câmera
(`spring-boot`), que é comportamento de player e continua congelado.

| Pedido | Trilhas | Contorno |
|---|---|---|
| Ícone de thread, goroutine ou frame | `concorrencia-e-recursos`, `spring-boot`, `java-e-jvm` | `job` |
| Ícone de estado ou objeto em memória | `concorrencia-e-recursos`, `java-e-jvm` | `cache` |
| Ícone de sinal de telemetria | `go-fintech`, `observabilidade` | `arquivo` |
| Ícone de evento ou mensagem | `arquitetura-eventos` | `arquivo` |
| Ícones de conta contábil e de lançamento | `ledger-e-contabilidade` | `banco` e `arquivo` |
| Animar um diagrama de par lado a lado sem acionar a câmera | `spring-boot` | Fica estático |

Antes de qualquer trabalho de player, depois do congelamento, a prioridade sugerida é:

1. thread (3 trilhas);
2. memória (2 trilhas);
3. telemetria (2 trilhas);
4. a câmera em pares, que hoje deixa estáticos diagramas de par em `spring-boot`, `ml-em-producao`,
   `arquitetura-de-software` e `arquitetura-de-solucoes`.

## Pós-retrofit

Trabalho feito depois do retrofit (#221 a #244), sob a revisão de 06/dez/2026.

### Ícones novos (#248)

**Escopo.** Primeiro descongelamento, aprovado pelo Julio em 06/dez/2026: só o catálogo de ícones e
o sprite crescem, sem forma nova, sem mudança no renderer e sem campo novo no esquema. O catálogo
passa de 13 para 19 ícones, e o sprite, de 1088 B para 1097 B gzip (teto: 4 KB).

**Orçamento por rota.** Com o comentário de cabeçalho, o sprite chegava a 1291 B, e o player da rota
"marco com gráfico" passava de 12486 B para 12641 B, acima do teto. Nenhum teto sobe: o comentário
saiu do sprite, e o seu conteúdo (grade, traço, `currentColor`) foi para o README. Com isso, os 19
ícones custam só 9 B a mais que os 13, e todas as rotas passam com os tetos atuais.

**Divergências com a task.**

- A task cita a `main` em `1c852cd`, mas esse é o commit do #245. A base real é `3615b4b`, o merge
  do #244.
- A task fala em "a tabela 'Pedidos ao player'" de cada trilha. Em `arquitetura-eventos`,
  `go-fintech` e `ledger-e-contabilidade` os pedidos são itens de lista, não tabela, e foram
  marcados no mesmo formato.
- A task pede os ícones "legíveis em 16 px nos dois temas". O site tem **um** tema, o escuro, como
  já registrado em `AUDITORIA-icones-e-metricas.md`. Conferi o sprite em `currentColor` sobre fundo
  claro e escuro, e as figuras reais (`lg-partida`, `cr-deadlock`, `ae-arvore-causal`) no tema do
  site.

**Trocas.** São 60 nós em 10 trilhas: 6 para `conta`, 2 para `lancamento`, 12 para `memoria`, 9 para `mensagem`, 7 para `telemetria`, 24 para `thread`.
A tabela de cada troca, com o motivo, está no arquivo da trilha, na seção "Pós-retrofit: ícones
novos". Destas, 10 não estavam em "Pedidos ao player", e o retrofit usou o contorno sem
registrar:

- os workers de `go-sharding-por-conta`, que são goroutines;
- as contas de reserva de `pg-fluxos`;
- `conta` e `lancamentos` de `as-agregado`;
- o adaptador em memória de `as-portas-e-adaptadores`;
- o cálculo em memória de `ml-skew-dois`;
- o campo estático de `jj-pilha-e-heap`.

**Mantidos de propósito** (o ícone atual descreve o nó, ou não há motivo claro para trocar):

- `cr-deadlock` e `cr-ordem-de-aquisicao`, "conta A" e "conta B" em `banco`: são o recurso travado
  pela thread, não o conceito contábil;
- `lg-conta-quente`, sub-contas em `banco`: a figura é sobre contenção de escrita numa linha, isto é,
  armazenamento;
- `as-agregado`, `money` e `estado` em `arquivo`: nenhum dos seis descreve um objeto de valor ou um
  invariante melhor;
- `aso-core-legado`, "D-1 defasado" em `cache`: é de fato uma cópia em cache;
- `aso-landing-zone`, "registro central" em `arquivo`: é o armazenamento dos logs, não o sinal;
- `obs-saltos-de-correlacao`, `runbook` em `arquivo`: é um documento;
- os `job` que são temporizador, reconciliação, pipeline ou batch.

**Layout.** O ícone novo tem o tamanho do antigo, e a forma é desenhada no mesmo retângulo. Compilei
as 23 trilhas antes e depois: os JSON de diagrama diferem só em `icone` e `forma`, e os avisos de
largura são os mesmos. Nenhum layout mudou.

**Legibilidade.** Os 19 ícones foram conferidos em 16 px e 32 px, sobre fundo claro e escuro, e nas
figuras reais, no tema do site.

### Marcos montados sob demanda (#249)

**Problema.** Ao abrir uma trilha, `buildMilestoneBody` montava todos os marcos, e `hydrateDiagrams`
disparava o `import()` do renderer e dos players para todo marco com figura, mesmo fechado. Quem abria
um marco sem diagrama baixava o renderer por causa de outro marco, e o orçamento por rota media a
trilha. Por isso a animação de `as-portas-e-adaptadores` tinha saído (`d86086a`, `975433a`): um teste
decidia conteúdo.

**Re-auditoria e escolha.**

- Todo caminho que abre um marco passa pelo clique em `.node-toggle`:
  - o toggle;
  - `expandMilestone` e `scrollToMilestone` (deep link, "Continuar", anterior/próximo);
  - o retorno do desvio (`course-view.js`, que chama `expandMilestone` antes de `returnToPoint`).

  A hidratação foi para esse clique, na primeira abertura, de forma síncrona. Assim, `diagramsReady`
  já existe quando `returnToPoint` o lê.
- **O HTML continua montado na hora; só o `import()` espera.** Montar todos os corpos da maior trilha
  custa cerca de 12 a 14 ms (`dados-distribuidos`, 18 marcos: 11,9 ms; `redis-em-producao`: 13,7 ms;
  `spring-boot`: 12,4 ms; Chromium). Montar sob demanda tiraria da página as âncoras de conceito,
  os pontos de retorno e as descrições textuais dos marcos fechados, e não compensa esse custo.
- `hydrateMilestone` é idempotente: fechar e reabrir não baixa de novo nem duplica figura.

**Divergências com a task.**

- **"Zero módulo de diagrama".** `diagram-svg.js` (2053 B) é o helper de SVG que `minimap.js`,
  `paths-view.js` e `capstone-view.js` importam estaticamente, em toda rota, inclusive o início. Ele
  conta no "player" pela regra do orçamento, mas não é renderer nem player. A rota nova exige zero
  módulo além dele: nem `diagram.js`, nem `diagram-*`, nem `walkthrough*`, nem o sprite.
- **Deep link para "passo de diagrama".** Não existe hash de passo para diagramas animados. Existem:
  - o evento de walkthrough (`#/learn/<slug>/<marco>/wt/<id>/<evento>`);
  - o ponto de conceito dentro de um diagrama (`#/learn/<slug>/<marco>/<conceito>`, que
    `diagram.js resumeReturnPoint` resolve depois de desenhar).

  Os dois seguem cobertos por `walkthrough.spec.js`, `diagram-stepper.spec.js` e `diagram.spec.js`.
- **Impressão.** O site não tem CSS de impressão. Um marco fechado tem `.hidden` e não sai na
  impressão, hoje e antes. Um marco aberto está hidratado. Nada muda.

**Medidas por rota** (Chromium, gzip do arquivo servido; código = js + svg; dados sem o feed). O
"antes" é a cabeça do #248 com o spec e os dados dela; o "depois" é este PR. O código cresce 197 B
em toda rota: `hydrateMilestone` e o seu `WeakSet`.

| Rota | Antes: código · player | Depois: código · player | Teto |
|---|---|---|---|
| início | 79165 · 2053 | 79362 · 2053 | igual |
| trilha sem diagrama (`kotlin-backend`) | 79165 · 2053 | 79362 · 2053 | igual |
| **trilha aberta sem marco expandido** (`system-design`, nova) | **101765 · 24653** | **79362 · 2053** | novo: medido + 10%, e zero módulo |
| marco com diagrama estático (`arquitetura-de-software/estilos-arquiteturais`) | 86427 · 9315 | 86624 · 9315 | igual |
| caso Pix (`system-design/caso-pix-ponta-a-ponta`) | 101765 · 24653 | 101962 · 24653 | igual |
| walkthrough e métricas (`dados-distribuidos/transacoes-distribuidas`) | 101765 · 24653 | 101962 · 24653 | igual |
| gráfico (`lideranca-tecnica/planejar-e-prever-com-dados`) | 89559 · 12447 | 88659 · 11350 | igual |

O "antes" da rota nova é a mesma página sem este PR: abrir `system-design` baixava o renderer, os
players, a câmera, as métricas e o sprite, sem nenhum marco aberto.

**Leitura da tabela:**

- **As rotas de marco com animação e walkthrough medem o mesmo player.** Os seus marcos já usavam
  todos os módulos das suas trilhas.
- **A rota de gráfico cai 1097 B de player.** Antes, a trilha baixava o sprite por causa dos ícones
  de outros marcos; o marco do gráfico não tem ícone. O teto fica: a base dele já era 11350, de
  03/dez.
- **Nenhum teto subiu.** Onde a medida nova passou da base antiga (código de 79165 para 79362 B,
  dentro dos 10%), a base antiga ficou.
- **O ganho vira catraca na rota nova.** Ela tem teto de medido + 10% e, além disso, um `expect`
  explícito de zero módulo.
- **A rota estática continua no marco `estilos-arquiteturais`,** que só tem topologias estáticas.
  Com a animação de `as-portas-e-adaptadores` de volta, abrir a trilha inteira, como antes, baixaria
  16382 B de player. Medindo o marco, são 9315 B, dentro do teto de 9306 + 10%.

**Animação de `as-portas-e-adaptadores`.** Reaplicada de `30fd6a8`, com as seis legendas. Conferi
cada uma contra o marco 04:

- o DTO mapeado no adaptador de entrada;
- a porta declarada pelo núcleo;
- o teste de contrato nos dois adaptadores;
- a ACL como mais um adaptador.

O registro está na auditoria da trilha.

**Testes.**

- `marcos-sob-demanda.spec.js` cobre:
  - abrir a trilha não baixa módulo, e abrir o marco baixa;
  - fechar e reabrir não baixa de novo nem duplica figura;
  - "Continuar";
  - deep link que desenha só o seu marco;
  - falha no `import()`, que deixa título e descrição (C8).
- `desvio.spec.js` ganhou o retorno para um marco ainda não hidratado, com figura acima do termo
  (`observabilidade/opentelemetry`, ADOT).

