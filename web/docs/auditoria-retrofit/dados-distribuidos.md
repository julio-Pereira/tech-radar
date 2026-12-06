# Retrofit de visuais — `dados-distribuidos`

**Onda:** 2.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 14 arquivos: 13 diagramas citados por marcos e a camada `dd-wt-2pc` do walkthrough
`dd-2pc-em-duvida`.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 27% (10/37) | 100% (37/37) |
| Natureza (`cmd/cobertura`) | — | — |
| Animados (citados por marco) | 4 | 7 |

Divergências do plano com o código:

- **Nenhum diagrama `estados`.** A trilha não tem natureza a preencher; a coluna fica "—".
- **Os ícones que já existiam estavam em `dd-2pc` (4) e na camada `dd-wt-2pc` (6).** Ficavam sem
  ícone 27 nós, em 7 diagramas: `dd-anel-dynamo` (7), `dd-fencing-token` (4),
  `dd-ordem-do-ledger` (3), `dd-replicacao` (4), `dd-serializable` (3), `dd-stampede` (3) e
  `dd-write-skew` (3).
- **Os 5 fluxos (`dd-btree`, `dd-lsm`, `dd-chave-de-shard`, `dd-expand-contract`, `dd-pitr`)
  ficam fora da catraca**, como em toda trilha. Só `dd-expand-contract` já era animado.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `dd-ordem-do-ledger` | 01 | sequencia | estático | Três mensagens; a lição é a comparação das duas ordens, que cabe numa leitura |
| `dd-replicacao` | 02 | topologia | **animar** | O tempo é a lição: confirma antes, WAL depois, e a leitura chega na réplica que ainda não aplicou |
| `dd-chave-de-shard` | 03 | fluxo | estático | Árvore de decisão: estrutura |
| `dd-write-skew` | 04 | sequencia | **animar** | O entrelaçamento das duas sessões é o que esconde a anomalia; passo a passo, as duas leem zero antes de qualquer commit |
| `dd-serializable` | 04 | sequencia | estático | Lê-se contra o `dd-write-skew` animado, no mesmo marco; animar os dois repetiria o mesmo ritmo |
| `dd-btree` | 05 | fluxo | estático | Estrutura de dados |
| `dd-lsm` | 05 | fluxo | estático | Estrutura de dados |
| `dd-2pc` | 08 | sequencia | já animado | Confere |
| `dd-stampede` | 09 | sequencia | já animado | Confere |
| `dd-fencing-token` | 10 | sequencia | já animado | Confere |
| `dd-expand-contract` | 11 | fluxo | já animado | Confere |
| `dd-pitr` | 12 | fluxo | estático | Sequência de restauração descrita no texto; o desenho é o mapa |
| `dd-anel-dynamo` | 18 | topologia | **animar** | O quórum só se vê quando escrita e leitura aparecem em momentos diferentes e se cruzam num nó |
| `dd-wt-2pc` | — | topologia | já animado (walkthrough) | Camada de `dd-2pc-em-duvida` |

Resultado: 3 animações novas, nos marcos 02, 04 e 18, cada marco com 1 animado. São 3 "animar" em
14 arquivos (21%), abaixo do teto de 50%. Nenhum candidato novo a walkthrough: o 2PC já tem o seu.

## Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `dd-anel-dynamo` | nós 1 a 6 | `banco` | Cada nó do anel guarda dados |
| `dd-anel-dynamo` | chave K | `arquivo` | O item replicado: um objeto, não um componente. É o único nó `arquivo` do diagrama, e o papel externo o separa dos nós |
| `dd-fencing-token` | processos A e B | `servico` | Processos da aplicação |
| `dd-fencing-token` | lock (Redis) | `cache` | O lock vive no Redis; o ícone de cache é o do Redis no resto do curso |
| `dd-fencing-token` | storage | `banco` | Onde a escrita acontece e o token é conferido |
| `dd-ordem-do-ledger` | pix-gateway | `servico` | Serviço interno |
| `dd-ordem-do-ledger` | PSP | `instituicao` | Instituição de fora, com o seu próprio relógio |
| `dd-ordem-do-ledger` | fin-store (ledger) | `banco` | Atribui a sequência no commit |
| `dd-replicacao` | cliente | `cliente` | Quem paga e lê o saldo |
| `dd-replicacao` | leader, réplica síncrona, réplica assíncrona | `banco` | Três instâncias do Postgres; o papel e o rótulo as distinguem |
| `dd-serializable`, `dd-write-skew` | sessões A e B | `servico` | Cada sessão é uma requisição da aplicação |
| `dd-serializable`, `dd-write-skew` | Postgres | `banco` | O banco |
| `dd-stampede` | 200 requisições | `cliente` | Quem lê, de fora do cache |
| `dd-stampede` | cache | `cache` | O cache |
| `dd-stampede` | banco | `banco` | O banco |

Larguras depois dos ícones, todas abaixo de 1100 px: nenhum aviso de largura no build.

## Animações e fontes

**`dd-replicacao`** (marco 02). Fontes: as seções de semi-síncrono, lag e read-your-writes do marco,
e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | Um leader, uma réplica síncrona e uma assíncrona servem o saldo | O desenho-base |
| 2 | O cliente paga, e o leader recebe a escrita | `descricao`: "O leader aceita a escrita do pagamento" |
| 3 | O leader só responde commitado depois que a réplica síncrona confirma | "Semi-síncrono [...]: uma réplica confirma (qualquer uma)" e `ANY 1 (...)` |
| 4 | A réplica assíncrona recebe o WAL depois e, sob carga, atrasa segundos | "as demais seguem assíncronas" e "Sob carga de escrita [...] sobe para segundos" |
| 5 | A leitura do saldo cai na assíncrona atrasada e devolve o saldo velho | "O cliente paga, é redirecionado para o extrato, a leitura vai [...]" |
| 5 (anotação) | read-your-writes quebrado | "**Read-your-writes quebrado.**" |

A fonte primária do modo semi-síncrono é a documentação do Postgres para
`synchronous_standby_names`, já nas fontes da trilha:
<https://www.postgresql.org/docs/current/runtime-config-replication.html>.

**`dd-write-skew`** (marco 04). Fontes: o exemplo das duas transferências de R$ 6.000 do marco e a
`descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A sessão A soma o uso do grupo e lê zero | `descricao`: "Cada sessão soma o uso do grupo e lê zero" |
| 2 | A sessão B soma o mesmo grupo e também lê zero | Idem |
| 3 | A insere os 6.000 e faz commit sem erro | "As duas fazem commit sem erro" |
| 4 | B insere outra linha e faz commit: o grupo usou 12.000 num limite de 10.000 | "R$ 12.000 de um limite de R$ 10.000" |

Fonte primária: "Transaction Isolation" da documentação do Postgres, já nas fontes da trilha.

**`dd-anel-dynamo`** (marco 18). Fontes: as seções "Linhagem Dynamo" e "Quórum: `R + W > N`" do
marco.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | Os seis nós formam um anel, cada um dono de uma faixa da chave | "um **anel** de hash consistente [...], cada nó responsável por uma faixa" |
| 2 | A chave K é replicada nos três nós seguintes do anel: N = 3 | `descricao`: "A chave K é replicada nos três nós seguintes do anel, com N igual a 3" |
| 3 | A escrita termina quando W = 2 réplicas confirmam | "uma escrita confirmada por `W` réplicas" |
| 4 | A leitura consulta R = 2 réplicas; R + W > N garante a sobreposição | "uma leitura consultando `R` réplicas garantem sobreposição [...] sempre que `R + W > N`" |
| 4 (anotação) | o nó 3 está nas duas: a leitura vê a escrita | "a leitura vê a escrita mais recente" |

Fonte primária: o paper *Dynamo* (DeCandia et al., SOSP 2007), citado no marco:
<https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf>. As réplicas que a escrita
e a leitura consultam no desenho (nós 2 e 3; nós 3 e 4) são uma escolha ilustrativa, e o texto não
afirma quais réplicas respondem.

Nenhum dos três diagramas tem `indicadores` ou `foco`.

## Pedidos ao player

Nenhum.
