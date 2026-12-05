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

## `go-fintech` (onda 1, aguarda revisão do Julio)

### Re-auditoria

A trilha tem 4 arquivos, todos citados por marcos, e nenhum walkthrough. Já estava abaixo do
mínimo de diagramas (4 contra 8), mas criar diagramas é autoria e fica fora deste plano.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/18) | 100% (18/18) |
| Natureza | — (nenhum `estados`) | — |
| Animados (citados por marco) | 0 | 2 |

### Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `go-sharding-por-conta` | 06 | topologia | estático | A lição é a forma: uma conta, um worker |
| `go-bff-errgroup` | 08 | sequencia | **animar** | A lição está na ordem: as três chamadas saem em paralelo, o erro do KYC cancela as outras, e o erro volta ao app |
| `go-fail-open-ou-closed` | 10 | fluxo | **animar** | O caminho tomado é a lição: score, timeout, e a escolha entre fail-open e fail-closed |
| `go-observabilidade` | 12 | topologia | estático | Estrutura: o context propagado e os três sinais emitidos |

Resultado: 2 animações novas, uma no marco 08 e outra no marco 10. São 2 de 4 diagramas: 50%, no
limite, sem passar dele. Nenhum candidato a walkthrough.

### Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `go-bff-errgroup` | app | `cliente` | Quem pede a home |
| `go-bff-errgroup` | payments-bff | `gateway` | O BFF é a borda do app |
| `go-bff-errgroup` | payments-api, KYC, cotação | `servico` | Serviços chamados. A cotação é de fora, e quem diz isso é o papel `externo` |
| `go-observabilidade` | payments-bff | `gateway` | Idem |
| `go-observabilidade` | payments-api, fraud-check | `servico` | Serviços |
| `go-observabilidade` | stdout JSON, /metrics, spans | `arquivo` | **Contorno:** os três nós são sinais emitidos, e o catálogo não tem ícone de sinal de telemetria (ver "Pedidos ao player"). `arquivo` lê como "registro emitido", o que serve aos logs e, com folga, aos outros dois |
| `go-sharding-por-conta` | CSV de 100 mil tx | `arquivo` | Arquivo de entrada |
| `go-sharding-por-conta` | fnv32(conta) % 3 | `servico` | O roteador, código no processo |
| `go-sharding-por-conta` | w0, w1, w2 | `job` | Goroutines que consomem a própria fila em lote |
| `go-sharding-por-conta` | saldo + outbox | `banco` | Onde saldo e evento são gravados na mesma transação |
| `go-sharding-por-conta` | débitos = créditos? | `job` | A reconciliação no fim do lote |

**Largura.** Com o ícone, `go-sharding-por-conta` chegaria a 1131 px. "worker 0 · contas A, D"
virou "w0 · contas A, D", e o mesmo nos outros dois workers. O diagrama ficou com 955 px. A prosa
continua dizendo "worker".

### Animações e fontes

**`go-bff-errgroup`** (marco 08). Todas as legendas saem da `descricao`:

- "pede a home ao payments-bff";
- "dispara as três em paralelo com errgroup, todas com o mesmo context";
- a anotação, "que carrega o deadline da requisição";
- "o serviço de KYC falha, o context é cancelado";
- "as chamadas ainda em curso são interrompidas";
- "RFC 7807, um contrato estável e auditável".

**`go-fail-open-ou-closed`** (marco 10). Todas as legendas saem da `descricao`:

- "por gRPC e com o deadline do context";
- "risco baixo aprova, risco alto recusa";
- "não responde dentro do prazo";
- "fail-open [...] aprovada e revisada depois, priorizando disponibilidade";
- "fail-closed [...] recusada, priorizando segurança";
- a anotação, "registrada e auditada".

Nenhum dos dois diagramas tem `indicadores` ou `foco`.

### Pedidos ao player

- **`go-observabilidade`:** falta um ícone de **sinal de telemetria** (log, métrica, trace). O
  contorno foi `arquivo`. O mesmo pedido vai servir a `obs-saltos-de-correlacao`, na onda 3.

## Pedidos ao player

Casos em que uma trilha pediu algo que o player não faz. Nada aqui é implementado durante o
congelamento. Para cada caso: o diagrama, o que faltou e o contorno usado.

| Trilha | Diagrama | O que faltou | Contorno |
|---|---|---|---|
| `go-fintech` | `go-observabilidade` | Ícone de sinal de telemetria (log, métrica, trace) | `arquivo` |

## Resumo final

A preencher quando as 23 trilhas estiverem na catraca, com três partes:

- os animados antes e depois, por tipo;
- os candidatos a walkthrough, com o motivo de cada um;
- o total de "Pedidos ao player".
