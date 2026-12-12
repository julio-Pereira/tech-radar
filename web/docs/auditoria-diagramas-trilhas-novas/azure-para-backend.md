# Diagramas — `azure-para-backend`

**Ordem:** 2 de 6.

Parte da [auditoria dos diagramas nas trilhas novas](../AUDITORIA-diagramas-trilhas-novas.md):
a re-auditoria, a triagem, os ícones, as fontes, as divergências e os pedidos ao player desta
trilha.

**Revisão do Julio: feita antes do merge do #251 (07 dez 2026).** É a trilha do stack do
Julio, e o plano pede a revisão dele. Ele a fez e mergeou o PR; a revisão não ficou registrada
como *review* no GitHub, e o registro é este.

## Re-auditoria

A trilha tinha 11 marcos com prosa e nenhum diagrama. O `cmd/cobertura` não marcava sinal de
gatilho em nenhum deles, porque a prosa usa tabelas e listas, não setas nem blocos de
configuração. A leitura mostra os gatilhos: a árvore de escopos e a rede são estruturas; o DNS
do Private Endpoint, o peek-lock, o replay do Durable e o failover do Postgres são ordem.

| `cmd/cobertura` | Antes | Depois |
|---|---|---|
| Marcos com diagrama | 0 de 11 | 10 de 11 |
| Diagramas (mínimo 6) | 0 ⚠ | 10 |
| Animados | 0 | 5 (50%) |
| Ícones | — | 100% (47/47) |
| Natureza | — | — (sem diagrama de estados) |
| Catraca | não | 🔒 `cobertura_completa: true` |

**Bloco conceitual.** O `course.yaml` tem quatro blocos: A, "fundação", de 01 a 03; B, "onde o
código roda", de 04 a 06; C, "dados e chaves", 07 e 08; D, "operar", de 09 a 11. Considerei
bloco conceitual os blocos A a C e os marcos 09 e 10, porque cada um ensina um mecanismo do
Azure. Todos têm diagrama.

O marco 11, de FinOps e capstone, fica sem diagrama: os vetores de custo, os custos escondidos e
as formas de comprar são tabelas, e o capstone é uma lista de entregas.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `az-escopos` | 01 | topologia | estático | Uma estrutura: a árvore e a herança |
| `az-controle-e-dados` | 02 | sequencia | estático | O 403 e o 200 lidos lado a lado são a lição; o plano o marca estático |
| `az-private-endpoint-dns` | 03 | sequencia | **animar** | O caminho que a resolução toma é a lição |
| `az-computacao-decisao` | 04 | fluxo | estático | Uma decisão, sem tempo |
| `az-peek-lock` | 05 | sequencia | **animar** | Lock, expiração, reentrega e DLQ: a ordem é a lição |
| `az-durable-replay` | 06 | sequencia | **animar** | O replay a cada passo só aparece passo a passo |
| `az-postgres-ha` | 07 | sequencia | **animar** | O failover e a reconexão do pool são uma sequência |
| `az-envelope-key-vault` | 08 | sequencia | estático | Um protocolo curto, lido inteiro; o plano o marca estático |
| `az-diagnostic-settings` | 09 | topologia | estático | Para onde cada sinal vai; não há tempo |
| `az-zonas-e-regiao` | 10 | topologia | **animar** | A zona cai, e o zone-redundant absorve: uma transição |

Resultado: 5 animados em 10, exatamente 50%. O teto do plano é "mais de 50%", então a triagem não
precisou ser revista. Há no máximo 1 animado por marco.

## Ícones

| Nó ou participante | Ícone | Raciocínio |
|---|---|---|
| management group raiz, MG plataforma, MG producao, assinaturas (conectividade, pix-gateway prod), resource group | `plataforma` | Regra do plano (§2.1) e do README: conta de nuvem, assinatura e management group são `plataforma`, nunca `conta` |
| tenant Entra ID, Entra ID, Policy e papéis, Key Vault | `identidade` | Diretório, política, papel e KMS/HSM (catálogo do README) |
| ARM (controle), diagnostic setting, South Central US | `plataforma` | Plano de controle e configuração da plataforma; a região é plataforma |
| pix-gateway, ledger-core, orquestrador, atividades, réplicas, OTel Collector, Application Insights, spoke sem vínculo | `servico` | Serviços e funções de aplicação |
| PgBouncer :6432, Front Door | `gateway` | Proxy de conexão e borda |
| Azure DNS, zona privatelink | `rede` | DNS |
| fila do Service Bus, DLQ da fila, fila do Service Bus (escopo) | `fila` | Fila |
| cosmos-ledger, Postgres, standby, histórico, Log Analytics | `banco` | Armazenamento |
| storage (dados), storage | `arquivo` | Objetos (blob, arquivo de conciliação) |
| Activity Log (90 d) | `telemetria` | Um sinal, não quem o guarda |
| Owner da assinatura | `pessoa` | Uma pessoa com papel |

## Animações e fontes

Fontes de produto: o marco cita a documentação da Microsoft "conferida em 12 nov 2026", sem
versão; a documentação do Azure não tem versão, e a data é a referência. `learn.microsoft.com` não
respondeu desta sessão. Conferi no repositório público da documentação (`MicrosoftDocs/azure-docs`,
ramo `main`, 07 dez 2026):

- `service-bus-messaging/message-transfers-locks-settlement.md`: o lock padrão é de 1 minuto, e o
  máximo, de 5;
- `service-bus-messaging/service-bus-dead-letter-queues.md`: o `MaxDeliveryCount` padrão é 10,
  cada lock expirado ou abandonado soma 1, e a mensagem vai para a DLQ ao passar do limite;
- `private-link/private-endpoint-dns.md`: o CNAME público para o nome `privatelink`, e a zona
  `privatelink.documents.azure.com` do Cosmos DB para NoSQL;
- `durable-task/common/durable-task-code-constraints.md`: o orquestrador é reexecutado (replay) e
  precisa ser determinístico;
- `storage/common/customer-managed-keys-overview.md`: com a chave desligada, as operações no
  storage falham com 403.

Não consegui conferir nesta sessão, e ficam com a conferência do próprio marco (12 nov 2026): o
failover do Postgres com HA zone-redundant (60 a 120 s), o par Brazil South → South Central US, o
`listkeys` do Owner e o comportamento do Front Door. Os caminhos desses documentos no repositório
mudaram, e o site não respondeu.

**`az-private-endpoint-dns`** (marco 03, "O DNS do Private Endpoint").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O nome do serviço não muda: ele tem um CNAME para o nome privatelink | "O nome do serviço não muda. `cosmos-ledger.documents.azure.com` tem um **CNAME**" |
| 2 | Da VNet vinculada à zona privada, o nome resolve para o IP privado do Private Endpoint | "de uma VNet **vinculada** à ***Private DNS zone*** [...] resolve para o IP privado" |
| 3 | A conexão vai pelo IP privado | Idem |
| 4 | Do spoke só com peering, sem vínculo, o mesmo nome resolve para o IP público | "**O vínculo é por VNet, e o *peering* não o compartilha**" e "de qualquer outro lugar, resolve para o IP público" |

**`az-peek-lock`** (marco 05, "Service Bus").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O comando de liquidação entra na fila do Service Bus | "o comando 'liquide este Pix' vai por **fila do Service Bus**" |
| 2 | O ledger-core recebe em peek-lock: a mensagem fica travada, por 1 minuto por padrão | "o *lock* padrão é de **1 minuto**" |
| 3 | Processada dentro do lock, ela é completada e sai da fila | "processa e a **completa**" |
| 4 | Outra mensagem: o consumidor cai antes de completar | "Se não completar dentro do *lock*, ela volta para a fila" |
| 5 | O lock expira, a mensagem volta e a contagem de entregas sobe | "Cada entrega soma 1 no `delivery count`" |
| 6 | Na décima entrega, ela vai para a DLQ e espera reprocessamento | "No `MaxDeliveryCount` (padrão **10**), a mensagem vai para a **DLQ**" |

**`az-durable-replay`** (marco 06, "Durable Functions").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O orquestrador agenda a atividade de débito e dorme | "o **orquestrador** chama **atividades**, espera eventos" |
| 2 | O resultado vai para o histórico, e o orquestrador é reexecutado do início | "o orquestrador é **reexecutado do início** (*replay*) a cada passo, com o histórico" |
| 3 | No replay, o débito não roda de novo: o histórico devolve o resultado | Idem; "com o histórico do que já aconteceu" |
| 4 | Ele agenda o crédito e, com o resultado, é reexecutado do início outra vez | "a cada passo" |
| 5 | Um relógio lido direto dá outro valor no replay: o orquestrador precisa ser determinístico | "nada de relógio direto (`time.Now()`, `Instant.now()`): use o do contexto" |

**`az-postgres-ha`** (marco 07, "Postgres Flexible Server").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O commit passa pelo PgBouncer e é confirmado com a standby síncrona, em outra zona | "uma ***standby*** síncrona", "***zone-redundant***: a *standby* em outra zona"; PgBouncer "na **porta 6432**" |
| 2 | A zona do primário cai, e a standby é promovida em 60 a 120 s, sem perda | "O *failover* leva **de 60 a 120 segundos**, sem perda de dado" |
| 3 | O PgBouncer também reinicia, e a conexão velha falha | "Depois de um *failover* de HA, o PgBouncer também reinicia, e as conexões precisam ser refeitas" |
| 4 | O pool valida a conexão e reconecta sozinho | "O *pool* do lado da aplicação precisa se recuperar sozinho"; "sem verificação de conexão, 4 falhas; com verificação, 1" |
| 5 | A transação seguinte vai para o novo primário | Idem |

**`az-zonas-e-regiao`** (marco 10, "Zonal, zone-redundant e regional", "O par do Brazil South" e
"Entrada global").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | Brazil South com três zonas, e o Front Door global na entrada | "Uma região do Azure com ***availability zones*** tem três zonas" |
| 2 | O Front Door distribui entre as réplicas das três zonas | Container Apps zone-redundant, "Pelo menos duas réplicas para espalhar" |
| 3 | A zona 1 cai: a réplica dela e o primário do Postgres caem juntos | "zonal: [...] Ele cai com a zona" |
| 4 | A standby síncrona da zona 2 assume em 60 a 120 s, sem perda | Tabela: "HA *zone-redundant* (marco 07)" |
| 5 | A sonda de saúde do Front Door tira a origem doente sem esperar DNS | "A sonda de saúde tira a origem doente **sem esperar DNS**" |
| 6 | O par do Brazil South é o South Central US: o backup geográfico sai do país | "o par do **Brazil South** é o **South Central US**, fora da geografia Brasil" |

**Diagramas estáticos.** `az-escopos` (os cinco níveis, o `producao` do CAF, a herança),
`az-controle-e-dados` (o 403 sem `DataActions`, o `listkeys`, a Shared Key),
`az-computacao-decisao` (a tabela de decisão do marco 04), `az-envelope-key-vault` (os quatro
passos do envelope, o AAD e o 403 da CMK revogada) e `az-diagnostic-settings` (o `allLogs`, as
tabelas `AZKVAuditLogs`, `AzureActivity` e `AppRequests`, os 90 dias do Activity Log e o envio
pelo Collector) vêm das seções que cada um acompanha.

## Divergências

- **`az-controle-e-dados`.** O plano propõe "managed identity → token do Entra ID → ARM × Key
  Vault, com o papel certo em cada um". A lição do marco na seção "Plano de controle × plano de
  dados" é outra e mais afiada: o Owner não lê o blob pelo RBAC, mas lista as chaves no plano de
  controle e lê pela Shared Key. O diagrama segue o marco.
- **`az-private-endpoint-dns`.** O plano usa `conta.blob.core.windows.net`. O marco usa o Cosmos
  DB, `cosmos-ledger.documents.azure.com`. O diagrama usa o exemplo do marco. O "sem o link da
  zona" do plano virou o caso que o marco destaca: o spoke só com peering.
- **`az-postgres-ha`.** O plano diz "o DNS muda e a aplicação reconecta". O marco não fala de DNS:
  fala do PgBouncer embutido, que reinicia, e do pool que precisa refazer as conexões. O diagrama
  segue o marco.
- **`az-computacao-decisao`.** O plano compara Container Apps, AKS e Functions. O marco tem uma
  quarta opção, o App Service, na tabela de decisão; o diagrama a inclui.
- **`az-envelope-key-vault`.** "O que acontece quando a CMK some" aparece como o marco o descreve:
  o storage cifrado com CMK responde 403, e o dado fica intacto. O marco não descreve a falha do
  `unwrapKey` com a chave desligada, e o diagrama não a desenha.
- **`az-diagnostic-settings`.** O Tempo, segundo destino do Collector, ficou só na descrição: com
  ele, o desenho passava de 1.100 px.
- **Nomes ilustrativos.** O marco não diz quem envia o comando de liquidação (`az-peek-lock` usa o
  `pix-gateway`), nem os nomes das atividades do Durable (`débito` e `crédito`), nem o nome da
  assinatura de produção (`pix-gateway prod`).

## README

A regra "conta de nuvem é `plataforma`" entrou no README, na lista de pares ambíguos de ícones,
junto com a regra do Redis (`cache` como cache, `banco` como estado), que a trilha
`redis-em-producao` já seguiu.

## Pedidos ao player

Nenhum. Tudo coube no esquema.
