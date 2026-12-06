# Retrofit de visuais — `engenharia-de-plataforma`

**Onda:** 3.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 6 diagramas, todos citados por marcos, e nenhum walkthrough.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/19) | 100% (19/19) |
| Natureza (`cmd/cobertura`) | 0% (0/6) | 100% (6/6) |
| Animados (citados por marco) | 0 | 2 |

Divergências do plano com o código:

- **`ep-idp` passou para 1212 px com os ícones**, em 4 colunas. O layout virou 3 colunas, sem
  encurtar rótulos:
  - linha 0: equipe de produto e a interface;
  - linha 1: segurança, o control plane e os recursos;
  - linha 2: a esteira e a observabilidade.
- **2 fluxos ficam fora da catraca:** `ep-pedido` e `ep-golden-path`.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `ep-idp` | 02 | topologia | **animar** | O caminho do pedido é a lição: interface, control plane, reconciliação e esteira, com os planos transversais por último |
| `ep-pedido` | 02 | fluxo | estático | Pedido, plano e reconciliação como fluxo |
| `ep-catalogo` | 03 | topologia | estático | Modelo de entidades: estrutura vista de uma vez |
| `ep-golden-path` | 04 | fluxo | estático | Estrutura do caminho |
| `ep-ambiente` | 05 | estados | **animar** | O ciclo de vida é a lição: TTL, extensão, expiração e a guarda de proteção |
| `ep-custo` | 08 | topologia | estático | Alocação vista de uma vez |

Resultado: 2 animações novas, uma no marco 02 e outra no marco 05. São 2 "animar" em 6 arquivos (33%).
Nenhum candidato a walkthrough.

## Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `ep-catalogo` | grupo (dono) | `pessoa` | Pessoas da equipe dona |
| `ep-catalogo` | componente, sistema | `servico` | Software em execução |
| `ep-catalogo` | API | `gateway` | Ponto de entrada consumido por outros |
| `ep-catalogo` | recurso (banco, fila) | `banco` | O recurso de dados |
| `ep-catalogo` | roteamento de alertas | `job` | Processo que consome o catálogo |
| `ep-custo` | recursos + etiquetas | `plataforma` | Infraestrutura provisionada |
| `ep-custo` | catálogo (dono), rateio declarado, balde sem dono | `arquivo` | Registros e declarações |
| `ep-custo` | alocação | `job` | Processo periódico de alocação |
| `ep-custo` | showback por equipe | `cliente` | O relatório que a equipe vê |
| `ep-idp` | equipe de produto | `pessoa` | Pessoas |
| `ep-idp` | API · CLI · portal | `gateway` | As portas de entrada |
| `ep-idp` | control plane, observabilidade | `plataforma` | Planos da plataforma |
| `ep-idp` | recursos | `banco` | Ambientes, bancos e filas provisionados |
| `ep-idp` | integração e entrega | `job` | Execução da esteira |
| `ep-idp` | segurança | `identidade` | Identidade e política |

## Natureza

**Perspectiva adotada:** a de **quem pediu o ambiente**.

| Diagrama | Estado | Natureza | Raciocínio |
|---|---|---|---|
| `ep-ambiente` | PEDIDO | `neutro` | Entrada, sem decisão ainda |
| `ep-ambiente` | PROVISIONANDO | `neutro` | Trabalho da própria plataforma, não resultado de terceiro |
| `ep-ambiente` | ATIVO | `neutro` | Ainda não é final: o ciclo segue até a expiração |
| `ep-ambiente` | EXPIRADO | `neutro` | Intermediário, resolvido pelo teardown com guarda |
| `ep-ambiente` | REMOVIDO | `sucesso` | Final: o ciclo de vida terminou como previsto |
| `ep-ambiente` | NEGADO | `falha` | Final: o pedido não foi atendido |

## Animações e fontes

**`ep-idp`** (marco 02). Fontes: as seções "Planos (camadas) de uma IDP", "Plataforma como API:
pedido → plano → reconciliação" e "*Control plane* × portal" do marco, e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A plataforma em planos: interface, control plane, recursos e esteira | "interface com o desenvolvedor [...], integração e entrega [...], recursos [...], observabilidade, e segurança" |
| 2 | A equipe de produto faz o pedido pela API, pela CLI ou pelo portal | "interface com o desenvolvedor (como as equipes interagem — API, CLI, portal)" |
| 3 | Portal, CLI e automação são clientes do control plane, que recebe o pedido declarativo | "Um portal visual é só um dos possíveis clientes desse control plane, junto com uma CLI e automações programáticas" e "um cliente faz um pedido declarativo" |
| 4 | O control plane calcula o plano e reconcilia o estado real com o desejado | "o mecanismo que processa pedidos, calcula planos e reconcilia" |
| 5 | E aciona a esteira de integração e entrega | `descricao`: "acionando a esteira de integração e entrega" |
| 6 | Observabilidade e segurança são planos próprios, que atravessam os outros | "Cada camada tem responsabilidade própria [...] (por exemplo, tratar segurança como só um detalhe da camada de recursos)" e a `descricao` |

Fonte primária: CNCF Platforms White Paper, nas fontes do marco
(<https://tag-app-delivery.cncf.io/whitepapers/platforms/>).

**`ep-ambiente`** (marco 05). Fontes: as seções "Cotas e limites padrão, e negação clara", "Ciclo de
vida completo", "Proteção de ambientes com dados" e "Dono obrigatório vindo do catálogo" do marco.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | Um ambiente é pedido à plataforma | `summary`: "\"Me dá um ambiente\" deve ser uma chamada de API" |
| 2 | O dono existe no catálogo: o pedido segue para o provisionamento | "Todo ambiente tem dono, e esse dono precisa existir no catálogo" |
| 3 | Provisionado e reconciliado, o ambiente fica ativo | `descricao`: "Provisionado e reconciliado, o ambiente fica ativo" |
| 4 | O dono pode estender o TTL, com justificativa | "estender o TTL (prorrogar o prazo, com justificativa)" |
| 5 | O TTL declarado se esgota e o ambiente expira | "TTL (tempo de vida declarado), expiração (o que acontece quando o TTL se esgota)" |
| 6 | Se não está marcado como protegido, ele é removido | "Um ambiente marcado como protegido [...] nunca é removido automaticamente pelo TTL" |
| 7 | Outro caminho: acima da cota, o pedido é negado com o limite e como pedir exceção | "negado com uma mensagem clara (qual é o limite, e como pedir uma exceção, se legítima)" |

Fonte primária: a documentação do Crossplane, nas fontes do marco (<https://docs.crossplane.io/>).

Nenhum dos dois tem `indicadores` nem `foco`.

## Pedidos ao player

Nenhum.
