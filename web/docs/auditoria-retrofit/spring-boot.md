# Retrofit de visuais — `spring-boot`

**Onda:** 3.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 16 diagramas, todos citados por marcos, e nenhum walkthrough.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 44% (17/38) | 100% (38/38) |
| Natureza (`cmd/cobertura`) | 100% (3/3) | 100% (3/3) |
| Animados (citados por marco) | 3 | 5 |

Divergências do plano com o código:

- **Os 21 nós sem ícone são os de nível de código que a Onda 0 apontou**, em 6 diagramas:
  `sb-lost-update`, `sb-version-otimista`, os dois de proxy e os dois de threads. A natureza de
  `sb-circuit-breaker` já estava completa.
- **5 fluxos ficam fora da catraca:** `sb-auto-config-condicoes`, `sb-ciclo-de-vida-do-bean`,
  `sb-precedencia-de-fontes`, `sb-retry-e-fallback` e `sb-security-filter-chain`.
- **Nenhum aviso de largura** depois dos ícones e das animações.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `sb-auto-config-condicoes` | 02 | fluxo | estático | Árvore de condições |
| `sb-precedencia-de-fontes` | 03 | fluxo | estático | Ordem de precedência, lida de uma vez |
| `sb-ciclo-de-vida-do-bean` | 04 | fluxo | estático | Etapas do ciclo: estrutura |
| `sb-proxy-chamada-externa` | 04 | sequencia | estático | O par com `sb-proxy-self-invocation` se lê lado a lado, de uma vez |
| `sb-proxy-self-invocation` | 04 | sequencia | estático (era **animar**) | O bug está no caminho da chamada, e a triagem pedia animação. Mas o diagrama fica num par lado a lado com `sb-proxy-chamada-externa`, e animado ele aciona a câmera em 1280 px: os rótulos dos passos seguintes saem do viewBox (`diagram-real.spec.js`). Fica estático, e o caso vai para Pedidos ao player |
| `sb-lost-update` | 05 | sequencia | **animar** | O intercalamento das duas leituras antes de qualquer escrita é a lição |
| `sb-version-otimista` | 05 | sequencia | estático | A correção, lida contra o `sb-lost-update` animado |
| `sb-idempotency-key` | 06 | sequencia | já animado | Confere |
| `sb-outbox-e-relay` | 06 | topologia | estático | O marco 06 já tem 1 animado; o contrato do outbox é estrutura |
| `sb-thread-de-plataforma` | 07 | topologia | estático | O estado de saturação, mostrado de uma vez: as 200 presas e a 201 na fila |
| `sb-virtual-threads` | 07 | topologia | **animar** | Desmontar, liberar e montar de novo é um ciclo no tempo; parado, o desenho não diz quem roda quando |
| `sb-circuit-breaker` | 08 | estados | já animado | Confere |
| `sb-retry-e-fallback` | 08 | fluxo | estático | Decisão |
| `sb-security-filter-chain` | 09 | fluxo | estático | A cadeia de filtros: estrutura |
| `sb-graceful-shutdown` | 12 | sequencia | já animado | Confere |
| `sb-modulith` | 15 | topologia | estático | Fronteiras de módulo: estrutura |

Resultado: 2 animações novas, nos marcos 05 e 07, cada um com 1 animado; o marco 04 fica sem
animado. São 2 "animar" em 16 arquivos (13%). Nenhum candidato novo a walkthrough.

## Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `sb-lost-update`, `sb-version-otimista` | tx A, tx B | `servico` | Cada transação é uma requisição da aplicação; a mesma escolha de `dd-write-skew` |
| `sb-lost-update`, `sb-version-otimista` | Postgres | `banco` | O banco |
| `sb-proxy-chamada-externa`, `sb-proxy-self-invocation` | controller, RefundService real | `servico` | Beans da aplicação |
| `sb-proxy-chamada-externa`, `sb-proxy-self-invocation` | proxy (CGLIB) | `gateway` | A fachada que intercepta a chamada antes do alvo e aplica o advice, como um gateway faz na borda. O papel e o rótulo dizem que é um objeto em processo |
| `sb-thread-de-plataforma` | T1, T2, T200 | `job` | **Pedido ao player** (thread), o mesmo contorno de `concorrencia-e-recursos` |
| `sb-thread-de-plataforma` | PSP | `instituicao` | Instituição de fora |
| `sb-thread-de-plataforma` | requisição 201 | `cliente` | Quem chega e espera |
| `sb-virtual-threads` | carriers 1 e 2, VT1, VTs prontas | `job` | **Pedido ao player** (thread). As carriers e as virtual threads se distinguem pelo grupo e pelo rótulo |

## Animações e fontes

**`sb-lost-update`** (marco 05). Fonte: a seção "A decisão do ledger: locking otimista vs
pessimista".

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A transação A lê o saldo: 100 | "ler as duas o saldo 100" |
| 2 | A transação B lê o mesmo saldo, antes de A gravar | Idem |
| 3 | A calcula 20 e grava | "debitar as duas 80 e gravar as duas 20" |
| 4 | B grava 20 por cima: saíram 160 de uma conta que tinha 100 | "Saíram 160 de uma conta que tinha 100, e o segundo débito [...] apagou o primeiro" |

**`sb-virtual-threads`** (marco 07). Fontes: o parágrafo de virtual threads do marco e a
`descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | Poucas carriers, threads de plataforma, rodam milhares de virtual threads | `descricao`: "milhares de threads leves rodam sobre poucas threads de plataforma, as carriers" |
| 2 | A carrier 1 roda a VT1, que chama o PSP | `descricao`: "Quando a VT1 bloqueia esperando o PSP" |
| 3 | A VT1 bloqueia no I/O, e a JVM a desmonta da carrier 1 | "Quando uma virtual thread bloqueia em I/O, a JVM a **desmonta** da thread de plataforma" |
| 4 | A carrier livre monta outra virtual thread pronta | "que fica livre para outra virtual thread" |
| 5 | O I/O da VT1 volta: ela fica pronta e será montada em qualquer carrier livre | `descricao`: "Quando o I/O da VT1 volta, ela fica pronta de novo e é montada em qualquer carrier livre" |
| 5 (anotação) | código bloqueante, escala como assíncrono | "Você escreve código bloqueante, linear [...] e ele escala como reativo" e "a escalabilidade do assíncrono" |

Fonte primária: JEP 444, nas fontes do marco (<https://openjdk.org/jeps/444>).

Nenhum dos dois diagramas tem `indicadores` ou `foco`.

## Pedidos ao player

| Diagrama | O que faltou | Contorno | Situação |
|---|---|---|---|
| `sb-thread-de-plataforma`, `sb-virtual-threads` | Ícone de thread (o mesmo pedido de `concorrencia-e-recursos`) | `job` | Atendido em #248 (`thread`) |
| `sb-proxy-self-invocation` | Animar um diagrama de um par lado a lado sem acionar a câmera em 1280 px: a coluna estreita põe o menor rótulo abaixo de 10 px, a câmera recorta o passo, e os rótulos dos passos seguintes saem do viewBox | Fica estático. `sb-lost-update` e `sb-virtual-threads`, também em pares, passaram porque os rótulos cabem na coluna | Em aberto: comportamento de player, segue congelado |

## Pós-retrofit: ícones novos (#248)

O primeiro descongelamento (Julio, 06/dez/2026) ampliou o catálogo com `thread`, `memoria`,
`telemetria`, `mensagem`, `conta` e `lancamento`. Nesta trilha, os contornos trocados foram:

| Diagrama | Nó | Antes | Depois | Motivo |
|---|---|---|---|---|
| `sb-thread-de-plataforma` | `t1` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `sb-thread-de-plataforma` | `t2` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `sb-thread-de-plataforma` | `t200` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `sb-virtual-threads` | `c1` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `sb-virtual-threads` | `c2` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `sb-virtual-threads` | `vt1` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `sb-virtual-threads` | `prontas` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |

O ícone novo tem o tamanho do antigo, e a forma é desenhada no mesmo retângulo: o JSON compilado
muda só em `icone` e `forma`, e nenhum layout mudou.
