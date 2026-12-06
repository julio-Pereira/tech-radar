# Retrofit de visuais — `java-e-jvm`

**Onda:** 4.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 1 diagrama, `jj-pilha-e-heap`, citado pelo marco 08. Não tem walkthrough nem diagramas de estados.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/8) | 100% (8/8) |
| Natureza (`cmd/cobertura`) | — | — |
| Animados (citados por marco) | 0 | 1 |

Divergências do plano com o código:

- **A trilha está abaixo do mínimo de diagramas.** O `cmd/cobertura` marca 1 diagrama ⚠ para um
  mínimo de 6. Isso é anterior ao retrofit e fica como está: o congelamento não cria diagramas novos.
- **Com 1 diagrama, a trilha fica em 100% de "animar", acima do teto de 50%.** A triagem foi revista
  como o plano pede, e a animação se mantém. A proporção é efeito de n = 1, e a lição do marco
  ("o que o GC enxerga") é uma sequência: frame, referência, raízes, alcançável e lixo.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `jj-pilha-e-heap` | 08 | topologia | **animar** | A marcação a partir das raízes é a lição: o que nenhuma raiz alcança vira lixo |

Resultado: 1 animação nova, no marco 08. É 1 "animar" em 1 arquivo; a proporção foi revista acima.
Nenhum candidato a walkthrough.

## Ícones

| Nó | Ícone | Raciocínio |
|---|---|---|
| frame: main, frame: autorizar | `job` | Frames da thread em execução; mesmo critério de thread em `concorrencia-e-recursos` |
| long limite, Pagamento, Money, cache de chaves DICT, Money antigo | `cache` | Valor ou objeto em memória; mesmo contorno de `concorrencia-e-recursos` |
| campo estático (raiz) | `arquivo` | Campo da classe, guardado no objeto Class |

## Natureza

Não se aplica: a trilha não tem diagramas de estados.

## Animações e fontes

**`jj-pilha-e-heap`** (marco 08). Fontes: a seção "Pilha, heap e o que o GC enxerga" do marco, e a
`descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A pilha é da thread; o heap é compartilhado por todas as threads | "Cada thread tem a sua pilha" e "no heap, compartilhado por todas as threads" |
| 2 | Cada chamada de método empilha um frame: main, depois autorizar | "Cada chamada de método empilha um frame" |
| 3 | O long local fica dentro do próprio frame | "Um `long limite` local fica dentro do frame" |
| 4 | A variável Pagamento guarda só a referência: o objeto e o Money moram no heap | "guarda só a referência: o objeto `Pagamento`, e o `Money` dentro dele, estão no heap" |
| 5 | O GC parte das raízes, frames vivos e campos estáticos, e marca o que alcança | `descricao`: "O GC parte das raízes, que são as variáveis dos frames vivos e os campos estáticos [...] e marca tudo o que alcança" |
| 6 | O Money antigo, que nenhuma raiz alcança, é lixo: a próxima coleta o recupera | `descricao`: "O Money antigo, que nenhuma raiz alcança mais, é lixo, e a próxima coleta o recupera" |

Notas:

- A anotação do passo 5, "no HotSpot, o estático fica no heap, no objeto Class", vem da `descricao`.
- O Money antigo fica `removido` no passo 6.

Fonte primária: a especificação da JVM (Java SE 25), cap. 2, nas fontes do marco
(<https://docs.oracle.com/javase/specs/jvms/se25/html/jvms-2.html>).

O diagrama não tem `indicadores` nem `foco`.

## Pedidos ao player

| Diagrama | O que faltou | Contorno |
|---|---|---|
| `jj-pilha-e-heap` | Ícone de frame ou thread | `job` |
| `jj-pilha-e-heap` | Ícone de valor ou objeto em memória | `cache` |
