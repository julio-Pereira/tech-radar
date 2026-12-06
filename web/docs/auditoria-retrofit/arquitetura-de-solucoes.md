# Retrofit de visuais — `arquitetura-de-solucoes`

**Onda:** 4.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 7 diagramas, todos citados por marcos, e nenhum walkthrough.

- Não há diagramas de estados.
- Os marcos 01 e 02 usam pares lado a lado:
  - `aso-saldo-atual` com `aso-saldo-alvo`;
  - `aso-sincrono` com `aso-assincrono`.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/24) | 100% (24/24) |
| Natureza (`cmd/cobertura`) | — | — |
| Animados (citados por marco) | 0 | 1 |

Divergências do plano com o código:

- **`aso-core-legado` passaria de 1100 px.** Tem 4 colunas, e com ícones e animação a fórmula dá
  cerca de 1130 px.
  - O rótulo "D-1 marcado defasado" virou "D-1 defasado".
  - O "marcado como defasado" continua na `descricao` e na legenda do passo 5.
- **`aso-revisao` é fluxo** e fica fora da catraca.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `aso-saldo-atual` | 01 | topologia | estático | Par: o contraste com o alvo é a lição |
| `aso-saldo-alvo` | 01 | topologia | estático | Par |
| `aso-sincrono` | 02 | sequencia | estático | Par de 3 mensagens: o contraste é a lição |
| `aso-assincrono` | 02 | sequencia | estático | Par |
| `aso-core-legado` | 03 | topologia | **animar** | O caminho é a lição: a ponte, a ACL que traduz, a leitura degradada quando o core cai e a reconciliação |
| `aso-landing-zone` | 05 | topologia | estático | Fundação vista de uma vez |
| `aso-revisao` | 09 | fluxo | estático | Estrutura |

Resultado: 1 animação nova, no marco 03. É 1 "animar" em 7 arquivos (14%). Nenhum candidato a
walkthrough.

## Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `aso-core-legado`, `aso-saldo-*` | core bancário | `plataforma` | Sistema legado inteiro, não um serviço da plataforma |
| `aso-core-legado` | CDC ou arquivo | `arquivo` | A ponte: arquivo posicional ou stream de mudanças |
| `aso-core-legado` | ACL | `gateway` | Fronteira de tradução |
| `aso-core-legado` | plataforma | `servico` | A plataforma moderna |
| `aso-core-legado` | D-1 defasado | `cache` | Dado do dia anterior, servido de cache |
| `aso-core-legado` | reconciliação | `job` | Processo periódico |
| `aso-landing-zone` | identidade e acesso | `identidade` | IAM |
| `aso-landing-zone` | rede | `rede` | Rede |
| `aso-landing-zone` | registro central, política como código | `arquivo` | Logs e políticas versionadas |
| `aso-landing-zone` | conta de produção, conta de dev | `plataforma` | Contas de nuvem |
| `aso-saldo-atual` | capacidade: saldo | `arquivo` | Item do mapa de capacidades |
| `aso-saldo-*` | ledger-core | `servico` | Serviço da plataforma |
| `aso-saldo-*` | planilha da tesouraria | `arquivo` | Planilha |
| `aso-sincrono`, `aso-assincrono` | pagamentos, antifraude | `servico` | Serviços |
| `aso-assincrono` | fila | `fila` | Fila |
| `aso-assincrono` | conciliação | `job` | Consumidor em lote |

## Natureza

Não se aplica: a trilha não tem diagramas de estados.

## Animações e fontes

**`aso-core-legado`** (marco 03). Fontes: as seções "Camada anticorrupção em escala", "CDC e
arquivos como ponte", "Leitura degradada quando o core cai" e "Reconciliação entre core e
plataforma" do marco, e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O core fala com a plataforma por uma ponte, com a ACL no meio | `descricao`: "O core bancário fala com a plataforma por uma de duas pontes" |
| 2 | A ponte é CDC ou arquivo posicional, conforme o que o core de fato oferece | "a escolha depende do que o core efetivamente oferece, não de preferência arquitetural abstrata" |
| 3 | A ACL traduz o formato, e nenhum tipo do legado passa adiante | "tradução de formato, isolamento de tipos (nenhum tipo do legado [...] aparece fora da camada)" |
| 4 | A plataforma recebe o dado já traduzido para o próprio modelo | Mesmo trecho, mais a aresta "traduz" do diagrama |
| 5 | O core cai: a plataforma serve o dado do dia anterior, marcado como defasado | "pode servir dado do dia anterior, de cache, explicitamente marcado como defasado" |
| 6 | Periodicamente os totais são reconciliados, e cada diferença é classificada | "os totais do core e os totais da plataforma precisam bater — e quando não batem, a diferença precisa ser classificada" |

A anotação do passo 3, "campo desconhecido: ignora com um alerta", vem de "a resposta correta é
ignorar o campo desconhecido com um alerta".

Fonte primária: *Fundamentals of Software Architecture*, nas fontes do marco
(<https://www.oreilly.com/library/view/fundamentals-of-software/9781492043447/>).

O diagrama não tem `indicadores` nem `foco`.

## Pedidos ao player

Nenhum.
