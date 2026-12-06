# Retrofit de visuais — `concorrencia-e-recursos`

**Onda:** 2.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 10 diagramas, todos citados por marcos, e nenhum walkthrough.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/20) | 100% (20/20) |
| Natureza (`cmd/cobertura`) | — | — |
| Animados (citados por marco) | 2 | 5 |

Divergências do plano com o código:

- **Nenhum diagrama `estados`.** Natureza não se aplica.
- **Os diagramas são de nível de código.** Os 20 nós sem ícone são threads, estruturas em memória
  e contas travadas, não componentes de rede. Ficam fora da catraca 2 gráficos (`cr-amdahl`,
  `cr-little-pool`) e 2 fluxos (`cr-executor`, `cr-debito-ponta-a-ponta`).
- **O prefixo `cr-` também é usado por `credito-e-risco`.** Os ids são por trilha, então não há
  colisão; a auditoria sempre nomeia a trilha.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `cr-amdahl` | 01 | grafico | estático | Curva: a lição é a forma |
| `cr-check-then-act` | 01 | sequencia | **animar** | O intercalamento é a lição: as duas leem 900 antes de qualquer escrita |
| `cr-sem-happens-before` | 02 | sequencia | **animar** | A leitura da flag e a do saldo em momentos separados mostram que ver uma não garante ver a outra |
| `cr-com-volatile` | 02 | sequencia | estático | Lê-se contra o `cr-sem-happens-before` animado; a diferença está na última resposta |
| `cr-cas` | 03 | sequencia | já animado | Confere |
| `cr-deadlock` | 04 | topologia | já animado | Confere |
| `cr-ordem-de-aquisicao` | 04 | topologia | **animar** | Contraponto direto do `cr-deadlock`, no mesmo ritmo: a thread 2 espera antes de segurar qualquer coisa, e o ciclo não fecha |
| `cr-executor` | 05 | fluxo | estático | Estrutura do executor limitado |
| `cr-little-pool` | 07 | grafico | estático | Curva |
| `cr-debito-ponta-a-ponta` | 10 | fluxo | **candidato a walkthrough** | O débito atravessa todas as camadas da trilha, e cada uma cobre uma falha; a lição é o caminho inteiro, com reencontros em `spring-boot` e `go-fintech` |

Resultado: 3 animações novas. O marco 04 fica com 2 animados (`cr-deadlock` e
`cr-ordem-de-aquisicao`), que é o teto; os marcos 01 e 02 ficam com 1. São 3 "animar" em 10
arquivos (30%), abaixo do teto de 50%.

## Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `cr-cas`, `cr-check-then-act`, `cr-com-volatile`, `cr-sem-happens-before`, `cr-deadlock`, `cr-ordem-de-aquisicao` | threads 1 e 2 | `job` | **Pedido ao player.** Não há ícone de thread ou goroutine; `job` é a unidade de trabalho em execução, o mais próximo. `servico` sugeriria um processo de rede |
| `cr-cas` | AtomicLong | `cache` | **Pedido ao player.** Não há ícone de estado em memória; `cache` é o único do catálogo que diz "memória". O papel destaque o separa das threads |
| `cr-check-then-act` | ConcurrentHashMap | `cache` | Idem |
| `cr-com-volatile`, `cr-sem-happens-before` | memória | `cache` | Idem |
| `cr-deadlock`, `cr-ordem-de-aquisicao` | contas A e B | `banco` | O recurso travado é a conta; o marco 04 leva a mesma regra ao `SELECT ... FOR UPDATE` ordenado por chave primária |

Nenhum aviso de largura no build.

## Animações e fontes

**`cr-check-then-act`** (marco 01). Fontes: o parágrafo de race condition do marco e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A thread 1 lê o uso do dia, 900, e conclui que o débito de 100 cabe | `descricao`: "o limite diário da conta é 1.000 e já foram usados 900" |
| 2 | A thread 2 lê o mesmo 900 antes de qualquer escrita e também conclui que cabe | "duas threads podem decidir a partir do mesmo estado obsoleto" |
| 3 | A thread 1 grava 1.000 | `descricao`: "as duas gravam 1.000" |
| 4 | A thread 2 grava 1.000 por cima: um débito de 100 sumiu do limite | `descricao`: "um débito de 100 sumiu do controle de limite" |

Fonte primária: *Java Concurrency in Practice*, nas fontes do marco (<https://jcip.net/>).

**`cr-sem-happens-before`** (marco 02). Fontes: a seção "Happens-before é a única garantia que
importa" e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A thread 1 grava o saldo e depois a flag pronto, um campo comum | `descricao`: "grava o saldo e depois a flag pronto, um campo comum" |
| 2 | A thread 2 lê pronto e vê true | `descricao`: "ela pode ler pronto igual a verdadeiro" |
| 3 | Sem happens-before, ela ainda pode ler o saldo velho: nada garante a ordem | "não existe garantia de que a leitura veja a escrita — nem de que veja qualquer escrita anterior na mesma ordem" |

Fontes primárias: JLS cap. 17 (<https://docs.oracle.com/javase/specs/jls/se21/html/jls-17.html>) e
o modelo de memória de Go (<https://go.dev/ref/mem>), ambos nas fontes do marco.

**`cr-ordem-de-aquisicao`** (marco 04). Fontes: a seção "As quatro condições, e a menor que se
quebra" e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | Toda transferência trava primeiro a conta de menor accountId | "sempre pelo `accountId` menor primeiro" |
| 2 | A thread 1, de A para B, trava A | `descricao`: "A thread 1, de A para B, trava A e depois B" |
| 3 | A thread 2, de B para A, também começa por A e espera sem segurar nada | `descricao`: "também começa por A [...] ela espera antes de segurar qualquer coisa" |
| 4 | A thread 1 trava B em seguida: não existe espera circular | `descricao`: "Não existe espera circular" |
| 4 (anotação) | sem ciclo, sem deadlock | "faz com que nunca exista um ciclo" |

Fonte primária: as condições de Coffman, via *Java Concurrency in Practice*, nas fontes do marco.

Nenhum dos três diagramas tem `indicadores` ou `foco`.

## Pedidos ao player

| Diagrama | O que faltou | Contorno | Situação |
|---|---|---|---|
| `cr-cas`, `cr-check-then-act`, `cr-com-volatile`, `cr-sem-happens-before`, `cr-deadlock`, `cr-ordem-de-aquisicao` | Ícone de thread ou goroutine | `job` | Atendido em #248 (`thread`) |
| `cr-cas`, `cr-check-then-act`, `cr-com-volatile`, `cr-sem-happens-before` | Ícone de estado em memória (variável, estrutura compartilhada) | `cache` | Atendido em #248 (`memoria`) |

## Pós-retrofit: ícones novos (#248)

O primeiro descongelamento (Julio, 06/dez/2026) ampliou o catálogo com `thread`, `memoria`,
`telemetria`, `mensagem`, `conta` e `lancamento`. Nesta trilha, os contornos trocados foram:

| Diagrama | Nó | Antes | Depois | Motivo |
|---|---|---|---|---|
| `cr-cas` | `t1` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `cr-cas` | `atom` | `cache` | `memoria` | É estado dentro do processo; `cache` sugere um componente de cache, como o Redis |
| `cr-cas` | `t2` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `cr-check-then-act` | `t1` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `cr-check-then-act` | `mapa` | `cache` | `memoria` | É estado dentro do processo; `cache` sugere um componente de cache, como o Redis |
| `cr-check-then-act` | `t2` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `cr-com-volatile` | `t1` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `cr-com-volatile` | `mem` | `cache` | `memoria` | É estado dentro do processo; `cache` sugere um componente de cache, como o Redis |
| `cr-com-volatile` | `t2` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `cr-sem-happens-before` | `t1` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `cr-sem-happens-before` | `mem` | `cache` | `memoria` | É estado dentro do processo; `cache` sugere um componente de cache, como o Redis |
| `cr-sem-happens-before` | `t2` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `cr-deadlock` | `t1` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `cr-deadlock` | `t2` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `cr-ordem-de-aquisicao` | `t1` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `cr-ordem-de-aquisicao` | `t2` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |

O ícone novo tem o tamanho do antigo, e a forma é desenhada no mesmo retângulo: o JSON compilado
muda só em `icone` e `forma`, e nenhum layout mudou.
