# Auditoria — Retrofit de visuais por trilha

Registro do `PLANO-retrofit-visuais` (ícones, `natureza` e animação seletiva, trilha por trilha),
sem tocar no player: o congelamento de 01/dez/2026 vale durante todo o plano.

- **Base:** `main` em `a548560` (05/dez/2026).
- **Organização:** uma seção por trilha, na ordem em que os PRs entram. Cada seção registra a
  re-auditoria, a triagem, a natureza, as animações e as divergências entre o plano e o código.
- **Regra das divergências:** onde o plano e o código ou o marco divergem, vale o código ou o
  marco, e a divergência fica registrada aqui.

## 0. Onda 0 — congelamento, catraca e linha de base

### 0.1 Nota de congelamento

**Divergência.** O plano (§2) diz que a nota de congelamento estava só no fim da
`AUDITORIA-player-camera.md` (§8.4). Na verdade, ela já está no README desde o PR #215, no
parágrafo "Player frozen since 01/dez/2026". Neste PR, o parágrafo só ganha o foco atual: o
retrofit trilha por trilha e o destino dos pedidos que o player não atende ("Pedidos ao player",
abaixo).

### 0.2 Catraca

A catraca é a lista `trilhasComCoberturaCompleta` em
`aggregator/internal/course/diagrams_catraca.go`, que começa vazia.

- **O que ela barra:** numa trilha da lista, falha o build:
  - um nó de `topologia` sem `icone`;
  - um participante de `sequencia` sem `icone`;
  - um estado de `estados` sem `natureza`.
- **O que fica de fora:** `fluxo` e `grafico`, cujos nós são atividades e séries.
- **Alcance:** a catraca olha **todos os arquivos** de `diagramas/` da trilha, inclusive as
  camadas de walkthrough.
- **Testes:** `diagrams_catraca_test.go` cobre um caso válido e um inválido por tipo, e uma trilha
  fora da lista, que não falha.
- **Natureza:** isto é validação de conteúdo no compilador, não recurso de player.

O `cmd/cobertura` ganhou duas coisas: a coluna **Natureza** (estados com `natureza` sobre o total
de estados) e a marca 🔒 nas trilhas que estão na catraca.

### 0.3 Linha de base (05/dez/2026, por nó)

**Divergência de medida.** A tabela da §6 do plano conta **arquivos**. Aqui a contagem é **por
nó**, e é essa que vale para a catraca.

Ela também difere da do `cmd/cobertura` num ponto: o relatório olha só os diagramas citados por
um marco ou por um walkthrough, e esta tabela olha todos os arquivos de `diagramas/`, que são os
que a catraca valida.

| Trilha | Arquivos | Ícones (nós com ícone/total) | Natureza (estados com natureza/total) | Animados |
|---|---:|---:|---:|---:|
| `arquitetura-de-software` | 7 | 0/25 | — | 0 |
| `arquitetura-de-solucoes` | 7 | 0/24 | — | 0 |
| `arquitetura-eventos` | 11 | 9/39 | 0/8 | 3 |
| `concorrencia-e-recursos` | 10 | 0/20 | — | 2 |
| `conectividade-multicloud` | 13 | 0/40 | 0/11 | 2 |
| `credito-e-risco` | 17 | 0/12 | 0/20 | 0 |
| `dados-distribuidos` | 14 | 10/37 | — | 4 |
| `engenharia-de-dados` | 7 | 0/9 | 0/7 | 1 |
| `engenharia-de-plataforma` | 6 | 0/19 | 0/6 | 0 |
| `entrega-continua-e-devops` | 7 | 0/19 | 0/5 | 2 |
| `go-fintech` | 4 | 0/18 | — | 0 |
| `java-e-jvm` | 1 | 0/8 | — | 0 |
| `kafka` | 13 | 44/44 | 0/5 | 2 |
| `kubernetes` | 14 | 20/68 | — | 5 |
| `ledger-e-contabilidade` | 6 | 0/14 | 0/4 | 1 |
| `lideranca-tecnica` | 7 | 0/10 | — | 0 |
| `ml-em-producao` | 8 | 0/19 | 0/5 | 0 |
| `observabilidade` | 13 | 24/30 | 4/4 | 2 |
| `open-finance-brasil` | 7 | 14/27 | 3/3 | 2 |
| `pagamentos-e-liquidacao` | 8 | 16/25 | 0/10 | 2 |
| `seguranca-aplicacao` | 10 | 8/25 | 0/5 | 2 |
| `spring-boot` | 16 | 17/38 | 3/3 | 3 |
| `system-design` | 11 | 34/34 | 9/9 | 2 |

**Animados antes do plano, por tipo** (217 diagramas e 7 walkthroughs):

| Tipo | Animados/total |
|---|---|
| `topologia` | 6/82 |
| `sequencia` | 18/41 |
| `estados` | 8/21 |
| `fluxo` | 3/63 |
| `grafico` | 0/10 (fora do escopo) |
| **Total** | **35** |

**Pontos que as ondas 3 e 4 precisam resolver.** O retrofit anterior (PRs #216 a #219) deixou
três casos sem ícone de propósito. A regra do plano (§3) não admite isso, então cada nó desses
recebe um ícone ou vira registro em "Pedidos ao player":

- `spring-boot`: os diagramas de nível de código (proxy, threads, lost-update, versão otimista).
- `observabilidade`: `obs-saltos-de-correlacao`, cujos nós são sinais.
- `kafka`: os 5 estados de `kafka-membro-no-rebalance` ainda estão sem `natureza`.

## `ledger-e-contabilidade` (onda 1, aguarda revisão do Julio)

### Re-auditoria

A trilha tem 6 arquivos, todos citados por marcos, e nenhum walkthrough.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/14) | 100% (14/14) |
| Natureza (`cmd/cobertura`) | 0% (0/4) | 100% (4/4) |
| Animados (citados por marco) | 1 | 3 |

Ficavam sem ícone 14 nós, em três topologias:

- `lg-partida`: 4 nós;
- `lg-conciliacao-vias`: 4 nós;
- `lg-conta-quente`: 6 nós.

Ficavam sem natureza os 4 estados de `lg-holds`.

### Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `lg-partida` | 01 | topologia | estático | Composição de um lançamento: as três pernas e a soma valem juntas, de uma vez |
| `lg-estorno` | 03 | fluxo | **animar** | A cadeia append-only cresce no tempo: original, tentativa de UPDATE negada, estorno, relançamento e estorno de estorno. A ordem é a lição |
| `lg-holds` | 04 | estados | já animado | Confere nos testes da 1.9 |
| `lg-conciliacao-vias` | 08 | topologia | estático | Estrutura: o que se compara com o quê, por dentro e por fora |
| `lg-conciliacao` | 08 | fluxo | **animar** | O caminho tomado é a lição: regra, heurística, e o desfecho em conciliado, timing ou exceção |
| `lg-conta-quente` | 09 | topologia | estático | A lição é a forma (fragmentos somados), não uma mudança no tempo |

Resultado: 2 animações novas, uma no marco 03 e outra no marco 08, cada marco com 1 animado. São
3 animados em 6 arquivos. Os "animar" da triagem são 2 de 6, abaixo de 50%. Nenhum candidato a
walkthrough.

### Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `lg-partida` | D pagador, C recebedor, C tarifas | `banco` | Cada perna cai numa conta, que guarda saldo. **Contorno:** o catálogo não tem "conta contábil" (ver "Pedidos ao player") |
| `lg-partida` | lançamento | `arquivo` | O lançamento é um registro do journal. **Contorno**, idem |
| `lg-conciliacao-vias` | razão, subrazão, saldo materializado | `banco` | As três fontes guardadas que precisam contar a mesma história. Usar `cache` no saldo sugeriria uma cópia descartável, e ele não é |
| `lg-conciliacao-vias` | arquivo do arranjo | `arquivo` | Arquivo externo |
| `lg-conta-quente` | lançamentos de tarifa | `fila` | O fluxo contínuo de escritas que chega e é distribuído entre os fragmentos |
| `lg-conta-quente` | tarifas #1, #2, #3 e saldo lógico | `banco` | Sub-contas e a conta lógica: saldo guardado. A conta lógica se distingue pelo destaque |
| `lg-conta-quente` | consulta de saldo | `cliente` | Quem lê o saldo |

### Natureza

| Estado | Natureza | Raciocínio |
|---|---|---|
| ATIVA | `externo` | A saída depende de um evento de fora do ledger (a captura ou a liberação que o fluxo de autorização manda) ou do relógio. Não é `indeterminado`: nada ficou sem resposta |
| CAPTURADA | `sucesso` | A reserva vira lançamento real |
| LIBERADA | `falha` | A reserva se desfaz sem efeito no razão. O glifo `est-desfeito` diz isso |
| EXPIRADA | `falha` | Idem, porque o prazo passou |

**Ponto de revisão.** LIBERADA e EXPIRADA são desfechos normais, não erros, mas o build exige
que todo terminal seja `sucesso` ou `falha`. Escolhi `falha` porque nos dois casos a reserva **se
desfaz**: é a mesma leitura do glifo e da perspectiva usada em `pagamentos-e-liquidacao`. Nenhuma
regra foi relaxada.

### Animações e fontes

**`lg-estorno`** (marco 03). Fontes: as seções "Trilha de auditoria por lançamento" e "Estorno de
estorno" do marco, e a `descricao` do diagrama.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O lançamento L1 foi gravado com a tarifa errada | `descricao`: "O lançamento original, com a tarifa errada" |
| 2 | Corrigir L1 no lugar não existe: o banco nega UPDATE e DELETE à aplicação | `descricao`: "o banco recusa UPDATE e DELETE do papel da aplicação" |
| 3 | A correção é L2, o estorno: o lançamento inverso exato, com referência a L1 | "a referência explícita ao lançamento original" |
| 4 | Depois vem L3, o relançamento com a tarifa correta | `descricao`: "depois vem o relançamento correto" |
| 5 | Outro caso: se o estorno foi engano, L4 o desfaz, referenciando L2 | "o estorno foi feito por engano [...] cada um referenciando explicitamente o anterior" |
| 5 (anotação) | cada elo guarda quem, quando e por quê | "quem [...] iniciou a operação, quando foi registrado, por que" |

**`lg-conciliacao`** (marco 08). Fontes: as seções "Tolerâncias", "Diferenças de timing × erros
reais", "Fila de exceções, aging e dono" e "Automação progressiva" do marco.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O razão e o arquivo externo entram juntos na conciliação | `descricao` |
| 2 | Regras determinísticas primeiro: chave exata e tolerância explícita | "começa com regras determinísticas (chave exata, tolerância explícita)" |
| 3 | O que casa está conciliado; reprocessar o mesmo arquivo não duplica nada | `descricao`: "reprocessar o mesmo arquivo não duplica nada" |
| 4 | O resto vai para heurísticas, sempre revisadas por humano | "heurísticas [...] para o resto, sempre revisadas por humano" |
| 5 | Divergência de timing: a linha que falta hoje aparece no arquivo de amanhã | "a linha que falta hoje aparece no arquivo de amanhã" |
| 6 | Erro real não se resolve com tempo: vai à fila de exceções, com aging e dono | "Um erro real [...] não se resolve com tempo" e "fila de exceções, cada uma com idade [...] e um dono" |

Nenhum dos dois diagramas tem `indicadores` ou `foco`.

### Pedidos ao player

- **`lg-partida`:** falta um ícone de **conta contábil** e outro de **lançamento**. Os nós são
  pernas e um lançamento, não componentes. Contorno: `banco` nas contas e `arquivo` no
  lançamento, que leem razoavelmente bem. Um ícone novo no sprite é recurso de player, e fica
  para quando o congelamento for revisto.

## Pedidos ao player

Casos em que uma trilha pediu algo que o player não faz. Nada aqui é implementado durante o
congelamento. Para cada caso: o diagrama, o que faltou e o contorno usado.

| Trilha | Diagrama | O que faltou | Contorno |
|---|---|---|---|
| `ledger-e-contabilidade` | `lg-partida` | Ícones de conta contábil e de lançamento | `banco` e `arquivo` |

## Resumo final

A preencher quando as 23 trilhas estiverem na catraca, com três partes:

- os animados antes e depois, por tipo;
- os candidatos a walkthrough, com o motivo de cada um;
- o total de "Pedidos ao player".
