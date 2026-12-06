# Retrofit de visuais — `ml-em-producao`

**Onda:** 4.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 8 diagramas, todos citados por marcos, e nenhum walkthrough. Dois marcos usam pares lado
a lado: o 03 tem `ml-skew-dois` com `ml-skew-um`, e o 05 tem `ml-shadow` com `ml-canario`.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/19) | 100% (19/19) |
| Natureza (`cmd/cobertura`) | 0% (0/5) | 100% (6/6) |
| Animados (citados por marco) | 0 | 2 |

Divergências do plano com o código:

- **`ml-registry` tinha um único final, ARQUIVADO, com três origens:**
  - "substituído": o fim normal de uma versão que esteve em produção;
  - "rollback": o canário piorou;
  - "pior": a versão perdeu no shadow.

  Por regra, um final precisa ser `sucesso` ou `falha`, e qualquer escolha única distorceria um
  desses caminhos. **Decisão do Julio:** separar em dois finais:
  - ARQUIVADO (`sucesso`), vindo de "substituído";
  - DESCARTADO (`falha`), vindo de "pior" e "rollback".

  A `descricao` agora diz que, no registry, as duas ficam no estágio arquivado. Por isso a natureza
  vai de 5 para 6 estados.
- **3 fluxos e 2 pares ficam estáticos.** Os fluxos são `ml-serving`, `ml-drift` e `ml-skew-*`.
  Animar um diagrama de par ligaria a câmera do player, que é o Pedido já registrado em
  `spring-boot`. Os pares não precisam de animação: o contraste lado a lado é a lição.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `ml-skew-dois` | 03 | topologia | estático | Par: o contraste com `ml-skew-um` é visto de uma vez |
| `ml-skew-um` | 03 | topologia | estático | Par |
| `ml-registry` | 05 | estados | **animar** | O avanço por gates é a lição: candidato, shadow, canário e produção, com o rollback como outro caminho |
| `ml-shadow` | 05 | topologia | estático | Par com `ml-canario`, 2 arestas |
| `ml-canario` | 05 | topologia | estático | Par |
| `ml-serving` | 06 | fluxo | estático | Estrutura |
| `ml-drift` | 07 | fluxo | estático | Estrutura |
| `ml-feedback` | 08 | topologia | **animar** | O laço é a lição: fecha-se sobre si mesmo, e só então exploração e holdout o abrem |

Resultado: 2 animações novas, uma no marco 05 e outra no marco 08. São 2 "animar" em 8 arquivos
(25%). Nenhum candidato a walkthrough.

## Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `ml-canario`, `ml-shadow` | requisição | `cliente` | Quem chega |
| `ml-canario`, `ml-shadow` | modelo v3, v4 | `servico` | Modelos servidos |
| `ml-skew-um` | renda_90d v4 | `arquivo` | Definição versionada da feature |
| `ml-skew-um`, `ml-skew-dois` | treino: 5.200 | `arquivo` | Valor materializado no dataset de treino |
| `ml-skew-um`, `ml-skew-dois` | serviço: 5.200 / 4.870 | `servico` | Valor calculado no serviço |
| `ml-skew-dois` | SQL · 90 dias corridos | `job` | Consulta em lote do treino |
| `ml-skew-dois` | memória · 90 dias úteis | `cache` | Cálculo em memória no serviço |
| `ml-feedback` | modelo | `servico` | O modelo decide em produção |
| `ml-feedback` | decisões tomadas | `arquivo` | Registro das decisões |
| `ml-feedback` | dataset de treino | `banco` | Dado de treino |
| `ml-feedback` | treino | `job` | Execução periódica |
| `ml-feedback` | exploração ε | `servico` | Política aplicada no serving |
| `ml-feedback` | holdout sem modelo | `pessoa` | Fração da base de clientes |

## Natureza

**Perspectiva adotada:** a da **versão do modelo**.

| Estado | Natureza | Raciocínio |
|---|---|---|
| CANDIDATO | `neutro` | Entrada |
| SHADOW | `neutro` | Medindo sem risco: avaliação nossa, não resultado de terceiro |
| CANÁRIO | `neutro` | Mesmo critério de OBSERVANDO em `ec-canario` |
| PRODUÇÃO | `neutro` | Não é final; a vida da versão segue até ser substituída |
| ARQUIVADO | `sucesso` | Final: cumpriu o ciclo e foi substituída |
| DESCARTADO | `falha` | Final: perdeu no shadow ou voltou por rollback |

## Animações e fontes

**`ml-registry`** (marco 05). Fontes: as seções "O registry e os estágios de um modelo", "Gates de
promoção", "*Shadow*, canário, e a diferença entre eles" e "Rollback, e por que ele exige guardar a
versão das features" do marco, e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | Cada versão treinada entra como candidata, com métricas, hashes e model card | "guarda cada versão treinada de um modelo com seus metadados (métricas, hash do dado e código, model card)" |
| 2 | Superou o baseline, tem contrato compatível e proveniência: vai para shadow | "superar o baseline (marco 04), ter contrato compatível, ter artefato com proveniência verificável" |
| 3 | Em shadow decide sem efeito; comparada bem com produção, vai para canário | "calcula sua decisão, mas nunca a usa — só registra, para comparação" e "shadow primeiro, canário depois" |
| 4 | No canário, uma fração do tráfego real recebe a decisão; com métricas ok, produção | "uma fração pequena do tráfego real recebe a decisão do modelo novo de fato" |
| 5 | Quando outra versão a substitui em produção, ela é arquivada | O estágio "arquivado" da lista do marco e a transição "substituído" do diagrama |
| 6 | Outro caminho: o canário piora, e o rollback restaura modelo e features juntos | "Um rollback correto restaura modelo e versão de features juntos" |

Fonte primária: a documentação do MLflow, nas fontes do marco (<https://mlflow.org/docs/latest/>).

**`ml-feedback`** (marco 08). Fontes: as seções "Viés de seleção e o laço de reforço", "Exploração:
o custo de aprender além do próprio passado" e "Grupo de controle global (*holdout*)" do marco.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | Modelo, decisões, dataset e treino formam um ciclo | As arestas do diagrama |
| 2 | O modelo decide as ofertas, e só as decisões tomadas ficam registradas | "O dataset de treino só contém decisões que já foram tomadas" |
| 3 | Só essas decisões viram dataset de treino: o que não foi oferecido fica desconhecido | "o que teria acontecido com um candidato que nunca recebeu oferta alguma é, por construção, desconhecido" |
| 4 | O próximo modelo aprende o padrão das decisões, não o efeito real da oferta | "aprende os padrões daquelas decisões, não o efeito real da oferta" |
| 5 | A exploração decide diferente numa fração pequena, ao custo de decisões piores | "Explorar tem custo real (uma fração das decisões não é a \"melhor\" conhecida)" |
| 6 | O holdout, sem oferta guiada por modelo, mede o efeito do sistema inteiro | "nunca recebe nenhuma oferta guiada por modelo [...] para medir o efeito real do sistema inteiro" |

Detalhes do passo 4:

- A anotação "laço de reforço: a realidade não o corrige" vem de "se fecha sobre si mesmo sem nunca
  ser corrigido pela realidade".
- O modelo fica em `falha` no passo 4 e volta a `ativo` no passo 5, quando a exploração abre o laço.

Fonte primária: *Trustworthy Online Controlled Experiments*, nas fontes do marco
(<https://experimentguide.com/>).

Nenhum dos dois tem `indicadores` nem `foco`.

## Pedidos ao player

Nenhum. A câmera em pares já está registrada em `spring-boot`, e aqui nenhum par precisou de animação.

## Pós-retrofit: ícones novos (#248)

O primeiro descongelamento (Julio, 06/dez/2026) ampliou o catálogo com `thread`, `memoria`,
`telemetria`, `mensagem`, `conta` e `lancamento`. Nesta trilha, os contornos trocados foram:

| Diagrama | Nó | Antes | Depois | Motivo |
|---|---|---|---|---|
| `ml-skew-dois` | `mem` | `cache` | `memoria` | O serviço recalcula a feature na memória do processo; `cache` sugere um componente de cache |

O ícone novo tem o tamanho do antigo, e a forma é desenhada no mesmo retângulo: o JSON compilado
muda só em `icone` e `forma`, e nenhum layout mudou.

Estes nós não estavam em "Pedidos ao player": o retrofit usou o contorno sem registrar.
