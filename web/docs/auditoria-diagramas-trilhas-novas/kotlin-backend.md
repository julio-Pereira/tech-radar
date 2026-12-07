# Diagramas — `kotlin-backend`

**Ordem:** 4 de 6.

Parte da [auditoria dos diagramas nas trilhas novas](../AUDITORIA-diagramas-trilhas-novas.md):
a re-auditoria, a triagem, os ícones, as fontes, a troca da rota de orçamento, as divergências e
os pedidos ao player desta trilha.

## Re-auditoria

A trilha tinha 9 marcos com prosa e nenhum diagrama. Era a rota "trilha sem diagrama" do
orçamento de rotas (ver abaixo).

O `cmd/cobertura` marcava um único sinal de gatilho: "7 termos de estado" no marco 01. É falso
positivo. O 01 usa `Estado.Rejeitado` e `Estado.Liquidado` num `when` que traduz o estado em
código ISO, para mostrar *smart cast*. A máquina de estados da trilha mora no 03, que ganhou o
diagrama.

A leitura mostra os gatilhos de verdade:

- o tipo de plataforma é uma decisão;
- o `sealed` é uma máquina de estados;
- a suspensão, o *backpressure* e o `trace_id` são ordem;
- a árvore de escopos e a migração são estruturas.

| `cmd/cobertura` | Antes | Depois |
|---|---|---|
| Marcos com diagrama | 0 de 9 | 7 de 9 |
| Diagramas (mínimo 5) | 0 ⚠ | 7 |
| Animados | 0 | 3 (43%) |
| Ícones | — | 100% (24/24) |
| Natureza | — | 100% (5/5) |
| Catraca | não | 🔒 `cobertura_completa: true` |

**Bloco conceitual.** O `course.yaml` tem três blocos:

| Bloco | Tema | Marcos |
|---|---|---|
| A | a linguagem como delta | 01 a 04 |
| B | coroutines | 05 a 07 |
| C | no servidor | 08 e 09 |

O bloco conceitual é o B: as coroutines são o mecanismo que a trilha ensina e que o Java não tem.
Todos os marcos do B têm diagrama. Os marcos 02, 03, 08 e 09 também têm, cada um pelo seu
gatilho.

O 01 e o 04 ficam sem diagrama. São catálogos de sintaxe: o que muda do Java, as extensões, as
*scope functions* e as DSLs. O código e as tabelas são a figura certa. O 01 é a nova rota "marco
sem diagrama".

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `kt-tipo-plataforma` | 02 | fluxo | estático | Três caminhos do `null` até o Kotlin, lidos lado a lado |
| `kt-estados-sealed` | 03 | estados | estático | A máquina inteira, que o `when` sem `else` precisa cobrir |
| `kt-suspensao` | 05 | sequencia | **animar** | A thread que fica livre e a retomada em outra só aparecem passo a passo |
| `kt-escopo-e-filhas` | 06 | topologia | **animar** | A falha que fica no supervisor e a que derruba as irmãs: uma transição |
| `kt-flow-backpressure` | 07 | sequencia | **animar** | O `emit` que suspende, o *buffer* que adianta, o `conflate` que pula |
| `kt-trace-id-suspend` | 08 | sequencia | estático | As duas linhas de log, com e sem propagação, lidas lado a lado |
| `kt-migracao-gradual` | 09 | topologia | estático | A ordem é espacial: das folhas para o centro |

**Revisão da triagem.** A proposta do plano tinha 4 animados em 6, ou 67%. Com 7 diagramas, ficariam
4 em 7, ou 57%, acima do teto de 50%. A revisão mudou `kt-trace-id-suspend` para estático, porque a
lição é a comparação das duas linhas de log, e não a ordem. Resultado: 3 animados em 7, 43%, no
máximo 1 por marco.

## Ícones

| Nó ou participante | Ícone | Raciocínio |
|---|---|---|
| coroutine, threads (`Default-1`, `IO-7`, `Default-2`, A e B), `coroutineScope`, `supervisorScope`, as três chamadas filhas, produtor, coletor, *controller* `suspend` | `thread` | Regra do plano (§2.1): coroutine é `thread` |
| Channel | `fila` | O canal entre produtor e coletor é uma fila limitada |
| Postgres (JDBC) | `banco` | Banco |
| linha de log | `telemetria` | Um sinal |
| consulta de status | `cliente` | Quem faz a requisição e pode cancelá-la |
| Money, PixKey, testes de caracterização, teste Java da fronteira | `arquivo` | Código-fonte, como `Money` em `ddd-tatico` |
| serviço e *controller* Java | `servico` | Serviço de aplicação |

Os links de conceito são `tipo-de-plataforma`, no `String!` de `kt-tipo-plataforma`, e
`concorrencia-estruturada`, no `coroutineScope` de `kt-escopo-e-filhas`.

**Natureza.** `Criado` e `Autorizado` são `neutro`. `Liquidado` é `sucesso`. `Rejeitado` e
`Estornado` são `falha`, porque a rejeição e a reversão são `falha` no README.

## Fontes

O `PROJETO.md` fixa as versões: Kotlin 2.3.21, `kotlinx.coroutines` 1.10.2 e Spring Boot 4.1.2.
Conferi em 07 dez 2026 nos repositórios públicos, nessas *tags*:

- **`Kotlin/kotlinx.coroutines`** (*tag* `1.10.2`):
  - `Dispatchers.kt`: o IO tem limite de 64 threads, ou o número de núcleos se for maior;
  - `Supervisor.kt`: a falha de uma filha não falha o supervisor nem afeta as irmãs;
  - `flow/operators/Context.kt`: o `conflate` usa um canal *conflated*, e o coletor recebe o valor
    mais recente.
- **`spring-projects/spring-boot`** (*tag* `v4.1.2`), `actuator/observability.adoc`: a propriedade
  `spring.reactor.context-propagation=auto` liga a propagação automática do `ThreadLocal`. A página
  não fala de coroutines; o efeito sobre o `suspend` vem do teste do próprio marco, com o
  `trace_id` igual antes e depois do `delay`.

Ficam com a conferência do marco, sem fonte nesta sessão:

- a tradução de JSpecify para a nulidade do Kotlin por padrão desde a 2.1, porque os caminhos da
  documentação do Kotlin no repositório mudaram;
- os números medidos (370 B por coroutine, 18 pendentes no `buffer(16)` e o `[0, 3, 6, 9]` do
  `conflate`), que são do laboratório do marco.

**`kt-suspensao`** (marco 05, "`suspend` e o que o compilador faz com ele" e "*Dispatchers* e
`withContext`").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A coroutine da consulta roda numa thread do Default | "`Dispatchers.Default`: tantas threads quanto núcleos" |
| 2 | withContext(IO) suspende a coroutine: a Continuation guarda as variáveis locais | "as variáveis locais que atravessam uma suspensão viram campos desse objeto" |
| 3 | A thread do Default fica livre e atende outra coroutine | "a coroutine devolve a thread para o *dispatcher*" |
| 4 | A thread do IO faz a chamada JDBC e espera o banco | "`Dispatchers.IO` [...] para chamada que bloqueia de verdade, como JDBC" |
| 5 | Com o resultado, a Continuation é retomada | "Quem a retoma chama a `Continuation` com o resultado" |
| 6 | A coroutine continua no Default, talvez em outra thread | "a execução continua mais tarde, talvez em outra thread" |

**`kt-escopo-e-filhas`** (marco 06, "`coroutineScope` × `supervisorScope`").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O ledger roda no escopo de fora; as opcionais, num supervisorScope | "o ledger roda no escopo de fora, um `coroutineScope`, e as opcionais rodam num `supervisorScope`" |
| 2 | As três chamadas rodam juntas, e o escopo espera todas as filhas | "**O escopo espera as filhas.**" |
| 3 | O antifraude falha: o supervisorScope segura a falha, e as irmãs seguem | A tabela: "as irmãs continuam" |
| 4 | O status sai com antifraude = null e as outras duas fontes preenchidas | "o status sai com `antifraude = null` e as outras duas preenchidas" |
| 5 | Outro caso: o ledger falha, 50 ms depois do início da consulta | "o ledger falha (50 ms depois do início da consulta)" |
| 6 | O coroutineScope cancela as opcionais no mesmo instante, e a exceção sobe | "as duas opcionais são canceladas no mesmo instante" |

**`kt-flow-backpressure`** (marco 07, "`Flow`: frio, sequencial..." e "`buffer`, `conflate`...").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | Sem operador, o emit suspende até o coletor terminar | "O `emit` só volta depois que o coletor terminou de processar o valor" |
| 2 | Só então o emit volta: nunca há mais de um item pendente | A tabela: "no máximo **1** pendente" |
| 3 | Com buffer(16), um Channel no meio deixa o produtor adiantar | "Os operadores que fazem isso põem um `Channel` no meio" |
| 4 | Cheio o buffer, o produtor suspende: o limite de memória é conhecido | "no máximo **18** pendentes"; "o limite de memória precisa ser conhecido" |
| 5 | Com conflate, o canal guarda só o mais recente, e o coletor pula os intermediários | "coletou `[0, 3, 6, 9]`" |

**Diagramas estáticos.** Cada um vem da seção que acompanha:

- `kt-tipo-plataforma`: "O tipo de plataforma", com o `AssinadorLegado`, o JSpecify e o adaptador;
- `kt-estados-sealed`: o `sealed interface Estado` do marco;
- `kt-trace-id-suspend`: "O `trace_id` através do `suspend`";
- `kt-migracao-gradual`: "Migração gradual", com os passos 1 a 3.

## A rota de orçamento: "trilha sem diagrama" vira "marco sem diagrama"

O plano (§3, consequência 1) pede a troca. O `route-budget.spec.js` usava `kotlin-backend` como
"trilha sem diagrama". Com os diagramas desta trilha, nenhuma trilha do catálogo fica sem
diagrama, e a rota deixaria de medir o que diz.

A rota passa a ser **"marco sem diagrama"**: abre o `kotlin-backend` e expande o marco
`kotlin-para-quem-vem-de-java`, que continua sem figura. O teste confere duas coisas:

- o corpo do marco abre e não tem figura;
- nenhum módulo de diagrama, nem o sprite, é baixado (`semModulosDeDiagrama`), além do
  `diagram-svg.js`, que toda rota baixa.

Nenhum teto sobe: código 79.165 B e player 2.053 B, os mesmos de antes. O dado da trilha cresceu
com os diagramas: o JSON comprimido foi de 69.360 B para 71.034 B. Ele continua abaixo do teto de
dados da rota, 77.880 B (70.800 + 10%).

## Divergências

- **`kt-estados-sealed`.** Não está na proposta do plano. O 03 tem uma máquina de estados explícita,
  e o `when` exaustivo só faz sentido com ela à vista. O código do marco mostra só o ramo de
  `Criado`. As outras transições (`Liquidar` a partir de `Autorizado`, `Estornar` a partir de
  `Liquidado`) vêm dos dados de cada estado, pelo `e2eId` que eles carregam. O `Cancelado` da prosa
  ficou na descrição, não no desenho.
- **`kt-trace-id-suspend`.** O plano o marca animado. A revisão da triagem o fez estático (acima).
- **`kt-tipo-plataforma`.** O plano propõe "`String!` → `String` (NPE) × `String?` (tratado)". O
  diagrama acrescenta a terceira saída do marco, o adaptador para a biblioteca que não dá para
  anotar.
- **`kt-suspensao`.** Os nomes das threads (`Default-1`, `IO-7`, `Default-2`) são ilustrativos. O
  marco não mostra a chamada JDBC da consulta de status; ele a cita como o caso do
  `withContext(Dispatchers.IO)`.
- **`kt-migracao-gradual`.** O "serviço" e o "controller" Java são ilustrativos. O marco nomeia só as
  folhas (`Money`, `PixKey`).

## Pedidos ao player

Nenhum. Tudo coube no esquema.
