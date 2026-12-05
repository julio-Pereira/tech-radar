# Auditoria — Retrofit de visuais por trilha

Registro do `PLANO-retrofit-visuais` (ícones, `natureza` e animação seletiva, trilha por trilha),
sem tocar no player: o congelamento de 01/dez/2026 vale durante todo o plano.

- **Base:** `main` em `a548560` (05/dez/2026).
- **Organização:** uma seção por trilha, na ordem em que os PRs entram. Cada seção registra a
  re-auditoria, a triagem, a natureza, as animações e as divergências entre o plano e o código.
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

A catraca é a lista `trilhasComCoberturaCompleta` em
`aggregator/internal/course/diagrams_catraca.go`, que começa vazia.

- **O que ela barra:** numa trilha da lista, falha o build:
  - um nó de `topologia` sem `icone`;
  - um participante de `sequencia` sem `icone`;
  - um estado de `estados` sem `natureza`.
- **O que fica de fora:** `fluxo` e `grafico`, cujos nós são atividades e séries.
- **Alcance:** a catraca olha **todos os arquivos** de `diagramas/` da trilha, inclusive as
  camadas de walkthrough.
- **Testes:** `diagrams_catraca_test.go` cobre um caso válido e um inválido por tipo, e uma trilha
  fora da lista, que não falha.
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

## `pagamentos-e-liquidacao` (onda 1, aguarda revisão do Julio)

### Re-auditoria

A trilha tem 8 arquivos: 6 diagramas citados por marcos e as 2 camadas do walkthrough
`pg-um-pix-por-dentro`.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 64% (16/25) | 100% (25/25) |
| Natureza (`cmd/cobertura`) | 0% (0/10) | 100% (10/10) |
| Animados (citados por marco) | 2 | 3 |

Ficavam sem ícone 9 nós, em dois diagramas:

- `pg-cartao`: 4 participantes;
- `pg-fluxos`: 5 nós.

`pg-pix` e as duas camadas do walkthrough já tinham ícones.

### Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `pg-fluxos` | 01 | topologia | estático | A lição é a separação entre informação e fundos, visível de uma vez; a diferença de prazo está nos rótulos e na prosa |
| `pg-pix` | 02 | sequencia | já animado | Confere nos testes da 1.9 |
| `pg-wt-ecossistema`, `pg-wt-psp` | 02 | topologia | já animado (walkthrough) | Camadas de `pg-um-pix-por-dentro` |
| `pg-bloqueio-cautelar` | 03 | estados | estático | 4 estados com duas saídas óbvias; a lição (cautelar é preventivo, MED é recuperação) está na tabela da prosa |
| `pg-med` | 03 | estados | **animar** | O caminho é a lição: bloqueio, análise e desfecho, com o desvio pelo rastreio quando o valor já saiu |
| `pg-cartao` | 04 | sequencia | já animado | Confere nos testes da 1.9 |
| `pg-recebiveis` | 05 | fluxo | estático | Pipeline linear seguido da divisão em parcelas; a lição é a soma das linhas |

Resultado: 1 animação nova, no marco 03, que fica com 1 dos 2 animados permitidos. Nenhum
candidato a walkthrough: os marcos 06 a 10 não têm diagrama, e criar diagramas é autoria, fora
deste plano.

### Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `pg-cartao` | lojista | `cliente` | Na figura, é quem inicia a autorização: cliente do adquirente |
| `pg-cartao` | adquirente, bandeira, emissor | `instituicao` | O tema é o modelo de quatro partes, com uma instituição em cada salto |
| `pg-fluxos` | PSP do pagador, PSP do recebedor | `instituicao` | Duas instituições trocando a mensagem |
| `pg-fluxos` | reserva do pagador, reserva do recebedor | `banco` | São contas onde o saldo fica guardado |
| `pg-fluxos` | liquidação | `plataforma` | A infraestrutura que move os fundos entre as reservas. As reservas é que guardam o saldo, por isso não é `banco` |

### Natureza

**Perspectiva adotada:** a do **Pix**, não a de quem reclama. Um estado em que o Pix é desfeito
leva `falha`, e o glifo `est-desfeito` diz exatamente isso. Um estado em que o crédito fica de pé
leva `sucesso`. Vale para os dois diagramas.

**Ponto de revisão:** no MED, "DEVOLVIDO" é o bom desfecho para a vítima, mas aparece em vermelho.
A alternativa é adotar a perspectiva do processo de reclamação, invertendo as duas naturezas.

| Diagrama | Estado | Natureza | Raciocínio |
|---|---|---|---|
| `pg-bloqueio-cautelar` | RECEBIDO | `neutro` | Início do processo, sem espera |
| `pg-bloqueio-cautelar` | BLOQUEIO CAUTELAR | `neutro` | O recebedor espera **a própria análise**: a saída é uma decisão dele, não um resultado desconhecido a consultar. Por isso não é `indeterminado` |
| `pg-bloqueio-cautelar` | LIBERADO | `sucesso` | O valor fica disponível ao destinatário |
| `pg-bloqueio-cautelar` | DEVOLVIDO AO PAGADOR | `falha` | O Pix é desfeito |
| `pg-med` | NOTIFICADO | `neutro` | Início do processo |
| `pg-med` | BLOQUEIO DOS RECURSOS | `neutro` | Ação do próprio PSP |
| `pg-med` | EM ANÁLISE | `neutro` | Análise formal com saída decidida pelo processo. Não é `indeterminado`: nada se perdeu, nada precisa ser consultado |
| `pg-med` | RASTREIO DE FUNDOS | `externo` | Depende do bloqueio nas contas seguintes, fora da conta de destino |
| `pg-med` | DEVOLVIDO | `falha` | O Pix é desfeito (ver o ponto de revisão acima) |
| `pg-med` | LIBERADO | `sucesso` | O crédito original fica de pé |

### Animação de `pg-med` e fontes

Todas as legendas saem do marco 03, do parágrafo do MED antes do diagrama, e da `descricao` do
diagrama.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A vítima notifica a fraude ao seu PSP, e o MED começa | "a vítima notifica a fraude ao seu PSP" |
| 2 | O valor ainda disponível na conta de destino fica bloqueado | "os recursos ainda disponíveis na conta de destino são bloqueados dentro do MED" |
| 3 | Com o valor bloqueado, começa a análise formal | "uma análise formal ocorre" |
| 4 | Fraude confirmada: o Pix é desfeito, e a vítima recebe o que ainda havia | "devolução (total ou parcial, conforme o que ainda está disponível)" |
| 5 | Outro caminho: o valor já saiu, e o rastreio segue às contas seguintes | "rastreio de fundos entre contas, quando o valor já foi movido para além da conta de destino original" |
| 6 | O rastreio bloqueia adiante, mais lento e mais caro, e a análise retoma | "um processo mais lento e mais caro" e a transição `rastreio → análise` do diagrama |
| 7 | Reclamação improcedente: o bloqueio é liberado, e o Pix fica como estava | "ou liberação do bloqueio" |

O diagrama não tem `indicadores` (nenhum valor com fonte no marco) nem `foco`.

### Pedidos ao player

Nenhum.

## `open-finance-brasil` (onda 1, aguarda revisão do Julio)

### Re-auditoria

A trilha tem 7 arquivos: 5 diagramas citados por marcos e as 2 camadas do walkthrough
`of-iniciacao-ponta-a-ponta`.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 51% (14/27) | 100% (27/27) |
| Natureza (`cmd/cobertura`) | 100% (3/3) | 100% (3/3) |
| Animados (citados por marco) | 2 | 4 |

Ficavam sem ícone 13 nós:

- `of-ecossistema`: 6 nós;
- `of-dcr`: 3 participantes;
- `of-fapi`: 4 participantes.

A natureza de `of-consentimento` já tinha sido feita na Fase 1.9.

### Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `of-ecossistema` | 01 | topologia | estático | A lição são os papéis e quem confirma cada um: estrutura |
| `of-dcr` | 02 | sequencia | **animar** | Handshake de registro: o transmissor só devolve o `client_id` **depois** de conferir a SSA no diretório, e a ordem é a lição |
| `of-fapi` | 03 | sequencia | **animar** | PAR, consentimento, código, troca com PKCE e chamada vinculada: cada passo protege o seguinte |
| `of-consentimento` | 04 | estados | já animado | Confere nos testes da 1.9 |
| `of-iniciacao` | 07 | sequencia | já animado | Confere nos testes da 1.9 |
| `of-wt-ecossistema`, `of-wt-detentora` | 07 | topologia | já animado (walkthrough) | Camadas de `of-iniciacao-ponta-a-ponta` |

Resultado: 2 animações novas, uma no marco 02 e outra no marco 03, cada marco com 1 animado. São
4 animados em 7 arquivos, abaixo do teto de 50% para os "animar" da triagem (2 de 7). Nenhum
candidato novo a walkthrough.

### Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `of-ecossistema` | cliente | `cliente` | Quem consente |
| `of-ecossistema` | receptora (TPP), ITP (TPP) | `instituicao` | Instituições de fora, que chamam o banco |
| `of-ecossistema` | transmissora, detentora de conta | `gateway` | São **papéis do mesmo banco**, dentro do grupo "banco do cliente". Usar `instituicao` sugeriria duas instituições, contra a lição de que um banco exerce os dois papéis e cada chamada é feita num só. Cada papel é a fachada de API daquele papel |
| `of-ecossistema` | diretório | `identidade` | A autoridade que confirma quem é participante, com que papel e em que estado |
| `of-dcr` | TPP | `instituicao` | Participante de fora |
| `of-dcr` | transmissor (AS) | `identidade` | O servidor de autorização, que registra o cliente OAuth |
| `of-dcr` | diretório | `identidade` | Assina a SSA e publica o JWKS: a âncora de confiança. Os dois nós `identidade` se distinguem pelo papel (destaque × externo) |
| `of-fapi` | TPP | `instituicao` | Participante de fora |
| `of-fapi` | cliente | `cliente` | Quem autentica e consente |
| `of-fapi` | servidor de autorização | `identidade` | Emite o token |
| `of-fapi` | API de dados | `gateway` | A borda que confere o token e o certificado. É o mesmo ícone da "API de pagamentos" em `of-wt-detentora` |

### Animações e fontes

**`of-dcr`** (marco 02). Fontes: as seções "SSA" e "DCR" do marco, e a `descricao` do diagrama.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O TPP obtém do diretório a SSA, um JWT assinado pelo diretório | "A SSA [...] é um JWT assinado pelo diretório" |
| 2 | O TPP apresenta a SSA ao registro do transmissor, numa conexão mTLS | `descricao`: "Na conexão mTLS, apresenta a SSA ao endpoint de registro" |
| 3 | O transmissor busca no diretório o JWKS e o status atual da organização | "o status atual da organização que ela representa" |
| 3 (anotação) | SSA bem assinada de org revogada não vale | "uma SSA tecnicamente bem assinada, mas de uma organização já revogada, não deveria ser aceita" |
| 4 | Confere assinatura, emissor, expiração e se o certificado é da mesma organização | "verificar a assinatura [...], o emissor, a expiração" e, na `descricao`, "se o certificado de transporte é da mesma organização da SSA" |
| 5 | Só então devolve o client_id; atualizar e remover seguem o mesmo ciclo | "registrar, atualizar (metadados, chaves) e remover" |

**`of-fapi`** (marco 03). Fontes: as seções "PAR", "Token vinculado ao certificado" e
"`redirect_uri` exata, PKCE, `state` e `nonce`" do marco.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O TPP empurra o request object assinado pelo PAR e recebe uma referência opaca | "o cliente empurra os parâmetros [...] recebendo em troca uma referência opaca" |
| 2 | O cliente autentica e consente no servidor de autorização | `descricao`: "autentica e consente" |
| 3 | O código volta à redirect_uri exata, com state e nonce conferidos | Seção da `redirect_uri` exata, PKCE, `state` e `nonce` |
| 4 | Na troca, o TPP prova o PKCE e recebe um token vinculado ao certificado | `descricao`: "Na troca do código, o TPP prova o PKCE [...] e recebe um token vinculado ao certificado" |
| 5 | A API só aceita o token se a conexão atual usa o mesmo certificado | "verifica que o certificado da conexão atual é o mesmo que o vinculado" |
| 5 (anotação) | token copiado não serve sem a chave | "torna um token roubado (copiado de algum lugar) inútil para quem não também possui a chave privada" |

Nenhum dos dois diagramas tem `indicadores` ou `foco`.

### Pedidos ao player

Nenhum.

## `ledger-e-contabilidade` (onda 1, aguarda revisão do Julio)

### Re-auditoria

A trilha tem 6 arquivos, todos citados por marcos, e nenhum walkthrough.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/14) | 100% (14/14) |
| Natureza (`cmd/cobertura`) | 0% (0/4) | 100% (4/4) |
| Animados (citados por marco) | 1 | 3 |

Ficavam sem ícone 14 nós, em três topologias:

- `lg-partida`: 4 nós;
- `lg-conciliacao-vias`: 4 nós;
- `lg-conta-quente`: 6 nós.

Ficavam sem natureza os 4 estados de `lg-holds`.

### Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `lg-partida` | 01 | topologia | estático | Composição de um lançamento: as três pernas e a soma valem juntas, de uma vez |
| `lg-estorno` | 03 | fluxo | **animar** | A cadeia append-only cresce no tempo: original, tentativa de UPDATE negada, estorno, relançamento e estorno de estorno. A ordem é a lição |
| `lg-holds` | 04 | estados | já animado | Confere nos testes da 1.9 |
| `lg-conciliacao-vias` | 08 | topologia | estático | Estrutura: o que se compara com o quê, por dentro e por fora |
| `lg-conciliacao` | 08 | fluxo | **animar** | O caminho tomado é a lição: regra, heurística, e o desfecho em conciliado, timing ou exceção |
| `lg-conta-quente` | 09 | topologia | estático | A lição é a forma (fragmentos somados), não uma mudança no tempo |

Resultado: 2 animações novas, uma no marco 03 e outra no marco 08, cada marco com 1 animado. São
3 animados em 6 arquivos. Os "animar" da triagem são 2 de 6, abaixo de 50%. Nenhum candidato a
walkthrough.

### Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `lg-partida` | D pagador, C recebedor, C tarifas | `banco` | Cada perna cai numa conta, que guarda saldo. **Contorno:** o catálogo não tem "conta contábil" (ver "Pedidos ao player") |
| `lg-partida` | lançamento | `arquivo` | O lançamento é um registro do journal. **Contorno**, idem |
| `lg-conciliacao-vias` | razão, subrazão, saldo materializado | `banco` | As três fontes guardadas que precisam contar a mesma história. Usar `cache` no saldo sugeriria uma cópia descartável, e ele não é |
| `lg-conciliacao-vias` | arquivo do arranjo | `arquivo` | Arquivo externo |
| `lg-conta-quente` | lançamentos de tarifa | `fila` | O fluxo contínuo de escritas que chega e é distribuído entre os fragmentos |
| `lg-conta-quente` | tarifas #1, #2, #3 e saldo lógico | `banco` | Sub-contas e a conta lógica: saldo guardado. A conta lógica se distingue pelo destaque |
| `lg-conta-quente` | consulta de saldo | `cliente` | Quem lê o saldo |

### Natureza

| Estado | Natureza | Raciocínio |
|---|---|---|
| ATIVA | `externo` | A saída depende de um evento de fora do ledger (a captura ou a liberação que o fluxo de autorização manda) ou do relógio. Não é `indeterminado`: nada ficou sem resposta |
| CAPTURADA | `sucesso` | A reserva vira lançamento real |
| LIBERADA | `falha` | A reserva se desfaz sem efeito no razão. O glifo `est-desfeito` diz isso |
| EXPIRADA | `falha` | Idem, porque o prazo passou |

**Ponto de revisão.** LIBERADA e EXPIRADA são desfechos normais, não erros, mas o build exige
que todo terminal seja `sucesso` ou `falha`. Escolhi `falha` porque nos dois casos a reserva **se
desfaz**: é a mesma leitura do glifo e da perspectiva usada em `pagamentos-e-liquidacao`. Nenhuma
regra foi relaxada.

### Animações e fontes

**`lg-estorno`** (marco 03). Fontes: as seções "Trilha de auditoria por lançamento" e "Estorno de
estorno" do marco, e a `descricao` do diagrama.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O lançamento L1 foi gravado com a tarifa errada | `descricao`: "O lançamento original, com a tarifa errada" |
| 2 | Corrigir L1 no lugar não existe: o banco nega UPDATE e DELETE à aplicação | `descricao`: "o banco recusa UPDATE e DELETE do papel da aplicação" |
| 3 | A correção é L2, o estorno: o lançamento inverso exato, com referência a L1 | "a referência explícita ao lançamento original" |
| 4 | Depois vem L3, o relançamento com a tarifa correta | `descricao`: "depois vem o relançamento correto" |
| 5 | Outro caso: se o estorno foi engano, L4 o desfaz, referenciando L2 | "o estorno foi feito por engano [...] cada um referenciando explicitamente o anterior" |
| 5 (anotação) | cada elo guarda quem, quando e por quê | "quem [...] iniciou a operação, quando foi registrado, por que" |

**`lg-conciliacao`** (marco 08). Fontes: as seções "Tolerâncias", "Diferenças de timing × erros
reais", "Fila de exceções, aging e dono" e "Automação progressiva" do marco.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O razão e o arquivo externo entram juntos na conciliação | `descricao` |
| 2 | Regras determinísticas primeiro: chave exata e tolerância explícita | "começa com regras determinísticas (chave exata, tolerância explícita)" |
| 3 | O que casa está conciliado; reprocessar o mesmo arquivo não duplica nada | `descricao`: "reprocessar o mesmo arquivo não duplica nada" |
| 4 | O resto vai para heurísticas, sempre revisadas por humano | "heurísticas [...] para o resto, sempre revisadas por humano" |
| 5 | Divergência de timing: a linha que falta hoje aparece no arquivo de amanhã | "a linha que falta hoje aparece no arquivo de amanhã" |
| 6 | Erro real não se resolve com tempo: vai à fila de exceções, com aging e dono | "Um erro real [...] não se resolve com tempo" e "fila de exceções, cada uma com idade [...] e um dono" |

Nenhum dos dois diagramas tem `indicadores` ou `foco`.

### Pedidos ao player

- **`lg-partida`:** falta um ícone de **conta contábil** e outro de **lançamento**. Os nós são
  pernas e um lançamento, não componentes. Contorno: `banco` nas contas e `arquivo` no
  lançamento, que leem razoavelmente bem. Um ícone novo no sprite é recurso de player, e fica
  para quando o congelamento for revisto.

## `kubernetes` (onda 3)

### Re-auditoria

A trilha tem 14 arquivos: 12 diagramas citados por marcos e as camadas `k8s-wt-cluster` e
`k8s-wt-node` do walkthrough `k8s-do-apply-ao-pod-ready`.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 29% (20/68) | 100% (68/68) |
| Natureza (`cmd/cobertura`) | — | — |
| Animados (citados por marco) | 5 | 6 |

Divergências do plano com o código:

- **Nenhum diagrama `estados`.** Natureza não se aplica.
- **Os ícones que já havia estavam em `k8s-control-plane` (7) e nas duas camadas do walkthrough.**
  Ficavam sem ícone 48 nós, em 9 diagramas. Os dois fluxos (`k8s-escala-por-lag` e
  `k8s-operator`) ficam fora da catraca.
- **Três diagramas passaram de 1100 px com os ícones.** Nenhum teto subiu; os três mudaram de
  layout:
  - `k8s-deployment-e-service` (1152 px): o Service desceu para baixo dos pods, e o diagrama
    ficou com 3 colunas;
  - `k8s-gitops` (1152 px): o cluster desceu para baixo do Argo CD e o `kubectl edit` foi para
    o lado dele, também em 3 colunas;
  - `k8s-rolling-update` (1139 px): com ícone, 5 colunas não cabem nem com o rótulo mais curto
    (40 + 4 × (160 + 56) + 160 + 40 = 1104 px). Os 5 pods passaram a uma coluna dentro do
    Deployment, com o Service à esquerda, no meio. A animação não muda.
- **Os marcos 06 e 13 já tinham 2 animados cada**, que é o teto: `k8s-gitops` (13) fica estático
  por isso.

### Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `k8s-control-plane` | 01 | topologia | estático | O walkthrough `k8s-do-apply-ao-pod-ready` já anima o caminho do apply ao pod |
| `k8s-deployment-e-service` | 02 | topologia | estático | A hierarquia de objetos e o selector: estrutura |
| `k8s-gateway-api` | 04 | topologia | estático | Quem é dono de cada objeto: estrutura |
| `k8s-rolling-update` | 06 | topologia | já animado | Confere com o novo layout |
| `k8s-terminacao-do-pod` | 06 | sequencia | já animado | Confere |
| `k8s-escala-por-lag` | 07 | fluxo | já animado | Confere |
| `k8s-operator` | 08 | fluxo | estático | O laço de reconciliação, lido de uma vez |
| `k8s-rbac-e-identidade` | 10 | topologia | estático | Mapa de permissões dentro e fora do cluster |
| `k8s-default-deny-e-mtls` | 11 | topologia | **animar** | O marco ensina na ordem: fecha tudo, abre o necessário, o DNS quebra primeiro, e o pod sem policy continua de fora |
| `k8s-blue-green` | 13 | topologia | já animado | Confere |
| `k8s-canary-com-analise` | 13 | topologia | já animado | Confere |
| `k8s-gitops` | 13 | topologia | estático | O marco 13 já tem 2 animados |
| `k8s-wt-cluster`, `k8s-wt-node` | — | topologia | já animado (walkthrough) | Camadas de `k8s-do-apply-ao-pod-ready` |

Resultado: 1 animação nova, no marco 11. É 1 "animar" em 14 arquivos. Nenhum candidato novo a
walkthrough.

### Ícones

Objetos declarativos do Kubernetes (Deployment, ReplicaSet, GatewayClass, HTTPRoute, RoleBinding,
ClusterRole, AnalysisTemplate, os ConfigMaps) usam `arquivo`: são manifestos guardados na API, e
`arquivo` é o ícone de "arquivos e objetos". Por isso não há Pedido ao player. Os componentes do
control plane seguem `k8s-control-plane`, que já usava `plataforma`.

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `k8s-blue-green`, `k8s-canary-com-analise`, `k8s-deployment-e-service`, `k8s-gateway-api`, `k8s-rolling-update` | Service, tráfego do pix-gateway | `rede` | O Service é um IP virtual que distribui conexões; o mesmo ícone do kube-proxy no walkthrough |
| `k8s-blue-green` | blue v1, green v2 | `servico` | Conjuntos de pods da aplicação |
| `k8s-canary-com-analise` | estável v1, canário v2 | `servico` | Idem |
| `k8s-canary-com-analise` | AnalysisTemplate | `arquivo` | Objeto declarativo |
| `k8s-canary-com-analise` | Prometheus | `banco` | Base de séries temporais consultada pela análise |
| `k8s-default-deny-e-mtls` | Gateway (borda) | `gateway` | A entrada do cluster |
| `k8s-default-deny-e-mtls` | pix-gateway, ledger-core, outro pod | `servico` | Pods da aplicação |
| `k8s-default-deny-e-mtls` | kube-dns | `rede` | Resolução de nomes |
| `k8s-deployment-e-service` | Deployment, ReplicaSet v1 e v2 | `arquivo` | Objetos declarativos |
| `k8s-deployment-e-service`, `k8s-gateway-api` | pods | `servico` | O ícone dos containers do pod em `k8s-control-plane` |
| `k8s-gateway-api` | GatewayClass, HTTPRoute | `arquivo` | Objetos declarativos |
| `k8s-gateway-api` | Gateway | `gateway` | A borda que a plataforma opera |
| `k8s-gitops` | CI: sem credencial | `job` | Execução de pipeline |
| `k8s-gitops` | PR: autor ≠ revisor | `pessoa` | A lição é a revisão por outra pessoa |
| `k8s-gitops` | repo de config (Git) | `arquivo` | Os manifestos versionados |
| `k8s-gitops` | Argo CD, cluster | `plataforma` | Infraestrutura da plataforma |
| `k8s-gitops` | kubectl edit à mão | `cliente` | O mesmo ícone do `kubectl` em `k8s-control-plane` |
| `k8s-rbac-e-identidade` | SA pix-gateway, token OIDC projetado, IAM do provedor, credencial temporária | `identidade` | A cadeia de identidade de workload, do cluster ao provedor |
| `k8s-rbac-e-identidade` | RoleBinding, ClusterRole, get configmaps | `arquivo` | Objetos e recursos da API |
| `k8s-rbac-e-identidade` | Secret Manager | `banco` | Guarda os segredos |
| `k8s-rolling-update` | pods v1 e vaga do surge | `servico` | Pods da aplicação |
| `k8s-terminacao-do-pod` | cliente | `cliente` | Quem chama |
| `k8s-terminacao-do-pod` | kube-proxy | `rede` | O mesmo ícone do walkthrough |
| `k8s-terminacao-do-pod` | API server, kubelet | `plataforma` | Os mesmos de `k8s-control-plane` |
| `k8s-terminacao-do-pod` | pod pix-gateway | `servico` | O pod |

### Animações e fontes

**`k8s-default-deny-e-mtls`** (marco 11). Fontes: as seções "Default-deny primeiro" e "O DNS é a
primeira coisa que quebra" do marco, e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A default-deny isola todos os pods do namespace: nada entra e nada sai | "Sem `ingress:` nem `egress:` declarados, nada entra e nada sai" |
| 2 | Abre-se o necessário: a borda entra no pix-gateway pelo ingress | `descricao`: "Depois abre-se o necessário. O pix-gateway recebe tráfego da borda" |
| 3 | A saída para o DNS também é liberada, ou é a primeira coisa que quebra | "O DNS é a primeira coisa que quebra [...] O egress bloqueado impede o pod de alcançar o CoreDNS" |
| 4 | Egress no gateway e ingress no ledger: o salto vai em mTLS | "conexão precisa de egress na origem **e** ingress no destino" e, na `descricao`, "com o mesh o salto vai em mTLS" |
| 5 | Outro pod do namespace, sem policy que o permita, não alcança o ledger-core | `descricao`: "Um outro pod do namespace, sem policy que o permita, não alcança o ledger-core" |
| 5 (anotação) | sem policy, bloqueado | Idem |

Fonte primária: "Network Policies" da documentação do Kubernetes, nas fontes do marco
(<https://kubernetes.io/docs/concepts/services-networking/network-policies/>).

O diagrama não tem `indicadores` nem `foco`.

### Pedidos ao player

Nenhum.

## Pedidos ao player

Casos em que uma trilha pediu algo que o player não faz. Nada aqui é implementado durante o
congelamento. Para cada caso: o diagrama, o que faltou e o contorno usado.

| Trilha | Diagrama | O que faltou | Contorno |
|---|---|---|---|
| `ledger-e-contabilidade` | `lg-partida` | Ícones de conta contábil e de lançamento | `banco` e `arquivo` |

## Resumo final

A preencher quando as 23 trilhas estiverem na catraca, com três partes:

- os animados antes e depois, por tipo;
- os candidatos a walkthrough, com o motivo de cada um;
- o total de "Pedidos ao player".
