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

**Correção depois do merge (#221).** Com o glifo de natureza e a folga da animação, `pg-med` ficou
com 1205 px de largura natural, acima do teto de 1100 px. O aviso do build passou despercebido no
PR. O diagrama foi rearranjado em 3 colunas, sem encurtar os nomes descritivos que o `PROJETO.md`
registra:

- primeira linha: notificado, bloqueio e rastreio;
- segunda linha: análise, abaixo do rastreio;
- terceira linha: os dois desfechos.

Os estados, as transições e a animação não mudaram.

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

## `credito-e-risco` (onda 1, aguarda revisão do Julio)

### Re-auditoria

A trilha tem 17 arquivos, todos citados por marcos, e nenhum walkthrough.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/12) | 100% (8/8) |
| Natureza (`cmd/cobertura`) | 0% (0/20) | 100% (20/20) |
| Animados (citados por marco) | 0 | 7 |

O total de ícones caiu de 12 para 8 porque `cr-perda-esperada` deixou de ser `topologia` (ver
"Divergência" abaixo).

### Divergência: `cr-perda-esperada` passa a `fluxo`

Os quatro nós do diagrama são grandezas (PD 4%, LGD 45%, EAD R$ 10.000 e perda esperada R$ 180),
não componentes, e nenhum ícone do catálogo descreve uma grandeza.

A própria trilha já desenha grandezas calculadas como `fluxo`: é o caso de `cr-provisao-fechamento`,
com "ECL por cenário" e "Σ provisão". Por isso o tipo foi corrigido para `fluxo`. O desenho é o
mesmo, sem ícones, e o texto não mudou.

Não é contorno da catraca: o tipo anterior é que estava errado. **Ponto de revisão** para o Julio.

### Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `cr-ciclo` | 01 | estados | **animar** | 9 estados: o ciclo de vida, com o retorno da cobrança e três terminais, é a lição |
| `cr-price-sac` | 02 | grafico | fora do escopo | — |
| `cr-razao` | 03 | fluxo | estático | Pipeline linear; a ordem de imputação já está nos rótulos (1º, 2º, 3º) |
| `cr-saga` | 03 | fluxo | **animar** | Ramo de falha e compensação: o desembolso que falha depois da assinatura |
| `cr-cascata` | 04 | fluxo | **animar** | O caminho tomado é a lição: fontes baratas, pré-decisão, bureau só na dúvida, degradação |
| `cr-politica` | 05 | fluxo | **animar** | Camadas sempre na mesma ordem, e a recusa leva o motivo da camada |
| `cr-funcao-pura` | 05 | topologia | estático | Estrutura: entradas, versão, função, log e replay |
| `cr-perda-esperada` | 06 | fluxo | estático | Uma fórmula, que se lê de uma vez |
| `cr-psi` | 06 | grafico | fora do escopo | — |
| `cr-reserva-limite` | 07 | sequencia | **animar** | Corrida entre dois saques: a ordem das respostas é a lição |
| `cr-buckets` | 08 | estados | **animar** | O rolamento faixa a faixa, e as saídas por pagamento ou renegociação |
| `cr-portao-contato` | 08 | fluxo | estático (animar depois) | Dois portões, cada um com uma saída, visíveis de uma vez. Fica atrás de `cr-buckets` no limite de atenção |
| `cr-estagios` | 09 | estados | **animar** | O movimento entre estágios, incluindo a cura com observação, é a lição |
| `cr-provisao-fechamento` | 09 | fluxo | estático | Pipeline linear de fechamento |
| `cr-escada` | 10 | grafico | fora do escopo | — |
| `cr-vintage` | 11 | grafico | fora do escopo | — |
| `cr-degradacao` | 12 | fluxo | estático | Sequência linear de eventos; não há ramo |

Resultado:

- **7 animações novas, cada marco com no máximo 1.** Os marcos 03 e 05 têm um diagrama animado e
  outro estático.
- **Proporção:** os 7 "animar" são 41% dos 17 diagramas, abaixo de 50%.
- **"Animar depois":** `cr-portao-contato`.
- **Candidato a walkthrough:** `cr-ciclo` com `cr-saga`, `cr-buckets` e `cr-estagios`. Juntos,
  contam um contrato da proposta à baixa, atravessando a saga de contratação, o atraso e a
  provisão, com mudança de escala do contrato para a carteira. Fica só registrado.

### Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `cr-funcao-pura` | proposta + instantâneo, versão + data | `arquivo` | As entradas imutáveis da decisão: documentos |
| `cr-funcao-pura` | função de decisão | `servico` | O que computa |
| `cr-funcao-pura` | log de decisão | `banco` | Onde a decisão e os motivos ficam guardados |
| `cr-funcao-pura` | replay | `job` | Reexecução em lote sobre o log |
| `cr-reserva-limite` | saque A, saque B | `cliente` | Quem pede a reserva |
| `cr-reserva-limite` | limites | `banco` | A linha que a escrita condicional atualiza |

### Natureza

**Perspectiva:** a do **contrato**. Terminal bom é `sucesso` (o contrato liquidado) e terminal
ruim é `falha` (negado ou baixado). Os estados intermediários são `neutro`, salvo onde a saída
depende do devedor.

| Diagrama | Estado | Natureza | Raciocínio |
|---|---|---|---|
| `cr-ciclo` | PROPOSTA, EM ANÁLISE, FORMALIZADO, VIGENTE, EM ATRASO | `neutro` | Etapas do processo. EM ANÁLISE espera a decisão da própria política, não um resultado desconhecido |
| `cr-ciclo` | EM COBRANÇA | `externo` | A saída depende do devedor: regulariza, renegocia ou não paga |
| `cr-ciclo` | NEGADO | `falha` | A proposta não vira contrato |
| `cr-ciclo` | LIQUIDADO | `sucesso` | Contrato quitado, ou liquidado por renegociação |
| `cr-ciclo` | BAIXADO | `falha` | Sem recuperação |
| `cr-buckets` | EM DIA, 1–30, 31–60, 61–90, ACIMA DE 90 | `neutro` | Classificação por dias de atraso. A faixa já diz a gravidade, e colorir cada uma pela natureza repetiria a informação |
| `cr-buckets` | BAIXADO | `falha` | Prejuízo |
| `cr-buckets` | RENEGOCIADO | `sucesso` | O contrato termina liquidado por outro, como em `cr-ciclo`, onde a renegociação leva a LIQUIDADO |
| `cr-estagios` | ESTÁGIO 1, 2, 3 | `neutro` | Estágios de provisão, com ida e volta pela cura |
| `cr-estagios` | BAIXADO | `falha` | Baixa |

**Ponto de revisão:** RENEGOCIADO como `sucesso`. Para o contrato original ele é um fim limpo,
mas o histórico de atraso não zera. A alternativa seria `falha`.

### Animações e fontes

Cada legenda sai da `descricao` do diagrama, que resume o marco, e da prosa do marco que cita o
diagrama.

**`cr-ciclo`** (marco 01):

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A proposta nasce e é submetida à análise | "A proposta entra em análise" |
| 2 | Em análise, a política decide: aprovar ou negar | "é negada ou aprovada" |
| 3 | Aprovada e com a CCB assinada, o contrato está formalizado | Idem |
| 4 | O desembolso torna o contrato vigente | Idem |
| 5 | Uma parcela vence sem pagamento: o contrato entra em atraso | "entra em atraso" e o evento "venceu sem pagar" |
| 6 | Em atraso, ele vai para a cobrança | "vai para a cobrança" |
| 7 | O cliente regulariza, e o contrato volta a vigente | "volta a vigente se regulariza" |
| 8 | O cliente quita: liquidado é terminal, e nenhum evento o reabre em silêncio | "nenhum evento os reabre em silêncio" |
| 8 (anotação) | comando repetido não muda o estado duas vezes | "o mesmo comando repetido não muda o estado duas vezes" |
| 9 | Outro desfecho: a análise nega a proposta | "é negada" |
| 10 | Outro desfecho: uma renegociação liquida o contrato e origina outro | "é liquidado por uma renegociação, que origina um contrato novo" |
| 11 | Outro desfecho: sem recuperação na cobrança, o contrato é baixado | "baixado sem recuperação" |

**`cr-saga`** (marco 03):

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | Contratar é uma saga: aprovar, assinar, desembolsar e registrar | "aprovar, assinar, desembolsar e registrar" |
| 2 a 4 | Aprovação, assinatura da CCB, desembolso e registro | Idem |
| 5 | Outro caso: o desembolso falha depois da assinatura | "Se o desembolso falha depois da assinatura" |
| 6 | A saga reverte a formalização: nenhum contrato assinado fica sem dinheiro | "reverte a formalização, em vez de deixar um contrato assinado e sem dinheiro num limbo" |
| 6 (anotação) | cada comando leva chave de idempotência | "Cada comando carrega uma chave de idempotência" |

**`cr-cascata`** (marco 04): as legendas seguem a `descricao` frase a frase:

- fontes baratas primeiro;
- consentimento válido para a finalidade;
- pré-decisão;
- decisão sem consulta paga;
- bureau só na faixa de dúvida, "que custa por consulta e responde em segundos";
- regra de degradação quando o bureau "estoura o orçamento de tempo".

**`cr-politica`** (marco 05): as legendas seguem a `descricao` frase a frase:

- a ordem fixa das camadas;
- regras de corte "sem consulta cara: documento inválido, restrição grave";
- capacidade de pagamento;
- score e cutoffs;
- tabela de estratégia, que devolve "limite, taxa e prazo";
- "qualquer camada pode recusar, e a recusa leva o código de motivo daquela camada".

**`cr-reserva-limite`** (marco 07): R$ 800, "afeta uma linha", R$ 200, "afeta zero linhas", "a
recusa explicada" e "o limite nunca fica negativo, sem nenhum lock explícito". Tudo da
`descricao`, e os números batem com os rótulos das mensagens.

**`cr-buckets`** (marco 08): as legendas seguem a `descricao`:

- a faixa de 1 a 30 dias;
- "a cada 30 dias sem regularizar, ele rola para a faixa seguinte";
- "candidato a baixa para prejuízo";
- "pagando, ele volta a estar em dia";
- a renegociação em 31 a 60, "sem zerar o histórico de atraso".

**`cr-estagios`** (marco 09): as legendas seguem a `descricao`:

- "perda esperada em 12 meses";
- o gatilho "atraso acima de 30 dias" e a "provisão pela vida inteira";
- "ativo problemático";
- "só [...] depois de um período de observação sem o gatilho";
- a baixa a partir do estágio 3.

Nenhum dos diagramas tem `indicadores` ou `foco`.

### Largura

Com o glifo de natureza e a folga da animação, dois diagramas passaram de 1100 px. Os rótulos
foram encurtados, sem subir o teto:

| Diagrama | Largura | Mudança | Resultado |
|---|---|---|---|
| `cr-ciclo` | 1110 px | Aresta "sem recuperação" virou "não recuperou" | Abaixo de 1100 px |
| `cr-cascata` | 1104 px | Aresta "estourou" virou "estoura" | Abaixo de 1100 px |

### Orçamento por rota e tempo de teste

**Rota "marco com gráfico".** Em `route-budget.spec.js`, essa rota media `credito-e-risco`, que
era o curso "só gráfico". Com as animações, o curso passa a carregar o player animado, e a parcela
do player sobe de 11350 B para 19514 B. Os tetos de JS não mudam neste plano, e a medida já não
representa a rota. A rota passou então a `lideranca-tecnica` (marco `planejar-e-prever-com-dados`),
o único curso com gráfico e sem animação.

| | Antes, em `credito-e-risco` | Agora, em `lideranca-tecnica` |
|---|---|---|
| Código (B) | 88462 | 88462 |
| Player (B) | 11350 | 11350 |
| Dados (B) | 80259 | 114926 |

Código e player são os mesmos módulos, e o teto deles não mudou. Só o medido de dados é novo,
porque o curso é outro.

**Aviso para a onda 4:** se `lideranca-tecnica` ganhar animação, a rota "só gráfico" fica sem
curso.

**Tempo de teste.** O teste de desktop de `diagram-real.spec.js` confere os rótulos em cada passo
animado. Com 47 passos na trilha, ele leva 12 s no WebKit local e estourou os 30 s no CI. O
timeout passou a 30 s mais 1 s por passo animado da trilha, sem pular nenhuma verificação.

### Pedidos ao player

Nenhum. O caso de `cr-perda-esperada` foi resolvido no conteúdo, com a correção do tipo.

## `go-fintech` (onda 1, aguarda revisão do Julio)

### Re-auditoria

A trilha tem 4 arquivos, todos citados por marcos, e nenhum walkthrough. Já estava abaixo do
mínimo de diagramas (4 contra 8), mas criar diagramas é autoria e fica fora deste plano.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/18) | 100% (18/18) |
| Natureza | — (nenhum `estados`) | — |
| Animados (citados por marco) | 0 | 2 |

### Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `go-sharding-por-conta` | 06 | topologia | estático | A lição é a forma: uma conta, um worker |
| `go-bff-errgroup` | 08 | sequencia | **animar** | A lição está na ordem: as três chamadas saem em paralelo, o erro do KYC cancela as outras, e o erro volta ao app |
| `go-fail-open-ou-closed` | 10 | fluxo | **animar** | O caminho tomado é a lição: score, timeout, e a escolha entre fail-open e fail-closed |
| `go-observabilidade` | 12 | topologia | estático | Estrutura: o context propagado e os três sinais emitidos |

Resultado: 2 animações novas, uma no marco 08 e outra no marco 10. São 2 de 4 diagramas: 50%, no
limite, sem passar dele. Nenhum candidato a walkthrough.

### Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `go-bff-errgroup` | app | `cliente` | Quem pede a home |
| `go-bff-errgroup` | payments-bff | `gateway` | O BFF é a borda do app |
| `go-bff-errgroup` | payments-api, KYC, cotação | `servico` | Serviços chamados. A cotação é de fora, e quem diz isso é o papel `externo` |
| `go-observabilidade` | payments-bff | `gateway` | Idem |
| `go-observabilidade` | payments-api, fraud-check | `servico` | Serviços |
| `go-observabilidade` | stdout JSON, /metrics, spans | `arquivo` | **Contorno:** os três nós são sinais emitidos, e o catálogo não tem ícone de sinal de telemetria (ver "Pedidos ao player"). `arquivo` lê como "registro emitido", o que serve aos logs e, com folga, aos outros dois |
| `go-sharding-por-conta` | CSV de 100 mil tx | `arquivo` | Arquivo de entrada |
| `go-sharding-por-conta` | fnv32(conta) % 3 | `servico` | O roteador, código no processo |
| `go-sharding-por-conta` | w0, w1, w2 | `job` | Goroutines que consomem a própria fila em lote |
| `go-sharding-por-conta` | saldo + outbox | `banco` | Onde saldo e evento são gravados na mesma transação |
| `go-sharding-por-conta` | débitos = créditos? | `job` | A reconciliação no fim do lote |

**Largura.** Com o ícone, `go-sharding-por-conta` chegaria a 1131 px. "worker 0 · contas A, D"
virou "w0 · contas A, D", e o mesmo nos outros dois workers. O diagrama ficou com 955 px. A prosa
continua dizendo "worker".

### Animações e fontes

**`go-bff-errgroup`** (marco 08). Todas as legendas saem da `descricao`:

- "pede a home ao payments-bff";
- "dispara as três em paralelo com errgroup, todas com o mesmo context";
- a anotação, "que carrega o deadline da requisição";
- "o serviço de KYC falha, o context é cancelado";
- "as chamadas ainda em curso são interrompidas";
- "RFC 7807, um contrato estável e auditável".

**`go-fail-open-ou-closed`** (marco 10). Todas as legendas saem da `descricao`:

- "por gRPC e com o deadline do context";
- "risco baixo aprova, risco alto recusa";
- "não responde dentro do prazo";
- "fail-open [...] aprovada e revisada depois, priorizando disponibilidade";
- "fail-closed [...] recusada, priorizando segurança";
- a anotação, "registrada e auditada".

Nenhum dos dois diagramas tem `indicadores` ou `foco`.

### Pedidos ao player

- **`go-observabilidade`:** falta um ícone de **sinal de telemetria** (log, métrica, trace). O
  contorno foi `arquivo`. O mesmo pedido vai servir a `obs-saltos-de-correlacao`, na onda 3.

## `arquitetura-eventos` (onda 2) — **fora da catraca por decisão do Julio**

### Re-auditoria

A trilha tem 11 arquivos: 10 citados por marcos e `ae-wt-saga`, a camada do walkthrough
`ae-saga-sem-resposta`. O walkthrough não foi tocado: o risco do fin-flow segue aberto (decisão de
01/dez).

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 23% (9/39) | 100% (39/39) |
| Natureza (`cmd/cobertura`) | 0% (0/8) | 87% (7/8) |
| Animados (citados por marco) | 3 | 3 |

### ESCALADA e a catraca

Em `ae-saga-orquestrada`, ESCALADA é o destino de "prazo esgotou". O estado não tem saída e não é
final: é o caso "sem resposta" do fin-flow, que continua aberto.

- **A natureza honesta seria `indeterminado`:** o resultado no PSP é desconhecido.
- **O build recusa isso:** `indeterminado` sem caminho até um estado final quebra a regra.
- **`externo` esconderia o desconhecido:** seria forçar a natureza só para passar.
- **Adicionar uma transição de conciliação** mexeria no risco que ficou aberto.

**Decisão do Julio (05/dez/2026):** ESCALADA fica **sem natureza**, e a trilha **não entra** em
`trilhasComCoberturaCompleta` até o risco do fin-flow ser fechado. Nenhuma regra foi relaxada, e o
diagrama não mudou.

### Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `ae-comando` | 01 | sequencia | estático | 3 mensagens: ilustra o que é um comando |
| `ae-evento` | 01 | sequencia | estático | 3 mensagens: ilustra o que é um evento |
| `ae-context-map` | 02 | topologia | estático | Estrutura: fronteiras e relações |
| `ae-event-storming` | 03 | fluxo | estático | A parede lida de uma vez, sem ramos |
| `ae-read-your-writes` | 04 | sequencia | já animado | Confere nos testes da 1.9 |
| `ae-cqrs` | 06 | topologia | estático | Estrutura: um modelo decide, projeções com lag próprio |
| `ae-event-sourcing` | 07 | fluxo | estático | Comparação entre replay total e snapshot + delta, vista lado a lado |
| `ae-outbox-inbox` | 08 | sequencia | já animado | Confere nos testes da 1.9 |
| `ae-saga-orquestrada` | 09 | estados | já animado | Confere nos testes da 1.9 |
| `ae-arvore-causal` | 11 | topologia | estático | A lição é a árvore inteira: o que causou o quê |
| `ae-wt-saga` | 09 | topologia | já animado (walkthrough) | Camada de `ae-saga-sem-resposta`, que já tinha ícones |

Resultado: nenhuma animação nova. A trilha já tinha 3 animações, nos lugares onde a ordem é a
lição. Nenhum candidato novo a walkthrough.

### Ícones

| Diagrama | Nós | Ícone | Raciocínio |
|---|---|---|---|
| `ae-comando` | app / pix-gateway | `cliente` / `servico` | Quem envia e quem decide. O pix-gateway é `servico`, como em `ae-wt-saga` na mesma trilha |
| `ae-evento` | antifraude / tópico / consumidores | `servico` / `fila` / `servico` | Publicador, tópico e quem ouve |
| `ae-context-map` | PSP | `instituicao` | Parceiro de fora |
| `ae-context-map` | ACL, pix-gateway, fin-flow | `servico` | Serviços |
| `ae-context-map` | payments.authorized | `fila` | Tópico |
| `ae-cqrs` | comando | `arquivo` | **Contorno:** o nó é a mensagem de comando, e o catálogo não tem ícone de mensagem (ver "Pedidos ao player") |
| `ae-cqrs` | modelo de escrita | `servico` | Quem decide |
| `ae-cqrs` | eventos | `fila` | O fluxo de eventos |
| `ae-cqrs` | extrato, posição | `banco` | Projeções guardadas |
| `ae-cqrs` | tela do app | `cliente` | Quem lê |
| `ae-outbox-inbox` | pix-gateway, ledger-core / broker | `servico` / `fila` | Serviços e broker |
| `ae-read-your-writes` | cliente / modelo de escrita / projeção do extrato | `cliente` / `servico` / `banco` | Quem paga, quem decide e a projeção lida |
| `ae-arvore-causal` | os 8 nós | `arquivo` | **Contorno:** os nós são eventos e um comando, não componentes. Ver "Pedidos ao player" |

### Natureza (`ae-saga-orquestrada`)

| Estado | Natureza | Raciocínio |
|---|---|---|
| SALDO_RESERVADO, RISCO_APROVADO, COMPENSANDO | `neutro` | Passos da própria saga |
| AGUARDANDO_PSP | `externo` | Espera o PSP, com prazo e retentativa |
| LIQUIDADA | `sucesso` | O PSP confirmou |
| NOTIFICADA | `sucesso` | Terminal: liquidada e cliente avisado |
| CANCELADA | `falha` | Terminal: compensada, com a reserva liberada |
| ESCALADA | — | Sem natureza, por decisão do Julio (ver acima) |

### Largura

Com ícones e glifos, dois diagramas passaram de 1100 px. Os rótulos foram encurtados, sem subir o
teto:

| Diagrama | Largura | Mudança | Por quê |
|---|---|---|---|
| `ae-cqrs` | 1145 px | Nó "posição consolidada" virou "posição" | A aresta "lag próprio", que é a lição, ficou |
| `ae-saga-orquestrada` | 1127 px | Transição "envia (pivot)" virou "pivot step" | É o termo da legenda do passo 3 |

### Pedidos ao player

- **`ae-arvore-causal` e `ae-cqrs`:** falta um ícone de **evento ou mensagem** (comando, evento de
  domínio). O contorno foi `arquivo`.

## `dados-distribuidos` (onda 2)

### Re-auditoria

A trilha tem 14 arquivos: 13 diagramas citados por marcos e a camada `dd-wt-2pc` do walkthrough
`dd-2pc-em-duvida`.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 27% (10/37) | 100% (37/37) |
| Natureza (`cmd/cobertura`) | — | — |
| Animados (citados por marco) | 4 | 7 |

Divergências do plano com o código:

- **Nenhum diagrama `estados`.** A trilha não tem natureza a preencher; a coluna fica "—".
- **Os ícones que já existiam estavam em `dd-2pc` (4) e na camada `dd-wt-2pc` (6).** Ficavam sem
  ícone 27 nós, em 7 diagramas: `dd-anel-dynamo` (7), `dd-fencing-token` (4),
  `dd-ordem-do-ledger` (3), `dd-replicacao` (4), `dd-serializable` (3), `dd-stampede` (3) e
  `dd-write-skew` (3).
- **Os 5 fluxos (`dd-btree`, `dd-lsm`, `dd-chave-de-shard`, `dd-expand-contract`, `dd-pitr`)
  ficam fora da catraca**, como em toda trilha. Só `dd-expand-contract` já era animado.

### Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `dd-ordem-do-ledger` | 01 | sequencia | estático | Três mensagens; a lição é a comparação das duas ordens, que cabe numa leitura |
| `dd-replicacao` | 02 | topologia | **animar** | O tempo é a lição: confirma antes, WAL depois, e a leitura chega na réplica que ainda não aplicou |
| `dd-chave-de-shard` | 03 | fluxo | estático | Árvore de decisão: estrutura |
| `dd-write-skew` | 04 | sequencia | **animar** | O entrelaçamento das duas sessões é o que esconde a anomalia; passo a passo, as duas leem zero antes de qualquer commit |
| `dd-serializable` | 04 | sequencia | estático | Lê-se contra o `dd-write-skew` animado, no mesmo marco; animar os dois repetiria o mesmo ritmo |
| `dd-btree` | 05 | fluxo | estático | Estrutura de dados |
| `dd-lsm` | 05 | fluxo | estático | Estrutura de dados |
| `dd-2pc` | 08 | sequencia | já animado | Confere |
| `dd-stampede` | 09 | sequencia | já animado | Confere |
| `dd-fencing-token` | 10 | sequencia | já animado | Confere |
| `dd-expand-contract` | 11 | fluxo | já animado | Confere |
| `dd-pitr` | 12 | fluxo | estático | Sequência de restauração descrita no texto; o desenho é o mapa |
| `dd-anel-dynamo` | 18 | topologia | **animar** | O quórum só se vê quando escrita e leitura aparecem em momentos diferentes e se cruzam num nó |
| `dd-wt-2pc` | — | topologia | já animado (walkthrough) | Camada de `dd-2pc-em-duvida` |

Resultado: 3 animações novas, nos marcos 02, 04 e 18, cada marco com 1 animado. São 3 "animar" em
14 arquivos (21%), abaixo do teto de 50%. Nenhum candidato novo a walkthrough: o 2PC já tem o seu.

### Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `dd-anel-dynamo` | nós 1 a 6 | `banco` | Cada nó do anel guarda dados |
| `dd-anel-dynamo` | chave K | `arquivo` | O item replicado: um objeto, não um componente. É o único nó `arquivo` do diagrama, e o papel externo o separa dos nós |
| `dd-fencing-token` | processos A e B | `servico` | Processos da aplicação |
| `dd-fencing-token` | lock (Redis) | `cache` | O lock vive no Redis; o ícone de cache é o do Redis no resto do curso |
| `dd-fencing-token` | storage | `banco` | Onde a escrita acontece e o token é conferido |
| `dd-ordem-do-ledger` | pix-gateway | `servico` | Serviço interno |
| `dd-ordem-do-ledger` | PSP | `instituicao` | Instituição de fora, com o seu próprio relógio |
| `dd-ordem-do-ledger` | fin-store (ledger) | `banco` | Atribui a sequência no commit |
| `dd-replicacao` | cliente | `cliente` | Quem paga e lê o saldo |
| `dd-replicacao` | leader, réplica síncrona, réplica assíncrona | `banco` | Três instâncias do Postgres; o papel e o rótulo as distinguem |
| `dd-serializable`, `dd-write-skew` | sessões A e B | `servico` | Cada sessão é uma requisição da aplicação |
| `dd-serializable`, `dd-write-skew` | Postgres | `banco` | O banco |
| `dd-stampede` | 200 requisições | `cliente` | Quem lê, de fora do cache |
| `dd-stampede` | cache | `cache` | O cache |
| `dd-stampede` | banco | `banco` | O banco |

Larguras depois dos ícones, todas abaixo de 1100 px: nenhum aviso de largura no build.

### Animações e fontes

**`dd-replicacao`** (marco 02). Fontes: as seções de semi-síncrono, lag e read-your-writes do marco,
e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | Um leader, uma réplica síncrona e uma assíncrona servem o saldo | O desenho-base |
| 2 | O cliente paga, e o leader recebe a escrita | `descricao`: "O leader aceita a escrita do pagamento" |
| 3 | O leader só responde commitado depois que a réplica síncrona confirma | "Semi-síncrono [...]: uma réplica confirma (qualquer uma)" e `ANY 1 (...)` |
| 4 | A réplica assíncrona recebe o WAL depois e, sob carga, atrasa segundos | "as demais seguem assíncronas" e "Sob carga de escrita [...] sobe para segundos" |
| 5 | A leitura do saldo cai na assíncrona atrasada e devolve o saldo velho | "O cliente paga, é redirecionado para o extrato, a leitura vai [...]" |
| 5 (anotação) | read-your-writes quebrado | "**Read-your-writes quebrado.**" |

A fonte primária do modo semi-síncrono é a documentação do Postgres para
`synchronous_standby_names`, já nas fontes da trilha:
<https://www.postgresql.org/docs/current/runtime-config-replication.html>.

**`dd-write-skew`** (marco 04). Fontes: o exemplo das duas transferências de R$ 6.000 do marco e a
`descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A sessão A soma o uso do grupo e lê zero | `descricao`: "Cada sessão soma o uso do grupo e lê zero" |
| 2 | A sessão B soma o mesmo grupo e também lê zero | Idem |
| 3 | A insere os 6.000 e faz commit sem erro | "As duas fazem commit sem erro" |
| 4 | B insere outra linha e faz commit: o grupo usou 12.000 num limite de 10.000 | "R$ 12.000 de um limite de R$ 10.000" |

Fonte primária: "Transaction Isolation" da documentação do Postgres, já nas fontes da trilha.

**`dd-anel-dynamo`** (marco 18). Fontes: as seções "Linhagem Dynamo" e "Quórum: `R + W > N`" do
marco.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | Os seis nós formam um anel, cada um dono de uma faixa da chave | "um **anel** de hash consistente [...], cada nó responsável por uma faixa" |
| 2 | A chave K é replicada nos três nós seguintes do anel: N = 3 | `descricao`: "A chave K é replicada nos três nós seguintes do anel, com N igual a 3" |
| 3 | A escrita termina quando W = 2 réplicas confirmam | "uma escrita confirmada por `W` réplicas" |
| 4 | A leitura consulta R = 2 réplicas; R + W > N garante a sobreposição | "uma leitura consultando `R` réplicas garantem sobreposição [...] sempre que `R + W > N`" |
| 4 (anotação) | o nó 3 está nas duas: a leitura vê a escrita | "a leitura vê a escrita mais recente" |

Fonte primária: o paper *Dynamo* (DeCandia et al., SOSP 2007), citado no marco:
<https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf>. As réplicas que a escrita
e a leitura consultam no desenho (nós 2 e 3; nós 3 e 4) são uma escolha ilustrativa, e o texto não
afirma quais réplicas respondem.

Nenhum dos três diagramas tem `indicadores` ou `foco`.

### Pedidos ao player

Nenhum.

## `conectividade-multicloud` (onda 3)

### Re-auditoria

A trilha tem 13 diagramas, todos citados por marcos, e nenhum walkthrough.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/40) | 100% (40/40) |
| Natureza (`cmd/cobertura`) | 0% (0/11) | 100% (11/11) |
| Animados (citados por marco) | 2 | 4 |

Divergências do plano com o código:

- **Nenhum dos dois diagramas `estados` declara `finais`.** `cm-bgp-sessao` é um ciclo: a sessão
  sempre volta a IDLE. `cm-parceiro` termina em DESLIGADO pelo título, mas o arquivo não o declara
  final. Não acrescentei `finais`, que mudaria o conteúdo. Uma consequência: `indeterminado` não
  serve em nenhum dos dois, porque a regra exige caminho até um estado final.
- **Dois diagramas passaram de 1100 px com os ícones.** Nenhum teto subiu; os dois encurtaram
  rótulos:
  - `cm-caminho` (1113 px): "ExpressRoute Gateway" virou "gateway do ER", como o "circuito ER" do
    mesmo diagrama. O nome completo continua nos marcos 04, 06 e 10;
  - `cm-failover` (1173 px): "attachment · SP" e "attachment · metro 2" viraram "VLAN · SP" e
    "VLAN · metro 2", porque o recurso é o VLAN attachment.
- **3 fluxos e 2 gráficos ficam fora da catraca.**

### Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `cm-decisao` | 01 | fluxo | estático | Árvore de decisão |
| `cm-faixas` | 02 | topologia | estático | O NAT e as duas faixas, lidos de uma vez |
| `cm-bgp-sessao` | 03 | estados | **animar** | A ordem do handshake é a lição, e o diagnóstico ("presa em ACTIVE") depende de saber onde a sessão parou |
| `cm-provisionamento` | 04 | sequencia | **animar** | O título já diz: é a ordem que leva do pedido à rota, com duas organizações e duas chaves |
| `cm-caminho` | 05 | topologia | estático | O caminho privado: estrutura |
| `cm-iac` | 06 | fluxo | estático | Pipeline |
| `cm-camadas` | 07 | sequencia | já animado | Confere |
| `cm-zona-parceiros` | 08 | topologia | estático | Os três pontos de filtro, vistos juntos |
| `cm-parceiro` | 09 | estados | estático | Ciclo curto, lido de uma vez; a lição é que ele termina em DESLIGADO provado |
| `cm-failover` | 10 | topologia | já animado | Confere, com os rótulos novos |
| `cm-p99` | 11 | grafico | estático | Curva |
| `cm-custo` | 12 | grafico | estático | Curva |
| `cm-game-day` | 13 | fluxo | estático | Procedimento |

Resultado: 2 animações novas, nos marcos 03 e 04, cada um com 1 animado. São 2 "animar" em 13
arquivos (15%). Nenhum candidato novo a walkthrough.

### Ícones

É uma trilha de rede: roteadores, circuitos, attachments, gateways de VPN e faixas de endereço
usam `rede`.

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| todos | ledger-core | `servico` | O serviço da fin-platform |
| todos | API de score | `servico` | O serviço do fornecedor; o papel externo diz de quem é |
| `cm-camadas` | VPN Gateway (Azure), FCR, HA VPN (Google) | `rede` | Equipamentos de rede |
| `cm-caminho` | gateway do ER, circuito ER, Fabric Cloud Router, VLAN attachment, Cloud Router | `rede` | Idem |
| `cm-caminho` | parceiro 2 | `instituicao` | Outra instituição no mesmo FCR |
| `cm-failover` | ER, FCR e VLAN dos dois metros, VPN pela internet | `rede` | Idem |
| `cm-faixas` | NAT na borda, as duas faixas 100.64 | `rede` | O NAT e as faixas de endereço que cada lado enxerga |
| `cm-provisionamento` | fin-platform | `pessoa` | O time que faz os pedidos nos portais e passa as chaves |
| `cm-provisionamento` | Azure, Google Cloud | `plataforma` | Provedores de nuvem |
| `cm-provisionamento` | Equinix Fabric | `rede` | O fabric de interconexão |
| `cm-provisionamento` | fornecedor | `instituicao` | A outra organização, com a outra chave |
| `cm-zona-parceiros` | firewall: nega tudo | `gateway` | O ponto de controle na borda da zona |
| `cm-zona-parceiros` | borda Azure, FCR, rede corporativa, Cloud Router | `rede` | Pontos de filtro e redes |
| `cm-zona-parceiros` | parceiro B | `instituicao` | Outra instituição |

### Natureza

**Perspectiva adotada:** a da **sessão** em `cm-bgp-sessao` e a do **parceiro** em `cm-parceiro`.

**Ponto de revisão:** DESLIGADO em verde. A lição do marco 09 é que o fim correto do ciclo é o
desligamento provado; a leitura é a mesma de "destruída" em `sa-ciclo-da-chave`.

| Diagrama | Estado | Natureza | Raciocínio |
|---|---|---|---|
| `cm-bgp-sessao` | IDLE | `neutro` | Ponto de partida e de retorno |
| `cm-bgp-sessao` | CONNECT | `externo` | Tenta abrir o TCP: depende do vizinho responder |
| `cm-bgp-sessao` | ACTIVE | `falha` | "a sessão está em `Active` quer dizer que nem o TCP se estabeleceu" (marco 03). Não é final: tenta de novo. `indeterminado` não serve, porque o diagrama não tem final |
| `cm-bgp-sessao` | OPENSENT | `externo` | Mandou o OPEN e espera o vizinho aceitar |
| `cm-bgp-sessao` | OPENCONFIRM | `externo` | Espera o KEEPALIVE do vizinho |
| `cm-bgp-sessao` | ESTABLISHED | `sucesso` | Só ali as rotas são trocadas |
| `cm-parceiro` | PROPOSTO, CONTRATADO | `neutro` | Etapas internas, sem espera por terceiro |
| `cm-parceiro` | CONECTADO | `neutro` | Operação normal, como "ativa" em `sa-ciclo-da-chave` |
| `cm-parceiro` | EM REVISÃO | `neutro` | Decisão interna com data marcada, não resultado desconhecido |
| `cm-parceiro` | DESLIGADO | `sucesso` | O fim provado do ciclo, que o título contrapõe ao "esquecido" |

### Animações e fontes

**`cm-bgp-sessao`** (marco 03). Fontes: o parágrafo da sessão BGP, a seção "`max-prefix`: o
disjuntor" e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A sessão começa em IDLE | `descricao`: "A sessão começa em IDLE" |
| 2 | start: ela tenta abrir o TCP na porta 179 | "abrem uma **sessão** sobre TCP na porta 179" |
| 3 | O TCP falha: espera em ACTIVE e tenta de novo; senha errada costuma prender aqui | `descricao`: "Se o TCP falha, espera em ACTIVE e tenta de novo; uma senha errada costuma deixar a sessão presa aqui" |
| 4 | Com o TCP aberto, os roteadores trocam OPEN, com ASN e parâmetros | `descricao`: "os roteadores trocam a mensagem OPEN, com ASN e parâmetros" |
| 5 | Aceito o OPEN, eles confirmam com um KEEPALIVE | `descricao`: "Aceito o OPEN, confirmam com um KEEPALIVE" |
| 6 | Só em ESTABLISHED as rotas são trocadas | "passam por estados até `Established`: só ali trocam rotas" |
| 7 | Estourar o max-prefix ou o hold timer devolve a IDLE: todas as rotas somem | "se o **hold timer** expira [...] a sessão cai e todas as rotas aprendidas dele somem" e "Passou do limite, a sessão cai" |

Fonte primária: RFC 4271, nas fontes do marco (<https://www.rfc-editor.org/rfc/rfc4271>).

**`cm-provisionamento`** (marco 04). Fontes: as seções de ExpressRoute e Partner Interconnect do
marco e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O fin-platform cria o circuito ExpressRoute e recebe a service key: a cobrança começa | "o Azure devolve a **service key** [...] A cobrança do circuito começa quando a service key é emitida". O marco marca esse ponto como **conferir** os termos vigentes, e a legenda não vai além do que o diagrama já dizia na nota |
| 2 | Do outro lado, o fornecedor cria o VLAN attachment e manda a pairing key | "Ao criar o attachment, o Google devolve uma **pairing key**" |
| 3 | Com a service key, a conexão do Fabric leva o circuito a Provisioned | "`NotProvisioned` → `Provisioning` → `Provisioned`. Só o provedor o muda, quando conclui o lado dele com a service key" |
| 4 | Com a pairing key, a segunda conexão deixa o attachment em PENDING_CUSTOMER | `descricao`: "o attachment vai a PENDING_CUSTOMER" |
| 5 | Só o fornecedor ativa o attachment | `descricao`: "só o fornecedor o ativa" |
| 6 | Por último, o private peering e a ligação do gateway: só então há rota | "Só com o provedor em `Provisioned` dá para configurar o **private peering**" e, na `descricao`, "só então há rota" |

Fonte primária: "ExpressRoute workflows" da documentação do Azure, nas fontes do marco
(<https://learn.microsoft.com/azure/expressroute/expressroute-workflows>).

Nenhum dos dois diagramas tem `indicadores` ou `foco`.

### Pedidos ao player

Nenhum.

## Pedidos ao player

Casos em que uma trilha pediu algo que o player não faz. Nada aqui é implementado durante o
congelamento. Para cada caso: o diagrama, o que faltou e o contorno usado.

| Trilha | Diagrama | O que faltou | Contorno |
|---|---|---|---|
| `ledger-e-contabilidade` | `lg-partida` | Ícones de conta contábil e de lançamento | `banco` e `arquivo` |
| `go-fintech` | `go-observabilidade` | Ícone de sinal de telemetria (log, métrica, trace) | `arquivo` |
| `arquitetura-eventos` | `ae-arvore-causal`, `ae-cqrs` | Ícone de evento ou mensagem | `arquivo` |

## Resumo final

A preencher quando as 23 trilhas estiverem na catraca, com três partes:

- os animados antes e depois, por tipo;
- os candidatos a walkthrough, com o motivo de cada um;
- o total de "Pedidos ao player".
