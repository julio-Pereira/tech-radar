# Auditoria — Retrofit de visuais por trilha

Registro do `PLANO-retrofit-visuais` (ícones, `natureza` e animação seletiva, trilha por trilha),
sem tocar no player: o congelamento de 01/dez/2026 vale durante todo o plano.

- **Base:** `main` em `a548560` (05/dez/2026).
- **Organização:** este arquivo guarda o que é comum (a onda 0 e o resumo final). Cada trilha
  tem o seu, `web/docs/auditoria-retrofit/<trilha>.md`, criado no PR da trilha, com a
  re-auditoria, a triagem, a natureza, as animações, as divergências entre o plano e o código e
  os pedidos ao player. Assim os PRs de trilhas diferentes não se tocam e não conflitam entre si.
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

A catraca é o campo `cobertura_completa: true` no `course.yaml` da trilha, validado por
`aggregator/internal/course/diagrams_catraca.go`. A trilha entra no PR que a completa e não sai.

**Divergência (06/dez/2026).** Até aqui a catraca era uma lista, `trilhasComCoberturaCompleta`,
no próprio `diagrams_catraca.go`. Com um PR por trilha abertos em paralelo, todo merge fazia os
outros conflitarem nessa lista e na seção de cada trilha deste arquivo. A lista virou o campo do
`course.yaml` e as seções viraram arquivos por trilha; a regra não mudou.

- **O que ela barra:** numa trilha com o campo, falha o build:
  - um nó de `topologia` sem `icone`;
  - um participante de `sequencia` sem `icone`;
  - um estado de `estados` sem `natureza`.
- **O que fica de fora:** `fluxo` e `grafico`, cujos nós são atividades e séries.
- **Alcance:** a catraca olha **todos os arquivos** de `diagramas/` da trilha, inclusive as
  camadas de walkthrough.
- **Testes:** `diagrams_catraca_test.go` cobre um caso válido e um inválido por tipo, e uma trilha
  fora da catraca, que não falha.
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

## Pedidos ao player

Casos em que uma trilha pediu algo que o player não faz. Nada disso é implementado durante o
congelamento. Cada trilha registra os seus na seção "Pedidos ao player" do próprio arquivo, em
`auditoria-retrofit/<trilha>.md`, com o diagrama, o que faltou e o contorno usado. O resumo final
os consolida.

## Resumo final

Escrito com as 23 trilhas do plano retrofitadas, em 5 de dezembro de 2026.

Estado das trilhas:

- **PRs:** um por trilha, #221 a #244. As 5 trilhas da onda 1, de domínio regulado
  (`pagamentos-e-liquidacao`, `open-finance-brasil`, `ledger-e-contabilidade`, `credito-e-risco` e
  `go-fintech`), entraram depois da revisão do Julio. O estado de cada PR fica no GitHub. Os números
  abaixo assumem as 23 trilhas como estão nos seus PRs.
- **Orçamento de rotas:** `arquitetura-de-software` segue sendo a rota "marco com diagrama estático".
  Por isso ficou sem animação, e o player dessa rota foi remedido com o sprite de ícones (+1088 B),
  por decisão do Julio. Os detalhes estão na seção da trilha.
- **Na catraca:** 22 trilhas. `arquitetura-eventos` fica fora por decisão do Julio: ESCALADA sem
  natureza até fechar o risco do fin-flow.

Fora do plano ficam as 6 trilhas `aws-para-backend`, `azure-para-backend`, `ia-na-engenharia`,
`kotlin-backend`, `redis-em-producao` e `terraform-e-iac`.

### Animados antes e depois, por tipo

A contagem é das especificações com `animacao` nas 23 trilhas do plano. As camadas de walkthrough não
entram. O "antes" é a `main` no congelamento (merge do #220).

| Tipo | Antes | Depois | Novos |
|---|---|---|---|
| sequencia | 18 | 31 | 13 |
| estados | 8 | 17 | 9 |
| fluxo | 3 | 9 | 6 |
| topologia | 6 | 19 | 13 |
| **Total** | **35** | **76** | **41** |

| Trilha | Antes | Depois |
|---|---|---|
| `pagamentos-e-liquidacao` | 2 | 3 |
| `open-finance-brasil` | 2 | 4 |
| `ledger-e-contabilidade` | 1 | 3 |
| `credito-e-risco` | 0 | 7 |
| `go-fintech` | 0 | 2 |
| `arquitetura-eventos` | 3 | 3 |
| `dados-distribuidos` | 4 | 7 |
| `concorrencia-e-recursos` | 2 | 5 |
| `seguranca-aplicacao` | 2 | 4 |
| `system-design` | 2 | 3 |
| `kubernetes` | 5 | 6 |
| `kafka` | 2 | 5 |
| `spring-boot` | 3 | 5 |
| `observabilidade` | 2 | 3 |
| `conectividade-multicloud` | 2 | 4 |
| `entrega-continua-e-devops` | 2 | 3 |
| `engenharia-de-plataforma` | 0 | 2 |
| `engenharia-de-dados` | 1 | 3 |
| `ml-em-producao` | 0 | 2 |
| `arquitetura-de-software` | 0 | 0 |
| `arquitetura-de-solucoes` | 0 | 1 |
| `java-e-jvm` | 0 | 1 |
| `lideranca-tecnica` | 0 | 0 |

### Candidatos a walkthrough

Ficam só registrados: criar walkthrough é autoria, fora do congelamento.

| Trilha | Candidato | Motivo |
|---|---|---|
| `credito-e-risco` | `cr-ciclo` com `cr-saga`, `cr-buckets` e `cr-estagios` | Contam um contrato da proposta à baixa, com mudança de escala do contrato para a carteira |
| `concorrencia-e-recursos` | `cr-debito-ponta-a-ponta` | O débito atravessa todas as camadas da trilha, e cada uma cobre uma falha: a lição é o caminho inteiro |

### Pedidos ao player

São **10 linhas** na tabela "Pedidos ao player", sobre **6 pedidos distintos**: 5 de ícone e 1 de
comportamento do player.

| Pedido | Trilhas | Contorno |
|---|---|---|
| Ícone de thread, goroutine ou frame | `concorrencia-e-recursos`, `spring-boot`, `java-e-jvm` | `job` |
| Ícone de estado ou objeto em memória | `concorrencia-e-recursos`, `java-e-jvm` | `cache` |
| Ícone de sinal de telemetria | `go-fintech`, `observabilidade` | `arquivo` |
| Ícone de evento ou mensagem | `arquitetura-eventos` | `arquivo` |
| Ícones de conta contábil e de lançamento | `ledger-e-contabilidade` | `banco` e `arquivo` |
| Animar um diagrama de par lado a lado sem acionar a câmera | `spring-boot` | Fica estático |

Antes de qualquer trabalho de player, depois do congelamento, a prioridade sugerida é:

1. thread (3 trilhas);
2. memória (2 trilhas);
3. telemetria (2 trilhas);
4. a câmera em pares, que hoje deixa estáticos diagramas de par em `spring-boot`, `ml-em-producao`,
   `arquitetura-de-software` e `arquitetura-de-solucoes`.
