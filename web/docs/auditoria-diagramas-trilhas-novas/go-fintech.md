# Diagramas — `go-fintech`

**Extensão do plano, ordem:** 2 de 2.

Parte da [auditoria dos diagramas nas trilhas novas](../AUDITORIA-diagramas-trilhas-novas.md):
a re-auditoria, a triagem, os ícones, as fontes, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tinha 16 marcos com prosa e 4 diagramas, nos marcos 06, 08, 10 e 12. O retrofit de visuais
a deixou abaixo do mínimo de propósito: o congelamento não criava diagramas
([`auditoria-retrofit/go-fintech.md`](../auditoria-retrofit/go-fintech.md)). Ela já estava na
catraca.

| `cmd/cobertura` | Antes | Depois |
|---|---|---|
| Marcos com diagrama | 4 de 16 | 9 de 16 |
| Diagramas (mínimo 8) | 4 ⚠ | 9 |
| Animados | 2 (50%) | 4 (44%) |
| Ícones | 100% (18/18) | 100% (43/43) |
| Natureza | — | — |
| Catraca | 🔒 | 🔒 |

**Bloco conceitual.** O `course.yaml` tem quatro blocos:

| Bloco | Tema | Marcos |
|---|---|---|
| A | a linguagem a fundo | 01 a 05 |
| B | concorrência idiomática | 06 e 07 |
| C | o serviço de produto | 08 a 11 |
| D | produção | 12 a 16 |

O bloco conceitual é o B: a concorrência é o que mais separa Go de Java na prática. Os dois marcos
do B têm diagrama; o 07 ganhou o seu. Os outros diagramas novos seguem um gatilho:

- **03:** a estrutura do slice;
- **04:** as duas partes de um valor de interface;
- **13:** as três defesas da cadeia de módulos;
- **14:** o modelo G, M e P.

Ficam sem diagrama:

- **01 e 02:** a abertura e os idiomas, catálogos de prática que o código mostra melhor.
- **05:** os erros e o `defer`. A ordem do `defer` é curta e o código a mostra inteira; o
  embrulho de erros é uma regra de API.
- **09:** a persistência. A transação com *rollback* é código, e o par saldo e *outbox* já está
  desenhado no `go-sharding-por-conta` (marco 06).
- **11:** os testes, um catálogo de ferramentas.
- **15:** a estrutura. O ciclo de dependências e as portas e adaptadores já têm diagrama em
  `arquitetura-de-software` (`as-ciclo` e `as-portas-e-adaptadores`).
- **16:** a comparação e o capstone, que integram o que os outros marcos desenharam.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `go-slice-aliasing` | 03 | topologia | **animar** | O compartilhamento depende da ordem: o `append` que cabe e o que realoca |
| `go-nil-tipado` | 04 | topologia | estático | Os dois valores de interface, lidos lado a lado |
| `go-hedge-vazamento` | 07 | sequencia | **animar** | A perdedora só fica presa depois que a vencedora entrega: é ordem |
| `go-cadeia-de-modulos` | 13 | topologia | estático | Estrutura: quem confere o quê, e quando |
| `go-scheduler-gmp` | 14 | topologia | estático | Estrutura: o P entre as goroutines e as threads |

**Revisão da triagem.** Com `go-scheduler-gmp` animado, seriam 5 animados em 9, ou 56%, acima do teto
de 50%. O modelo se lê inteiro num olhar: a fila, a thread, o bloqueio e o roubo. Resultado: 4
animados em 9 (44%), no máximo 1 por marco. Os animados de antes (`go-bff-errgroup` e
`go-fail-open-ou-closed`) continuam.

## Ícones

| Nó ou participante | Ícone | Raciocínio |
|---|---|---|
| os cabeçalhos `a`, `b` e `c`, os arrays, tipo e valor da interface, os resultados da comparação | `memoria` | Estado dentro do processo |
| as goroutines do hedge, M0, M1, G1 parada | `thread` | Regra do plano (§2.1): goroutine é `thread` |
| `res`, as filas locais dos P | `fila` | Um channel e uma fila de prontas |
| checkout | `servico` | Serviço de aplicação |
| `go build` | `job` | Um processo de *build*, que roda e termina |
| `go.sum` | `arquivo` | Arquivo do repositório |
| `proxy.golang.org` | `cache` | A própria prosa o chama de cache das versões publicadas |
| `sum.golang.org` | `banco` | Um log só de acréscimo, consultado |
| repositório original | `plataforma` | Onde o módulo é hospedado |

Os links de conceito são `nil-tipado`, no tipo `*NotFoundError` de `go-nil-tipado`, e
`vazamento-de-goroutine`, na goroutine primária de `go-hedge-vazamento`.

**Natureza.** Não se aplica: a trilha não tem diagramas de estados.

## Fontes

Os números e as regras dos diagramas vêm da prosa dos marcos. O `PROJETO.md` fixa o Go 1.27.
Conferi em 12 dez 2026 no código do Go, *branch* `release-branch.go1.27`:

- **`src/runtime/proc.go`:**
  - o comentário de abertura define G (goroutine), M (thread) e P ("a resource that is required to
    execute Go code");
  - `runqsteal`: "Steal half of elements from local runnable queue of p2".
- **`src/cmd/go/internal/modfetch/fetch.go`:** a conferência contra o `go.sum` ("verifying ...: unknown
  hashes in go.sum", e o `SECURITY ERROR` quando o hash não bate) e o `checkSumDB`, que consulta a
  checksum database.

Ficam com a conferência do marco, sem fonte nesta sessão:

- A regra do `append` e da expressão de três índices, que está na especificação da linguagem. O
  `go.dev` não responde desta sessão: o proxy de rede recusa.
- Os números do hedge (50 ms, as 100 goroutines da reprodução), que são do laboratório do marco.

**`go-slice-aliasing`** (marco 03, "Um slice é três números").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | a é um cabeçalho: ponteiro, len 4 e cap 4, sobre o array | "É um **cabeçalho** de três campos: um ponteiro para um array, o comprimento (`len`) e a capacidade (`cap`" |
| 2 | b := a[:2] copia só os três números: mesma memória, len 2, cap 4 | `b := a[:2] // len 2, cap 4: mesma memória de a` |
| 3 | append(b, 99) cabe na capacidade: escreve em a[2], e a vê [1 2 99 4] | `b = append(b, 99) // cabe na capacidade: escreve em a[2]`; `// [1 2 99 4]`; a anotação vem de "o bug aparece com dado de produção" |
| 4 | c := a[:2:2] fixa o cap em 2: o append além do len precisa realocar | "A expressão de três índices `s[a:b:c]` fixa a capacidade em `c-a`. Um `append` sobre ela além de `b` precisa realocar" |
| 5 | O append em c copia para um array novo: o array de a fica intocado | "aloca um array novo, copia"; "então não escreve no array original" |

**`go-hedge-vazamento`** (marco 07, "Exemplo numa fintech").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O checkout dispara a chamada ao PSP primário numa goroutine | `go chamar(primario)` |
| 2 | O primário não responde em 50 ms: o hedge dispara | "se o primeiro PSP não responde em 50 ms, uma segunda chamada sai para outro" |
| 3 | Uma segunda goroutine chama o PSP secundário | `go chamar(secundario)` |
| 4 | A secundária entrega primeiro e vence: o checkout lê o resultado e volta | "a primeira resposta vence"; `return <-res` |
| 5 | A primária termina e tenta entregar: ninguém lê, e ela fica presa no envio | "a perdedora termina, tenta entregar o resultado, e ninguém mais lê" |

**Diagramas estáticos.** Cada um vem da seção que acompanha:

- `go-nil-tipado`: "O nil tipado: a pegadinha número um", com o `find`;
- `go-cadeia-de-modulos`: "O que você importa";
- `go-scheduler-gmp`: "O scheduler em uma página".

## Divergências

- **`go-slice-aliasing`.** O slice `c := a[:2:2]` não está no código do marco; a prosa descreve a
  expressão de três índices em geral. O exemplo usa o mesmo `a` para mostrar o contraste com `b`. O
  conteúdo do array novo ficou como "(cópia)", sem inventar valores. O passo 1 é o desenho-base, então
  `b`, `c` e o array novo já aparecem nele, e acendem nos passos seguintes.
- **`go-hedge-vazamento`.** A correção (buffer, `context.WithCancel` e o PSP respeitando o `ctx`)
  ficou na descrição, não no desenho, que mostra o código com o defeito. A fonte do player desenha o
  `<-` de Go como uma seta (`←`).
- **`go-scheduler-gmp`.** Os nomes G1 a G4, M0, M1, P0 e P1 são ilustrativos. A chamada de sistema
  bloqueante, em que o P vai para outra M, e a preempção assíncrona ficaram na descrição.
- **`go-cadeia-de-modulos`.** O `govulncheck`, da mesma seção do marco, ficou fora do desenho: ele
  responde a outra pergunta (o seu código chama a função vulnerável?), e a seção seguinte o explica.

## Pedidos ao player

Nenhum. Tudo coube no esquema.
