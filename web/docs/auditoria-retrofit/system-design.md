# Retrofit de visuais — `system-design`

**Onda:** 2, só triagem e animação.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 11 arquivos: 10 diagramas citados por marcos e a camada `sd-wt-falha` do
walkthrough `sd-pix-resultado-desconhecido`.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 100% (34/34) | 100% (34/34) |
| Natureza (`cmd/cobertura`) | 100% (9/9) | 100% (9/9) |
| Animados (citados por marco) | 2 | 3 |

Divergência do plano com o código: o plano limita esta trilha a triagem e animação, porque os
ícones e a natureza ficaram completos no retrofit do núcleo fintech (#216). Como a cobertura já
é total, a trilha entra também em `trilhasComCoberturaCompleta`: não muda nenhum diagrama e
impede que ela regrida.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `sd-metodo` | 01 | fluxo | estático | O método em etapas: estrutura |
| `sd-conta-de-tps` | 02 | fluxo | estático | Uma conta, lida de uma vez |
| `sd-orcamento-de-latencia` | 02 | sequencia | já animado | Confere |
| `sd-borda` | 04 | topologia | estático | As camadas da borda: estrutura |
| `sd-api-management` | 06 | topologia | estático | Estrutura |
| `sd-pix-estados` | 09 | estados | já animado | Confere |
| `sd-consentimento` | 10 | estados | estático | Três estados e duas saídas; a lição, a invalidação do cache por evento, está no texto e não no ciclo |
| `sd-extrato` | 11 | topologia | estático | A lição é comparar as três saídas do outbox lado a lado, cada uma com a sua estratégia |
| `sd-antifraude` | 12 | fluxo | estático | Pipeline de decisão |
| `sd-celulas` | 13 | topologia | **animar** | O raio de explosão só aparece quando uma célula falha e as outras três seguem servindo |
| `sd-wt-falha` | — | topologia | já animado (walkthrough) | Camada de `sd-pix-resultado-desconhecido` |

Resultado: 1 animação nova, no marco 13, que fica com 1 animado. É 1 "animar" em 11 arquivos.
Nenhum candidato novo a walkthrough.

## Ícones

Sem mudança: a cobertura era total.

## Natureza

Sem mudança: a cobertura era total.

## Animações e fontes

**`sd-celulas`** (marco 13). Fontes: a seção "Arquitetura celular e raio de explosão" e a
`descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | Quatro células, réplicas completas da pilha, em duas regiões | "Uma **célula** é uma réplica completa e independente da pilha" e, na `descricao`, "As duas regiões abrigam células" |
| 2 | O roteador manda cada tenant para a sua célula | `descricao`: "Um roteador fino [...] manda cada tenant para a sua célula" |
| 3 | A célula 2 falha: só os tenants dela são afetados | "se uma célula falha, só os tenants dela são afetados, nunca a base inteira" |
| 3 (anotação) | raio de explosão: 1/4 dos tenants | "dividir em `N` células do mesmo tamanho limita qualquer falha a, no máximo, `1/N` dos tenants" |
| 4 | As outras três seguem servindo, nas duas regiões | `descricao`: "a disponibilidade de uma região não depende da outra estar no ar" |

Fonte primária: AWS Builders' Library, nas fontes do marco (<https://aws.amazon.com/builders-library/>).

O diagrama não tem `indicadores` nem `foco`.

## Pedidos ao player

Nenhum.
