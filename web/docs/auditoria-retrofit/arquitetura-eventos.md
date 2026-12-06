# Retrofit de visuais — `arquitetura-eventos`

**Onda:** 2 — fora da catraca por decisão do Julio.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 11 arquivos: 10 citados por marcos e `ae-wt-saga`, a camada do walkthrough
`ae-saga-sem-resposta`. O walkthrough não foi tocado: o risco do fin-flow segue aberto (decisão de
01/dez).

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 23% (9/39) | 100% (39/39) |
| Natureza (`cmd/cobertura`) | 0% (0/8) | 87% (7/8) |
| Animados (citados por marco) | 3 | 3 |

## ESCALADA e a catraca

Em `ae-saga-orquestrada`, ESCALADA é o destino de "prazo esgotou". O estado não tem saída e não é
final: é o caso "sem resposta" do fin-flow, que continua aberto.

- **A natureza honesta seria `indeterminado`:** o resultado no PSP é desconhecido.
- **O build recusa isso:** `indeterminado` sem caminho até um estado final quebra a regra.
- **`externo` esconderia o desconhecido:** seria forçar a natureza só para passar.
- **Adicionar uma transição de conciliação** mexeria no risco que ficou aberto.

**Decisão do Julio (05/dez/2026):** ESCALADA fica **sem natureza**, e a trilha **não entra** em
`trilhasComCoberturaCompleta` até o risco do fin-flow ser fechado. Nenhuma regra foi relaxada, e o
diagrama não mudou.

## Triagem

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

## Ícones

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

## Natureza (`ae-saga-orquestrada`)

| Estado | Natureza | Raciocínio |
|---|---|---|
| SALDO_RESERVADO, RISCO_APROVADO, COMPENSANDO | `neutro` | Passos da própria saga |
| AGUARDANDO_PSP | `externo` | Espera o PSP, com prazo e retentativa |
| LIQUIDADA | `sucesso` | O PSP confirmou |
| NOTIFICADA | `sucesso` | Terminal: liquidada e cliente avisado |
| CANCELADA | `falha` | Terminal: compensada, com a reserva liberada |
| ESCALADA | — | Sem natureza, por decisão do Julio (ver acima) |

## Largura

Com ícones e glifos, dois diagramas passaram de 1100 px. Os rótulos foram encurtados, sem subir o
teto:

| Diagrama | Largura | Mudança | Por quê |
|---|---|---|---|
| `ae-cqrs` | 1145 px | Nó "posição consolidada" virou "posição" | A aresta "lag próprio", que é a lição, ficou |
| `ae-saga-orquestrada` | 1127 px | Transição "envia (pivot)" virou "pivot step" | É o termo da legenda do passo 3 |

## Pedidos ao player

- **`ae-arvore-causal` e `ae-cqrs`:** falta um ícone de **evento ou mensagem** (comando, evento de
  domínio). O contorno foi `arquivo`. **Atendido em #248** (`mensagem`).

## Pós-retrofit: ícones novos (#248)

O primeiro descongelamento (Julio, 06/dez/2026) ampliou o catálogo com `thread`, `memoria`,
`telemetria`, `mensagem`, `conta` e `lancamento`. Nesta trilha, os contornos trocados foram:

| Diagrama | Nó | Antes | Depois | Motivo |
|---|---|---|---|---|
| `ae-arvore-causal` | `cmd` | `arquivo` | `mensagem` | É um evento ou comando como dado; `arquivo` sugere arquivo em storage |
| `ae-arvore-causal` | `iniciado` | `arquivo` | `mensagem` | É um evento ou comando como dado; `arquivo` sugere arquivo em storage |
| `ae-arvore-causal` | `risco` | `arquivo` | `mensagem` | É um evento ou comando como dado; `arquivo` sugere arquivo em storage |
| `ae-arvore-causal` | `solicitada` | `arquivo` | `mensagem` | É um evento ou comando como dado; `arquivo` sugere arquivo em storage |
| `ae-arvore-causal` | `envio1` | `arquivo` | `mensagem` | É um evento ou comando como dado; `arquivo` sugere arquivo em storage |
| `ae-arvore-causal` | `envio2` | `arquivo` | `mensagem` | É um evento ou comando como dado; `arquivo` sugere arquivo em storage |
| `ae-arvore-causal` | `confirmada` | `arquivo` | `mensagem` | É um evento ou comando como dado; `arquivo` sugere arquivo em storage |
| `ae-arvore-causal` | `notificado` | `arquivo` | `mensagem` | É um evento ou comando como dado; `arquivo` sugere arquivo em storage |
| `ae-cqrs` | `comando` | `arquivo` | `mensagem` | É um evento ou comando como dado; `arquivo` sugere arquivo em storage |

O ícone novo tem o tamanho do antigo, e a forma é desenhada no mesmo retângulo: o JSON compilado
muda só em `icone` e `forma`, e nenhum layout mudou.
