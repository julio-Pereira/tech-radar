# Auditoria — Diagramas nas 6 trilhas sem visual

Registro do plano "Diagramas nas 6 trilhas sem visual". O plano é autoria de conteúdo dentro do
esquema existente, e o player continua congelado (nota no README).

- **Trilhas:** `redis-em-producao`, `azure-para-backend`, `aws-para-backend`, `kotlin-backend`,
  `terraform-e-iac` e `ia-na-engenharia`. Um PR por trilha, nessa ordem.
- **Organização:** este arquivo guarda o que é comum às seis trilhas. Cada trilha tem o seu
  arquivo, `web/docs/auditoria-diagramas-trilhas-novas/<trilha>.md`, criado no PR da trilha. Ele
  traz a re-auditoria, a triagem, as fontes, as divergências e os pedidos ao player. É o padrão de
  `auditoria-retrofit/`: PRs de trilhas diferentes não tocam o mesmo arquivo e não conflitam
  entre si.
- **Regra das divergências:** o marco vence. Um diagrama que contradiz a prosa é ajustado, ou a
  divergência fica registrada. O marco não é reescrito para caber no diagrama.

## Divergências comuns do plano com o código

- **A base.** O plano cita a `main` em `f48c73a`, mas esse commit é da branch do #249. A base real
  é a `main` em `79a1e5b` (merge do #249, 06/dez/2026).
- **O diagrama ASCII de `ia-na-engenharia/06`.** O plano (§3.2) diz que o marco tem um diagrama em
  ASCII a converter. Não tem: o `cmd/cobertura` já marca 0 diagrama ASCII no catálogo inteiro, e o
  compilador recusaria um (`checkASCIIDiagrams`). O único trecho parecido é um `-->` dentro do
  exemplo de comentário HTML malicioso, na prosa. O diagrama `ia-combinacao-perigosa` continua no
  PR da trilha, como diagrama novo, sem conversão.
- **O reuso entre trilhas.** O plano manda reusar um diagrama que outra trilha já tem, como o
  `dd-fencing-token`. O compilador só resolve, num marco, os diagramas da própria trilha
  (`expandDiagramas` recebe o mapa da trilha). Reusar, então, é **referenciar pela prosa**, que já
  liga as trilhas; o marco ganha outro diagrama só se tiver uma lição própria. Cada caso fica
  registrado no arquivo da trilha.
- **O "bloco conceitual".** O `PLANO-visuais-trilhas` §8 pede diagrama em todo marco do bloco
  conceitual, mas nem o plano nem o `course.yaml` marcam quais marcos são esse bloco. A
  re-auditoria de cada trilha diz quais considerou e por quê.
- **A verificação das fontes de produto.** Desta sessão, `redis.io`, `valkey.io` e
  `learn.microsoft.com` não respondem (o proxy de rede recusa). Onde a documentação oficial tem
  repositório público (o `redis.conf`, o `valkey.conf`, o código-fonte, os docs do Redis no
  GitHub), a conferência foi feita lá, na versão que o marco cita. Cada trilha registra onde
  conferiu e o que não conseguiu conferir.

## As trilhas

| Ordem | Trilha | Marcos | Mínimo (⌈marcos/2⌉) | Proposta do plano |
|---|---|---:|---:|---:|
| 1 | `redis-em-producao` | 13 | 7 | 11 |
| 2 | `azure-para-backend` | 11 | 6 | 10 |
| 3 | `aws-para-backend` | 11 | 6 | 9 |
| 4 | `kotlin-backend` | 9 | 5 | 6 |
| 5 | `terraform-e-iac` | 7 | 4 | 6 |
| 6 | `ia-na-engenharia` | 7 | 4 | 5 |

O que cada PR entregou de fato (diagramas, animados, catraca, `cmd/cobertura` antes e depois)
fica no arquivo da trilha, e não aqui, para que os seis PRs não conflitem neste arquivo.

## Extensão: `java-e-jvm` e `go-fintech`

Fechadas as seis trilhas, só duas do catálogo ficaram abaixo do mínimo, e as duas estavam fora do
plano. O retrofit de visuais as deixou assim porque o congelamento não criava diagramas. O Julio
pediu a mesma rodada para elas (12/dez/2026), com as mesmas regras.

| Ordem | Trilha | Marcos | Mínimo (⌈marcos/2⌉) | Antes |
|---|---|---:|---:|---:|
| 1 | `java-e-jvm` | 11 | 6 | 1 |
| 2 | `go-fintech` | 16 | 8 | 4 |

As duas já estavam na catraca (`cobertura_completa: true`). O plano não tem proposta para elas: a
re-auditoria de cada uma diz quais marcos ganharam diagrama e por quê. Um PR por trilha, nessa
ordem, com o arquivo da trilha nesta pasta. Este arquivo só muda no PR da `java-e-jvm`.
