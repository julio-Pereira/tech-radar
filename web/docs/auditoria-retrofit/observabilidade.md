# Retrofit de visuais — `observabilidade`

**Onda:** 3.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 13 diagramas, todos citados por marcos, e nenhum walkthrough.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 80% (24/30) | 100% (30/30) |
| Natureza (`cmd/cobertura`) | 100% (4/4) | 100% (4/4) |
| Animados (citados por marco) | 2 | 3 |

Divergências do plano com o código:

- **Os 6 nós sem ícone são todos de `obs-saltos-de-correlacao`**, cujos nós são sinais e
  artefatos de investigação, como a Onda 0 apontou. A natureza de `obs-ciclo-do-alerta` já
  estava completa.
- **6 fluxos e 1 gráfico ficam fora da catraca.**

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `obs-monitorar-e-observar` | 01 | fluxo | estático | Comparação conceitual |
| `obs-sli-slo-sla` | 02 | fluxo | estático | Hierarquia de conceitos |
| `obs-red-e-use` | 03 | topologia | estático | As duas camadas lado a lado são a lição; a investigação que desce de RED para USE é a mesma ideia que `obs-saltos-de-correlacao` anima |
| `obs-media-e-cauda` | 04 | grafico | estático | Curva |
| `obs-otel-ponta-a-ponta` | 05 | topologia | estático | A arquitetura de exportação: estrutura |
| `obs-agent-e-gateway` | 06 | topologia | estático | Estrutura de implantação |
| `obs-pipeline-do-collector` | 06 | fluxo | estático | Pipeline: estrutura |
| `obs-trace-de-um-pagamento` | 10 | sequencia | já animado | Confere |
| `obs-slo-e-burn-rate` | 12 | fluxo | estático | A conta do burn rate, lida de uma vez |
| `obs-ciclo-do-alerta` | 13 | estados | já animado | Confere |
| `obs-saltos-de-correlacao` | 14 | topologia | **animar** | A lição é o caminho de uma investigação às 3h, salto a salto, com o identificador que cada um leva |
| `obs-do-alerta-ao-rca` | 15 | fluxo | estático | Procedimento descrito no texto |
| `obs-pii-no-caminho` | 17 | fluxo | estático | Pontos de redação no pipeline: estrutura |

Resultado: 1 animação nova, no marco 14. É 1 "animar" em 13 arquivos. Nenhum candidato novo a
walkthrough.

## Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `obs-saltos-de-correlacao` | alerta, trace, logs, profile | `arquivo` | **Pedido ao player** (sinal de telemetria), o mesmo de `go-observabilidade` em `go-fintech`. São registros, e `arquivo` é o ícone de "arquivos e objetos" |
| `obs-saltos-de-correlacao` | runbook | `arquivo` | Um documento: o ícone serve sem contorno |
| `obs-saltos-de-correlacao` | painel (métrica) | `cliente` | Uma tela; o ícone de `cliente` é um monitor |

## Animações e fontes

**`obs-saltos-de-correlacao`** (marco 14). Fonte: a lista "Os saltos que importam" do marco.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | Cada sinal guarda o identificador que leva ao próximo | "saltar entre eles sem copiar e colar identificador" |
| 2 | O incidente começa no alerta, que leva ao runbook e ao painel | "**Alerta → runbook → painel** (marco 13), que é o começo de tudo às 3h" |
| 3 | No painel, o pico do p99 tem um exemplar que abre o trace da requisição | "Você vê o pico no p99, clica no ponto, e abre o trace daquela requisição específica" |
| 4 | Do span com erro, o trace_id leva às linhas de log de todos os serviços | "Do span com erro para as linhas de log daquela requisição, em todos os serviços" |
| 5 | O caminho inverso também existe: da linha de log colada no chat ao trace | "**Log → trace**, o caminho inverso: da linha de erro que alguém colou no chat" |
| 6 | Do span lento cujos filhos não somam o tempo, o salto vai ao profile | "Do span lento cujos filhos não somam o tempo, para o flame graph do período" |
| 6 (anotação) | cada salto que falta é feito à mão | `descricao`: "Cada salto que falta é feito à mão" |

Fonte primária: "Exemplars" da documentação do Prometheus, nas fontes do marco
(<https://prometheus.io/docs/prometheus/latest/feature_flags/#exemplars-storage>).

O diagrama não tem `indicadores` nem `foco`.

## Pedidos ao player

| Diagrama | O que faltou | Contorno | Situação |
|---|---|---|---|
| `obs-saltos-de-correlacao` | Ícone de sinal de telemetria (alerta, trace, log, profile), o mesmo pedido de `go-fintech` | `arquivo` | Atendido em #248 (`telemetria`) |

## Pós-retrofit: ícones novos (#248)

O primeiro descongelamento (Julio, 06/dez/2026) ampliou o catálogo com `thread`, `memoria`,
`telemetria`, `mensagem`, `conta` e `lancamento`. Nesta trilha, os contornos trocados foram:

| Diagrama | Nó | Antes | Depois | Motivo |
|---|---|---|---|---|
| `obs-saltos-de-correlacao` | `alerta` | `arquivo` | `telemetria` | É um sinal de telemetria; `arquivo` sugere arquivo em storage |
| `obs-saltos-de-correlacao` | `trace` | `arquivo` | `telemetria` | É um sinal de telemetria; `arquivo` sugere arquivo em storage |
| `obs-saltos-de-correlacao` | `logs` | `arquivo` | `telemetria` | É um sinal de telemetria; `arquivo` sugere arquivo em storage |
| `obs-saltos-de-correlacao` | `profile` | `arquivo` | `telemetria` | É um sinal de telemetria; `arquivo` sugere arquivo em storage |

O ícone novo tem o tamanho do antigo, e a forma é desenhada no mesmo retângulo: o JSON compilado
muda só em `icone` e `forma`, e nenhum layout mudou.
