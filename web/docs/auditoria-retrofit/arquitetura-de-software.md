# Retrofit de visuais — `arquitetura-de-software`

**Onda:** 4.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 7 diagramas, todos citados por marcos, e nenhum walkthrough.

- Não há diagramas de estados, então a natureza não se aplica (`—` no `cmd/cobertura`).
- Os marcos 01 e 05 usam pares lado a lado:
  - `as-camadas` com `as-hexagonal`;
  - `as-ciclo` com `as-ciclo-quebrado`.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/25) | 100% (25/25) |
| Natureza (`cmd/cobertura`) | — | — |
| Animados (citados por marco) | 0 | 0 |

Divergências do plano com o código:

- **Os diagramas são de código, não de infraestrutura.** O catálogo de 13 ícones foi aplicado pelo
  papel de cada objeto, com o mesmo critério usado nos diagramas de código de `spring-boot`:
  - ponto de entrada = `gateway`;
  - objeto ou interface declarada em código = `arquivo`;
  - persistência = `banco`.
- **Nenhum diagrama passou de 1100 px.** O mais largo é `as-portas-e-adaptadores`, com 4 colunas.
- **A animação de `as-portas-e-adaptadores` foi retirada depois do CI.** `route-budget.spec.js` usa
  esta trilha como a rota "marco com diagrama estático" (AUDITORIA-player-camera.md, §8.3). Com uma
  animação, a rota passa a baixar o player de animação: no CI, o player foi de 8218 B para 16382 B,
  acima do teto de 9040 B.
  - Depois do retrofit, nenhuma outra trilha com diagramas fica só com estáticos, então não há para
    onde mover a rota, como foi feito com a rota do gráfico em `credito-e-risco`.
  - O plano não permite subir o orçamento de JS das rotas.
  - Pela regra "na dúvida, o diagrama fica estático", a trilha fica sem animação e continua sendo a
    rota estática.
- **Os ícones sozinhos também estouravam a rota.** O sprite (`assets/icones.svg`, 1088 B gz) conta
  no player, e sem animação a rota mediu 9306 B, contra o teto de 9040 B. **Decisão do Julio (06 dez
  2026):** remedir a rota com o sprite.
  - O `medido.player` da rota estática passa de 8218 para 9306 B, só o sprite, com data e motivo no
    teste.
  - Código e dados seguem dentro dos tetos: 86418 B e 53782 B.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `as-camadas` | 01 | topologia | estático | Par: o contraste com `as-hexagonal` é a lição |
| `as-hexagonal` | 01 | topologia | estático | Par |
| `as-agregado` | 03 | topologia | estático | Fronteira do agregado: estrutura vista de uma vez |
| `as-portas-e-adaptadores` | 04 | topologia | estático | Seria "animar" (a direção da dependência é a lição), mas a trilha é a rota "marco com diagrama estático" do orçamento: ver acima |
| `as-ciclo` | 05 | topologia | estático | Par: 2 nós |
| `as-ciclo-quebrado` | 05 | topologia | estático | Par |
| `as-ratchet` | 05 | fluxo | estático | Estrutura |

Resultado: nenhuma animação nova, com 0 "animar" em 7 arquivos. Nenhum candidato a walkthrough.

## Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `as-agregado` | Transferencia (raiz) | `gateway` | "A raiz é a única porta" do agregado |
| `as-agregado` | débito e crédito, Money, estado + invariante, Conta | `arquivo` | Objetos de domínio em código |
| `as-agregado` | TransferenciaConcluida | `fila` | Evento coletado e publicado depois |
| `as-camadas` | apresentação | `cliente` | Interface com quem usa |
| `as-camadas` | aplicação, domínio | `servico` | Código da aplicação |
| `as-camadas` | dados (SQL) | `banco` | Persistência |
| `as-ciclo`, `as-ciclo-quebrado` | pagamentos, ledger | `servico` | Módulos |
| `as-ciclo-quebrado` | StatusPagamento | `arquivo` | Interface extraída |
| `as-hexagonal` | adaptador HTTP | `gateway` | Entrada |
| `as-hexagonal` | domínio + portas | `servico` | Núcleo |
| `as-hexagonal` | adaptador SQL | `banco` | Persistência |
| `as-hexagonal` | adaptador de fila | `fila` | Mensageria |
| `as-portas-e-adaptadores` | adaptador HTTP | `gateway` | Entrada |
| `as-portas-e-adaptadores` | caso de uso | `servico` | Núcleo |
| `as-portas-e-adaptadores` | porta de saída | `arquivo` | Interface declarada pelo núcleo |
| `as-portas-e-adaptadores` | adaptador SQL | `banco` | Persistência |
| `as-portas-e-adaptadores` | adaptador em memória | `cache` | Implementação em memória para testes |
| `as-portas-e-adaptadores` | ACL do legado | `gateway` | Fronteira de tradução com o legado |

## Natureza

Não se aplica: a trilha não tem diagramas de estados.

## Animações e fontes

Nenhuma animação nova (ver a divergência acima), logo nenhuma afirmação nova a fundamentar.

## Pedidos ao player

Nenhum. Os pares ficam estáticos, então a câmera não entra, como já registrado em `spring-boot`.

## Pós-retrofit: animação de `as-portas-e-adaptadores` de volta (#249)

Com os marcos montados sob demanda, a rota "marco com diagrama estático" mede o marco
`estilos-arquiteturais`, e não a trilha inteira. A animação retirada em `d86086a` foi reaplicada de
`30fd6a8`, com as mesmas seis legendas, conferidas contra o marco 04 ("Hexagonal e clean na
prática"):

1. o núcleo com caso de uso e porta de saída, e os adaptadores do lado de fora;
2. o adaptador HTTP mapeia o DTO para o domínio (seção "Onde ficam DTOs, mapeamento e transações");
3. o núcleo usa a porta que ele mesmo declara (seção "A regra de dependência e a inversão");
4. o adaptador SQL implementa a porta e importa o núcleo, nunca o contrário;
5. o adaptador em memória passa no mesmo teste de contrato, como diz a descrição;
6. a ACL é só mais um adaptador (seção "ACL como adaptador").

Os nós e as arestas não mudaram. O nó `memoria` agora usa o ícone `memoria` (#248). Com isso, a
trilha tem 1 animado (topologia).

## Pós-retrofit: ícones novos (#248)

O primeiro descongelamento (Julio, 06/dez/2026) ampliou o catálogo com `thread`, `memoria`,
`telemetria`, `mensagem`, `conta` e `lancamento`. Nesta trilha, os contornos trocados foram:

| Diagrama | Nó | Antes | Depois | Motivo |
|---|---|---|---|---|
| `as-agregado` | `lancamentos` | `arquivo` | `lancamento` | É um lançamento (débito e crédito); `arquivo` sugere arquivo em storage |
| `as-agregado` | `conta` | `arquivo` | `conta` | É a conta, conceito contábil; `arquivo` sugere arquivo em storage |
| `as-portas-e-adaptadores` | `memoria` | `cache` | `memoria` | O adaptador guarda os dados na memória do processo; `cache` sugere um componente de cache |

O ícone novo tem o tamanho do antigo, e a forma é desenhada no mesmo retângulo: o JSON compilado
muda só em `icone` e `forma`, e nenhum layout mudou.

Estes nós não estavam em "Pedidos ao player": o retrofit usou o contorno sem registrar.
