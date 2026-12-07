# Diagramas — `redis-em-producao`

**Ordem:** 1 de 6.

Parte da [auditoria dos diagramas nas trilhas novas](../AUDITORIA-diagramas-trilhas-novas.md):
a re-auditoria, a triagem, os ícones, as fontes, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tinha 13 marcos com prosa e nenhum diagrama, walkthrough ou gráfico. O `cmd/cobertura`
marcava sinal de gatilho só no marco 09 (9 termos de estado). Os outros sinais vêm da leitura dos
marcos: quase toda lição do bloco B em diante é uma ordem de comandos ou uma janela de perda.

| `cmd/cobertura` | Antes | Depois |
|---|---|---|
| Marcos com diagrama | 0 de 13 | 11 de 13 |
| Diagramas (mínimo 7) | 0 ⚠ | 11 |
| Animados | 0 | 5 (45%) |
| Ícones | — | 100% (40/40) |
| Natureza | — | 100% (3/3) |
| ASCII | 0 | 0 |
| Catraca | não | 🔒 `cobertura_completa: true` |

**Bloco conceitual.** O `course.yaml` divide a trilha em quatro blocos: A, "modelo mental e
estruturas", com os marcos 01 a 03; B, "padrões de estado", de 04 a 08; C, "durabilidade e
escala", de 09 a 11; e D, "operar", com 12 e 13. Considerei bloco conceitual o marco 01 e os
blocos B e C, de 04 a 11, porque é onde a lição é um mecanismo (uma ordem, uma transição, uma
janela). Todos têm diagrama.

Os marcos 02 e 03 ficam sem diagrama: são catálogos de estruturas (strings, hashes, listas,
sets, sorted sets, as probabilísticas, geo), cada uma com operação, custo e limiar, e as
tabelas do próprio marco servem melhor que uma figura. O plano também não propõe diagrama para
eles.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `rd-loop-unico` | 01 | topologia | estático | Uma estrutura: clientes, a fila e a execução serial; a lição é o custo nos rótulos, não uma ordem |
| `rd-watch-multi` | 04 | sequencia | **animar** | "Enfileirar não é executar" e a chave alterada antes do `EXEC`: a ordem é a lição |
| `rd-reserva-idempotencia` | 05 | estados | **animar** | O ciclo da chave e o buraco entre o efeito e a marca são transições |
| `rd-limite-falha` | 06 | fluxo | estático | Uma decisão por tipo de limite, sem tempo |
| `rd-del-sem-dono` | 07 | sequencia | **animar** | O `DEL` só apaga o lease de outro por causa da ordem: pausa, expiração, nova aquisição, `DEL` |
| `rd-streams-grupo` | 08 | topologia | estático | Os papéis do grupo de consumo; o laboratório do marco já narra a ordem |
| `rd-rdb-aof` | 09 | sequencia | estático | Duas falhas (o `kill -9` e a queda do host) lidas lado a lado; passo a passo, a comparação se perde |
| `rd-primario-isolado` | 10 | sequencia | **animar** | A perda só existe na ordem: aceita, promove, cura, descarta |
| `rd-moved-ask` | 11 | sequencia | **animar** | A diferença entre `MOVED` e `ASK` é o que o cliente faz depois, passo a passo |
| `rd-retry-incr` | 12 | sequencia | estático | Uma sequência curta, com a correção no fim; a leitura inteira mostra o erro e o conserto juntos |
| `rd-acl-por-servico` | 13 | topologia | estático | Quem acessa o quê; não há tempo |

Resultado: 5 animados em 11 (45%), no máximo 1 por marco. Fica abaixo do teto de 50%.

## Ícones

| Nó ou participante | Ícone | Raciocínio |
|---|---|---|
| pix-gateway, ledger-core, antifraude, outro serviço, notificadores, leitor do pix-stream, ClusterClient, sentinelas | `servico` | Serviços e processos de aplicação |
| Redis como estado: limite, lease, contador, primário, réplica, nós do cluster, Redis (processo), chaves `pix:*` e `af:*` | `banco` | Regra do plano (§2.1): Redis como estado é `banco`; perder o dado tem efeito |
| stream `ntf:pix`, PEL, `ntf:pix:dlq`, comandos na fila | `fila` | Streams e filas, regra do plano (§2.1) |
| execução serial | `thread` | É a thread que executa os comandos |
| dados em memória, page cache do kernel | `memoria` | Estado em memória de um processo, não um componente de cache |
| dono-1, dono-2, dono-3, filho do fork | `job` | Os donos são instâncias do job de conciliação D+1; o filho do fork é um processo de lote que escreve o snapshot |
| disco | `arquivo` | Os arquivos RDB e AOF |
| usuários de ACL | `identidade` | Regra do plano (§2.1) |
| conexão sem usuário | `cliente` | Um cliente qualquer, sem identidade de serviço |

Nenhum nó usa `cache`: nenhum diagrama desta trilha mostra o Redis como cache.

## Natureza

`rd-reserva-idempotencia`: `ausente` é `neutro`, `EM_PROCESSAMENTO` é `indeterminado` (o efeito
pode ter acontecido ou não; quem chega no meio não sabe) e `CONCLUIDO` é `sucesso`, o único final.

## Animações e fontes

Fontes de produto conferidas nas versões que a trilha cita (Redis 8.10.3, Valkey 9.1.4,
go-redis v9.23.0), nos repositórios públicos:

- `redis.conf` (tag `8.10.3`) e `valkey.conf` (tag `9.1.4`): `save 3600 1 300 100 60 10000`,
  `appendfsync everysec`, `aof-use-rdb-preamble yes`, `io-threads` desligado (comentado), e
  `min-replicas-to-write` 0 com `min-replicas-max-lag` 10 por padrão;
- `src/cluster.c` (tag `8.10.3`): `CLUSTER_REDIR_MOVED` e `CLUSTER_REDIR_ASK`;
- docs do Redis no GitHub (`redis/docs`): transações (o `WATCH` faz o `EXEC` devolver nulo se a
  chave mudou), `SET` (`NX`, `PX`), `XAUTOCLAIM` (incrementa a contagem de entregas), `WAIT`;
- go-redis `v9.23.0`: `error.go` (`shouldRetry` repete o timeout quando `retryTimeout` é
  verdadeiro) e `options.go` (`MaxRetries` 3 e `DialerRetries` 5 por padrão).

`redis.io` e `valkey.io` não responderam desta sessão. Os números de laboratório (224 ms,
10.200 de 10.235, 400 ms) são do próprio marco.

**`rd-watch-multi`** (marco 04, seções "MULTI/EXEC: enfileirar não é executar" e "WATCH:
concorrência otimista").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A vigia a chave do limite e lê o disponível | "O cliente vigia a chave, lê o valor, decide e abre o `MULTI`" |
| 2 | MULTI abre a fila: o débito volta QUEUED e ainda não executou | "Os comandos seguintes são **enfileirados**, e cada um devolve `QUEUED`" |
| 3 | B debita da mesma chave antes do EXEC de A | "Se **qualquer** cliente alterar a chave vigiada entre o `WATCH` e o `EXEC`" |
| 4 | A chave vigiada mudou: o EXEC devolve nulo e nada da fila executa | "o `EXEC` não executa nada e devolve nulo" |
| 5 | A lê de novo e tenta; com uma chave quente, isso vira um laço | "O cliente lê de novo e tenta outra vez" e "ele vira um laço de leituras desperdiçadas" |

A chave `pix:lim:c1` é a do marco 13 (o laboratório da ACL grava `pix:lim:c1`). O `DECRBY` é
ilustrativo: o marco fala em "debitar" sem nomear o comando.

**`rd-reserva-idempotencia`** (marco 05, seções "SET NX como reserva", "Quem chega no meio",
"TTL, janela de repetição e janela regulatória" e "O buraco entre o efeito e a marca").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A chave não existe: a primeira requisição pode reservar | Tabela de estados: "ausente — reserva com `SET NX` e executa" |
| 2 | SET NX grava só se não existe: entre duas simultâneas, exatamente uma reserva | "Entre duas requisições simultâneas com a mesma chave, exatamente uma recebe 'gravei'" |
| 3 | Efeito no banco, depois CONCLUIDO no Redis: o reenvio lê a resposta gravada | Sequência do `fin-kv`, passos 3 e 4; tabela: "recebe a resposta gravada, sem efeito" |
| 4 | Passadas 25 horas, mais que a janela de 24, a chave expira; o banco segue com a operação | "O `fin-kv` usa 25 horas" e "a janela regulatória [...] é do banco" |
| 5 | Nova reserva, e o dono morre entre o efeito e a marca | "o processo pode morrer entre eles" |
| 6 | A reserva curta expira; o reenvio reserva de novo, e o banco barra o segundo efeito | "a reserva fica `EM_PROCESSAMENTO` até expirar" e "Se o `INSERT` falha por unicidade, o efeito já aconteceu" |

A anotação do passo 2, "quem chega no meio espera até 1 s e depois recebe 409", vem de "espera
até 1 s e, depois disso, devolve 409".

**`rd-del-sem-dono`** (marco 07, seções "Todo lock no Redis é um lease" e "Liberar só o que é
seu").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O dono-1 adquire o lease com o seu token | `SET job:lease:conciliacao <token> NX PX 30000` |
| 2 | Ele pausa além do prazo, e o lease expira sem que ele saiba | "o dono vivo que perde o lease sem saber", "pausa de GC, um `docker pause`, uma VM migrando" |
| 3 | O dono-2 adquire o lease e começa a trabalhar | "talvez seja de outro" |
| 4 | O dono-1 volta e libera com DEL, sem conferir o token: apaga o lease do dono-2 | "volta para liberar apaga o lease que **agora é de outro**" |
| 5 | O dono-3 adquire: dois donos ao mesmo tempo. O script que confere o token evita isso | "um terceiro processo pode adquiri-lo enquanto o segundo ainda trabalha" e o script Lua da seção |

**`rd-primario-isolado`** (marco 10, seções "O primário isolado continua aceitando escrita" e
"min-replicas-to-write: o freio").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A partição isola o primário das réplicas e dos sentinelas | "o primário perde o contato com as réplicas e os sentinelas" |
| 2 | O pix-gateway segue escrevendo, e o primário isolado responde OK | "alguns clientes continuam falando com ele"; "Os clientes escreviam chaves de idempotência" |
| 3 | Os sentinelas, do outro lado, promovem a réplica: dois primários | "decidem que ele caiu e promovem uma réplica. Agora há dois primários" |
| 4 | A partição cura: o antigo vira réplica e descarta tudo o que aceitou sozinho | "ele **descarta** tudo o que aceitou sozinho"; tabela: 10.200 de 10.235 no Redis |
| 5 | Com min-replicas-to-write, o isolado recusa depois de max-lag: perde menos, não zero | "A perda caiu à metade, e não a zero"; "em `max-lag` mais cerca de 1 s" |

**`rd-moved-ask`** (marco 11, seções "MOVED, ASK e o cliente que conhece o mapa" e
"Resharding").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O cliente manda ao dono que conhece, mas o slot já é de outro nó: MOVED | "`MOVED <slot> <endereço>`: o *slot* mora em outro nó, de vez" |
| 2 | O cliente atualiza o mapa e repete no dono certo | "O cliente atualiza o mapa e repete lá" |
| 3 | Durante o resharding, a chave já migrou, e a origem responde ASK | "as chaves que já foram respondem `ASK` na origem" |
| 4 | O cliente repete só este comando no destino, com ASKING, sem mexer no mapa | "repete **só este comando** no destino, precedido de `ASKING`, sem atualizar o mapa" |

**Diagramas estáticos.** Os rótulos de `rd-loop-unico` (RTT de cerca de 0,5 ms, KEYS sobre 1 milhão
de chaves, 224 ms na descrição), `rd-limite-falha` (as três políticas, 400 ms e menos de 1 ms),
`rd-streams-grupo` (`XADD`, `XREADGROUP`, PEL, `XACK`, `XAUTOCLAIM` após 30 s, dead-letter com
K = 3), `rd-rdb-aof` (fork, copy-on-write de até 102%, `write()` antes de responder, `fsync`
everysec, até 2 s com o disco lento), `rd-retry-incr` (o retry no timeout, o script com id de
operação) e `rd-acl-por-servico` (os usuários, `NOPERM`, `default off`, mTLS e a regra do CPF) vêm
das seções que cada diagrama acompanha, com os números citados lá.

## Divergências

- **`rd-lease-fencing` virou `rd-del-sem-dono`.** O plano pede para conferir antes o
  `dd-fencing-token` e reusá-lo se a lição for a mesma. A lição do fencing é a mesma: um dono
  pausa, o lease expira, outro escreve, e o recurso recusa o token menor. Como o compilador não
  embute diagrama de outra trilha, o reuso é a referência que já existe na prosa: o marco 07 cita
  `dados-distribuidos/10`, e o `dados-distribuidos/10` cita o `redis-em-producao/07` logo acima do
  `dd-fencing-token`. O marco 07 ficou com o diagrama da lição que só ele tem: o `DEL` sem
  conferir o dono, a armadilha de "Liberar só o que é seu". Continua animado, como o plano
  previa para o caso sem reuso.
- **`rd-limite-falha`.** O plano descreve três saídas: "falhar aberto, fechado ou degradar". O
  marco tem outras três: falha fechada (regulatório), sinal ausente com regra conservadora
  (antifraude) e degradação para limite local (capacidade). Falhar aberto aparece só como a
  armadilha do limite regulatório. O diagrama segue o marco: três saídas e a armadilha como
  aresta de falha.
- **`rd-reserva-idempotencia`.** O plano nomeia os estados "livre, reservado, concluído e
  expirado". O marco os nomeia "ausente, em processamento e concluído" (com os valores
  `EM_PROCESSAMENTO` e `CONCLUIDO:<resposta>`), e "expirado" não é um estado, é a volta para
  ausente. O diagrama usa os nomes do marco.
- **`rd-watch-multi`.** O plano diz `WATCH saldo`. O marco usa o limite e o disponível, e diz
  que saldo contábil nunca é servido do Redis (PROJETO). O diagrama vigia o limite.
- **`rd-loop-unico`.** O laboratório do marco não diz qual serviço mandou o `KEYS`, e o diagrama
  o chama só de "serviço".

## Pedidos ao player

Nenhum. Tudo coube no esquema.
