# Diagramas — `java-e-jvm`

**Extensão do plano, ordem:** 1 de 2.

Parte da [auditoria dos diagramas nas trilhas novas](../AUDITORIA-diagramas-trilhas-novas.md):
a re-auditoria, a triagem, os ícones, as fontes, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tinha 11 marcos com prosa e 1 diagrama, `jj-pilha-e-heap`, no marco 08. O retrofit de
visuais a deixou abaixo do mínimo de propósito: o congelamento não criava diagramas
([`auditoria-retrofit/java-e-jvm.md`](../auditoria-retrofit/java-e-jvm.md)). Ela já estava na
catraca.

| `cmd/cobertura` | Antes | Depois |
|---|---|---|
| Marcos com diagrama | 1 de 11 | 6 de 11 |
| Diagramas (mínimo 6) | 1 ⚠ | 7 |
| Animados | 1 (100%) | 3 (43%) |
| Ícones | 100% (8/8) | 100% (31/31) |
| Natureza | — | 100% (4/4) |
| Catraca | 🔒 | 🔒 |

**Bloco conceitual.** O `course.yaml` tem três blocos:

| Bloco | Tema | Marcos |
|---|---|---|
| A | a linguagem a fundo | 01 a 07 |
| B | a JVM | 08 a 10 |
| C | integrar | 11 |

O bloco conceitual é o B: memória, JIT e diagnóstico são o que a trilha ensina além da linguagem.
Todos os marcos do B têm diagrama; o 08 ganhou o segundo. No bloco A, ganharam diagrama os marcos
que têm um mecanismo por trás da sintaxe:

- o `HashMap` no 03;
- a ordem vertical do *stream* no 06;
- o fechamento dos recursos no 07.

Ficam sem diagrama:

- **01:** um mapa de versões; a tabela é a figura certa.
- **02:** o contrato de `equals` e `hashCode`, que o código mostra melhor.
- **04:** *erasure* e PECS, regras de tipo sem movimento nem estrutura.
- **05:** os tipos algébricos, que o `switch` sobre o `sealed` mostra em código. A máquina de
  estados de um `sealed` já tem diagrama em `kotlin-backend/03` (`kt-estados-sealed`).
- **11:** entrevista e capstone, que integram o que os outros marcos desenharam.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `jj-hashmap-get` | 03 | fluxo | estático | O caminho da chave até o *bucket*, e os dois destinos de um hash constante, lidos lado a lado |
| `jj-stream-vertical` | 06 | sequencia | **animar** | A ordem vertical e o curto-circuito só aparecem elemento a elemento |
| `jj-try-with-resources` | 07 | sequencia | **animar** | A ordem inversa do fechamento e a supressão são a lição |
| `jj-memoria-no-conteiner` | 08 | topologia | estático | Estrutura: o que cabe no limite do contêiner, e as duas saídas |
| `jj-camadas-do-jit` | 09 | estados | estático | O ciclo inteiro, com a desotimização de volta, cabe num olhar |
| `jj-vazamento-ate-a-raiz` | 10 | topologia | estático | A cadeia de referências é espacial: da raiz até o `value` |

**Revisão da triagem.** Com `jj-camadas-do-jit` animado, seriam 4 animados em 7, ou 57%, acima do
teto de 50%. O ciclo de 4 estados se lê inteiro sem passos, como o `kt-estados-sealed`. Resultado: 3
animados em 7 (43%), no máximo 1 por marco. O `jj-pilha-e-heap` continua animado.

## Ícones

| Nó ou participante | Ícone | Raciocínio |
|---|---|---|
| fonte do *stream*, metaspace, heap, *code cache*, GC e nativo, memória direta, Thread OopStorage, ThreadLocalMap, a entrada e o `value` | `memoria` | Estado dentro do processo |
| `peek`, `filter`, `map`, `findFirst`, quem chamou | `servico` | Código que processa; nenhum ícone de etapa de *pipeline* no catálogo, e `job` sugere agendamento |
| corpo do `try`, pilhas das threads, `pool-1-thread-3` | `thread` | Regra do plano (§2.1): thread é `thread` |
| `Recurso("arquivo")`, `Incidentes.atender(int)` | `arquivo` | Um arquivo; e o código-fonte onde a alocação acontece, como `Money` em `kotlin-backend` |
| `Recurso("conexao")` | `banco` | A conexão é com um banco |
| `OutOfMemoryError` | `telemetria` | A falha que a JVM escreve no log: um sinal |
| OOMKilled | `plataforma` | Quem mata é o kernel, a plataforma onde o processo roda |

O link de conceito é `oomkilled`, no nó do OOMKilled de `jj-memoria-no-conteiner`. Os conceitos
`cds` e `jfr` não têm nó nos diagramas.

**Natureza.** Os níveis 0 e 3 são `neutro`. O nível 4 é `sucesso`: é onde o método fica em regime.
Desotimizado é `falha`: a aposta do perfil falhou.

## Fontes

Os números e as regras dos diagramas vêm da prosa dos marcos, que já registra como foram medidos
(JMH no `pix-core`, `-XX:+PrintFlagsFinal`, NMT, JFR). Conferi em 12 dez 2026 no código do JDK 25
(`openjdk/jdk`, *tag* `jdk-25+36`):

- **`java/util/HashMap.java`:**
  - `DEFAULT_INITIAL_CAPACITY = 1 << 4`, `DEFAULT_LOAD_FACTOR = 0.75f`;
  - `TREEIFY_THRESHOLD = 8`, `UNTREEIFY_THRESHOLD = 6` e `MIN_TREEIFY_CAPACITY = 64`;
  - o `hash()` com `(h = key.hashCode()) ^ (h >>> 16)`.
- **`compiler/compilationPolicy.hpp`:** os níveis 0 (interpretador), 1 a 3 (C1; o 3 com perfil
  completo) e 4 (C2 guiado pelo perfil). A execução começa no 0.
- **`java/util/stream/package-info.java`:** as operações *short-circuiting* e o *pipeline*
  executado numa passada só.
- **`java/lang/Throwable.java`** (javadoc de `addSuppressed`): no *try-with-resources*, quando o
  bloco lança e o fechamento também lança, a exceção do fechamento fica suprimida pela do bloco.

Ficam com a conferência do marco, sem fonte nesta sessão:

- A ordem inversa do fechamento, que está na JLS §14.20.3. O `docs.oracle.com` não responde desta
  sessão: o proxy de rede recusa.
- As medições:
  - os ~8 ns, ~200 ns e ~74.000 ns do `get`;
  - a saída `p:a p:bb -> BB`;
  - o caso de 256 MiB com OOMKilled;
  - a cadeia do `OldObjectSample`.

  São do laboratório de cada marco.

**`jj-stream-vertical`** (marco 06, "A ordem é vertical").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O "a" sai da fonte e passa pelo peek, que imprime p:a | "O `"a"` passa pelo `peek`" |
| 2 | O filter barra o "a": o próximo elemento só começa agora | "é barrado no `filter`"; "Cada elemento atravessa o *pipeline* inteiro antes do próximo começar" |
| 3 | O "bb" passa pelo peek, pelo filter e pelo map, um elemento de cada vez | "o `"bb"` passa pelo `peek`, pelo `filter`, pelo `map`" |
| 4 | O findFirst recebe "BB": a saída é p:a p:bb -> BB | "a saída é `p:a p:bb -> BB`" |
| 5 | Curto-circuito: com a resposta, o findFirst para, e ccc e dddd nem são lidos | "Os dois últimos elementos nem são lidos. É o **curto-circuito**" |

**`jj-try-with-resources`** (marco 07, "*try-with-resources* e as exceções suprimidas").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O try abre a conexão e depois o arquivo | `try (var a = new Recurso("conexao"); var b = new Recurso("arquivo"))` |
| 2 | O corpo lança: erro no corpo | `throw new RuntimeException("erro no corpo")` |
| 3 | Fecha na ordem inversa: o arquivo primeiro; o close() falha, e a falha fica suprimida | "**na ordem inversa da abertura**"; `// fecha arquivo, fecha conexao`; `// suprimida: falha ao fechar arquivo` |
| 4 | Depois a conexão: o close() também falha, e também fica suprimida | `// suprimida: falha ao fechar conexao` |
| 5 | Propaga a exceção do corpo, com as duas falhas em getSuppressed() | "a exceção do corpo é a que propaga"; "`getSuppressed()` guarda as duas" |

**Diagramas estáticos.** Cada um vem da seção que acompanha:

- `jj-hashmap-get`: "O `HashMap` por dentro", com a tabela do JMH;
- `jj-memoria-no-conteiner`: "O que conta no limite do contêiner" e "`OOMKilled` não é
  `OutOfMemoryError`", com o caso reproduzido;
- `jj-camadas-do-jit`: "Do bytecode ao código de máquina";
- `jj-vazamento-ate-a-raiz`: "O vazamento até a raiz", com a *fixture* do `ThreadLocal`.

## Divergências

- **`jj-hashmap-get`.** O *resize* (16 para 32 *buckets* ao passar de 12 entradas) ficou na
  descrição, não no desenho: com ele, o diagrama passava de 4 colunas e do teto de largura.
- **`jj-memoria-no-conteiner`.** A primeira versão passou do teto de largura (1490 px), porque tinha
  rótulos nas setas horizontais ("região esgota", "a soma passa do limite"). Os rótulos saíram e o
  sentido ficou na descrição; o diagrama coube. O topologia não tem estilo `falha` de aresta.
- **`jj-vazamento-ate-a-raiz`.** O nome da thread (`pool-1-thread-3`) é o da *fixture* do marco. O
  rótulo "value: o contexto" resume o "contexto de cada requisição" da prosa.
- **`jj-camadas-do-jit`.** Os níveis 1 e 2 do C1 e o OSR ficaram na descrição. O desenho segue o
  caminho que o marco descreve (0, 3, 4) e o `-XX:+PrintCompilation` mostra.

## Pedidos ao player

Nenhum. Tudo coube no esquema. O contorno de `servico` nas etapas do *stream* fica registrado acima:
se outra trilha precisar de um ícone de etapa de *pipeline*, vale o pedido.
