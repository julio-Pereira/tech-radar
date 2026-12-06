# Retrofit de visuais — `kafka`

**Onda:** 3.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 13 diagramas, todos citados por marcos, e nenhum walkthrough.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 100% (44/44) | 100% (44/44) |
| Natureza (`cmd/cobertura`) | 0% (0/5) | 100% (5/5) |
| Animados (citados por marco) | 2 | 5 |

Divergências do plano com o código:

- **Os ícones já estavam completos** desde o retrofit do núcleo fintech; faltava só a natureza de
  `kafka-membro-no-rebalance`, como a Onda 0 tinha registrado.
- **`kafka-membro-no-rebalance` não tem `finais`.** O consumidor sai e volta ao grupo, e nenhum
  estado é terminal. As regras de natureza que valem para finais não se aplicam, e nenhuma foi
  afrouxada.
- **`kafka-dr-mirrormaker` passou para 1124 px com a animação**, por causa dos 2 caracteres que a
  animação reserva por rótulo. A aresta `checkpoints → ledger-projector` trocou o rótulo
  "retomar" por "lê", o mesmo verbo da aresta `payments.authorized → MirrorMaker 2`. O "retoma
  pelo offset traduzido" está na legenda do passo 4. O diagrama ficou com cerca de 1083 px.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `kafka-kraft-e-pix-stream` | 01 | topologia | estático | O mapa do cluster: estrutura |
| `kafka-particoes-e-isr` | 02 | topologia | estático | Partições, líderes e réplicas: estrutura |
| `kafka-producer-por-dentro` | 03 | sequencia | **animar** | A lição é o tempo: `send()` retorna antes de qualquer coisa acontecer, e o resultado só chega no callback |
| `kafka-membro-no-rebalance` | 04 | estados | **animar** | Dois caminhos a partir de "consumindo": o rebalance cooperativo, que volta, e o `max.poll` estourado, que derruba |
| `kafka-transacao-e-psp` | 05 | sequencia | já animado | Confere |
| `kafka-chave-e-ordem` | 06 | fluxo | estático | Decisão de chave: estrutura |
| `kafka-reprocessar-com-sombra` | 06 | fluxo | estático | Procedimento descrito no texto |
| `kafka-saga-pagamento` | 08 | fluxo | já animado | Confere |
| `kafka-outbox-com-cdc` | 08 | topologia | estático | O marco 08 já tem 1 animado; o contrato do outbox se lê de uma vez |
| `kafka-retry-e-dlq` | 08 | fluxo | estático | Topologia de tópicos de retry |
| `kafka-streams-saldo` | 09 | topologia | estático | O custo do restore está no texto, não no desenho; animar o fluxo de dados repetiria as arestas |
| `kafka-connect-pipeline` | 11 | fluxo | estático | Pipeline: estrutura |
| `kafka-dr-mirrormaker` | 12 | topologia | **animar** | Replicação, tradução e failover são três momentos, e o terceiro depende dos dois primeiros |

Resultado: 3 animações novas, nos marcos 03, 04 e 12, cada marco com 1 animado. São 3 "animar" em
13 arquivos (23%). Nenhum candidato novo a walkthrough.

## Ícones

Sem mudança: a cobertura era total.

## Natureza

**Perspectiva adotada:** a do **consumidor** no grupo.

| Diagrama | Estado | Natureza | Raciocínio |
|---|---|---|---|
| `kafka-membro-no-rebalance` | fora do grupo | `neutro` | Ponto de partida |
| `kafka-membro-no-rebalance` | entrando no grupo | `externo` | Pediu para entrar e espera o grupo lhe atribuir partições: a saída depende de outro participante |
| `kafka-membro-no-rebalance` | consumindo | `neutro` | Operação normal |
| `kafka-membro-no-rebalance` | devolvendo algumas | `neutro` | No modo cooperativo o consumidor segue processando as outras; não é falha nem espera por terceiro |
| `kafka-membro-no-rebalance` | considerado morto | `falha` | O grupo redistribui as partições dele, e o lote em curso vira trabalho duplicado. Não é final: o `rejoin` o traz de volta |

## Animações e fontes

**`kafka-producer-por-dentro`** (marco 03). Fontes: as etapas numeradas do marco e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | send() só coloca a mensagem no acumulador e retorna na hora | "**Acumulador** — a mensagem entra num buffer por partição" e, na `descricao`, "retornando na hora" |
| 2 | O lote fecha por batch.size ou por linger.ms e segue para o sender | "um lote fecha quando atinge `batch.size` **ou** quando `linger.ms`" |
| 3 | O sender envia ao líder com acks=all, e o líder espera o ISR copiar | `descricao`: "a thread sender o envia ao líder da partição com acks=all. O líder espera o ISR copiar antes de confirmar" |
| 4 | Sem confirmação, o sender reenvia o mesmo lote; o broker descarta a repetição | `descricao`: "o sender reenvia o mesmo lote, com a mesma numeração, e o broker descarta a repetição"; no marco, `enable.idempotence=true` |
| 5 | Só então vem o ack, e o callback informa sucesso ou erro à aplicação | `descricao`: "Só então o callback informa sucesso ou erro à aplicação" |

Fonte primária: "Producer Configs" da documentação do Kafka, nas fontes do marco
(<https://kafka.apache.org/documentation/#producerconfigs>).

**`kafka-membro-no-rebalance`** (marco 04). Fontes: a seção "Rebalance: eager, cooperative e o
protocolo novo", o parágrafo de `max.poll.interval.ms` e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O consumidor está fora do grupo | Estado inicial |
| 2 | Ele entra no grupo e espera receber partições | `descricao`: "Um consumidor entra no grupo, recebe partições" |
| 3 | Recebe as partições e passa a consumir | Idem |
| 4 | Rebalance cooperativo: devolve só as partições que mudam de dono | "**Cooperative sticky**: só as partições que precisam mudar de dono são revogadas" |
| 5 | Segue com as demais, sem a pausa geral do protocolo eager | "o resto continua processando" e "**Eager** [...] todo mundo **para**" |
| 6 | O processamento passa de max.poll.interval.ms, e o grupo o considera morto | "se o seu processamento entre dois polls passar disso, o broker considera o consumidor morto" |
| 7 | As partições dele vão para outro membro: o lote em curso vira trabalho duplicado | "**rebalanceia** — e o consumidor "sumido" pode ainda estar processando o lote, o que gera trabalho duplicado" |
| 8 | Para voltar, ele entra no grupo de novo | `descricao`: "Para voltar, ele entra no grupo de novo" |

Fonte primária: "Consumer Configs" da documentação do Kafka e o KIP-848, nas fontes do marco
(<https://kafka.apache.org/documentation/#consumerconfigs>).

**`kafka-dr-mirrormaker`** (marco 12). Fontes: a seção "DR: o failover que quase ninguém testa" e
a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O MirrorMaker 2 fica entre o cluster primário e o de DR | O desenho-base |
| 2 | Ele copia payments.authorized para o DR, de forma assíncrona | `descricao`: "replica o tópico payments.authorized [...] de forma assíncrona" |
| 3 | Lê os offsets do grupo e grava checkpoints que traduzem um no outro | "O MirrorMaker 2 mantém um mapeamento (`RemoteClusterUtils` / checkpoints de offset) que traduz de um para o outro" |
| 3 (anotação) | 1000 na origem é 987 no DR | "a mesma mensagem pode estar no offset 1.000 na origem e 987 no destino" |
| 4 | No failover, o ledger-projector retoma no DR pelo offset traduzido | `descricao`: "No failover, o ledger-projector retoma no DR pelo offset traduzido" |
| 4 (anotação) | sem a tradução, reprocessa ou pula horas | "o resultado é reprocessar horas de eventos ou pular horas" |

Fonte primária: "Geo-Replication" da documentação do Kafka, nas fontes do marco
(<https://kafka.apache.org/documentation/#georeplication>).

Nenhum dos três diagramas tem `indicadores` ou `foco`.

## Pedidos ao player

Nenhum.
