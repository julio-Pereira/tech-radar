# Retrofit de visuais — `lideranca-tecnica`

**Onda:** 4.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 7 arquivos, todos citados por marcos, e nenhum walkthrough:

- 2 topologias: `lt-arquetipos` e `lt-incidente`;
- 4 fluxos;
- 1 gráfico: `lt-monte-carlo`.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/10) | 100% (10/10) |
| Natureza (`cmd/cobertura`) | — | — |
| Animados (citados por marco) | 0 | 0 |

Divergências do plano com o código:

- **Nenhuma animação nova.** Os dois diagramas com nós são estruturas de papéis, sem uma ordem que
  seja a lição. Os fluxos ficam fora da catraca, e o gráfico não é animado pelo player de diagramas.
  Isso também afasta o alerta do orçamento de rota "marco com gráfico" registrado na onda 3: nada
  muda no JS carregado pelo marco 04.
- **Os papéis usam `pessoa`.** São todos funções exercidas por pessoas. O catálogo não distingue
  papéis, e o rótulo faz isso.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `lt-arquetipos` | 01 | topologia | estático | Quatro arquétipos vistos de uma vez; o erro é tentar ser os quatro |
| `lt-estrategia` | 03 | fluxo | estático | Estrutura |
| `lt-monte-carlo` | 04 | grafico | estático | Gráfico |
| `lt-caminho-critico` | 05 | fluxo | estático | Estrutura |
| `lt-portas` | 06 | fluxo | estático | Estrutura |
| `lt-contratacao` | 09 | fluxo | estático | Estrutura |
| `lt-incidente` | 10 | topologia | estático | Papéis simultâneos, não uma sequência |

Resultado: 0 animações novas, com 0 "animar" em 7 arquivos. Nenhum candidato a walkthrough.

## Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `lt-arquetipos` | os cinco nós: Staff e os quatro arquétipos | `pessoa` | Papéis exercidos por pessoas |
| `lt-incidente` | comandante, especialistas, escriba, comunicação | `pessoa` | Papéis do incidente |
| `lt-incidente` | negócio, cliente, regulador | `cliente` | Públicos que recebem a comunicação |

## Natureza

Não se aplica: a trilha não tem diagramas de estados.

## Animações e fontes

Nenhuma animação nova, logo nenhuma afirmação nova a fundamentar.

## Pedidos ao player

Nenhum.
