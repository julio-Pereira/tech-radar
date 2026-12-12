# Retrofit de visuais — `go-fintech`

**Onda:** 1, aguarda revisão do Julio.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 4 arquivos, todos citados por marcos, e nenhum walkthrough. Já estava abaixo do
mínimo de diagramas (4 contra 8), mas criar diagramas é autoria e fica fora deste plano.
**Atualização (12/dez/2026):** a trilha ganhou 5 diagramas, e chegou a 9
([`auditoria-diagramas-trilhas-novas/go-fintech.md`](../auditoria-diagramas-trilhas-novas/go-fintech.md)).

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/18) | 100% (18/18) |
| Natureza | — (nenhum `estados`) | — |
| Animados (citados por marco) | 0 | 2 |

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `go-sharding-por-conta` | 06 | topologia | estático | A lição é a forma: uma conta, um worker |
| `go-bff-errgroup` | 08 | sequencia | **animar** | A lição está na ordem: as três chamadas saem em paralelo, o erro do KYC cancela as outras, e o erro volta ao app |
| `go-fail-open-ou-closed` | 10 | fluxo | **animar** | O caminho tomado é a lição: score, timeout, e a escolha entre fail-open e fail-closed |
| `go-observabilidade` | 12 | topologia | estático | Estrutura: o context propagado e os três sinais emitidos |

Resultado: 2 animações novas, uma no marco 08 e outra no marco 10. São 2 de 4 diagramas: 50%, no
limite, sem passar dele. Nenhum candidato a walkthrough.

## Ícones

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

## Animações e fontes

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

## Pedidos ao player

- **`go-observabilidade`:** falta um ícone de **sinal de telemetria** (log, métrica, trace). O
  contorno foi `arquivo`. O mesmo pedido vai servir a `obs-saltos-de-correlacao`, na onda 3.
  **Atendido em #248** (`telemetria`).

## Pós-retrofit: ícones novos (#248)

O primeiro descongelamento (Julio, 06/dez/2026) ampliou o catálogo com `thread`, `memoria`,
`telemetria`, `mensagem`, `conta` e `lancamento`. Nesta trilha, os contornos trocados foram:

| Diagrama | Nó | Antes | Depois | Motivo |
|---|---|---|---|---|
| `go-sharding-por-conta` | `w0` | `job` | `thread` | Cada worker é uma goroutine (descrição do diagrama) |
| `go-sharding-por-conta` | `w1` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `go-sharding-por-conta` | `w2` | `job` | `thread` | É uma thread, goroutine ou frame; `job` sugere temporizador ou batch |
| `go-observabilidade` | `logs` | `arquivo` | `telemetria` | É um sinal de telemetria; `arquivo` sugere arquivo em storage |
| `go-observabilidade` | `metricas` | `arquivo` | `telemetria` | É um sinal de telemetria; `arquivo` sugere arquivo em storage |
| `go-observabilidade` | `spans` | `arquivo` | `telemetria` | É um sinal de telemetria; `arquivo` sugere arquivo em storage |

O ícone novo tem o tamanho do antigo, e a forma é desenhada no mesmo retângulo: o JSON compilado
muda só em `icone` e `forma`, e nenhum layout mudou.
