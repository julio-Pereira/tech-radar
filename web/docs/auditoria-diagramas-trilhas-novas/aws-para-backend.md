# Diagramas — `aws-para-backend`

**Ordem:** 3 de 6.

Parte da [auditoria dos diagramas nas trilhas novas](../AUDITORIA-diagramas-trilhas-novas.md):
a re-auditoria, a triagem, os ícones, as fontes, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tinha 11 marcos com prosa e nenhum diagrama. O `cmd/cobertura` não marcava sinal de
gatilho em nenhum deles, porque a prosa usa tabelas e listas, não setas nem blocos de
configuração. A leitura mostra os gatilhos:

- a árvore de OUs, a rede de saída e a telemetria são estruturas;
- a avaliação do IAM e a escolha da computação são decisões;
- a visibilidade do SQS, o failover do RDS e o envelope do KMS são ordem;
- a estabilidade estática é uma transição.

| `cmd/cobertura` | Antes | Depois |
|---|---|---|
| Marcos com diagrama | 0 de 11 | 10 de 11 |
| Diagramas (mínimo 6) | 0 ⚠ | 10 |
| Animados | 0 | 5 (50%) |
| Ícones | — | 100% (51/51) |
| Natureza | — | — (sem diagrama de estados) |
| Catraca | não | 🔒 `cobertura_completa: true` |

**Bloco conceitual.** O `course.yaml` tem quatro blocos:

| Bloco | Tema | Marcos |
|---|---|---|
| A | identidade e rede | 01 a 03 |
| B | onde o código roda | 04 a 06 |
| C | dados e chaves | 07 e 08 |
| D | operar | 09 a 11 |

Considerei bloco conceitual os blocos A a C e os marcos 09 e 10, como na trilha do Azure, porque
cada um ensina um mecanismo da AWS. Todos têm diagrama.

O marco 11, de FinOps e capstone, fica sem diagrama. Os vetores de custo e as formas de comprar
são tabelas, e o capstone é uma lista de entregas.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `aws-organizacao` | 01 | topologia | estático | Uma estrutura: a árvore de OUs e onde a SCP corta |
| `aws-avaliacao-iam` | 02 | fluxo | **animar** | A ordem da avaliação é a lição; a requisição negada pela SCP mostra o corte |
| `aws-vpc-saida` | 03 | topologia | estático | Por onde o dado sai; não há tempo |
| `aws-computacao-decisao` | 04 | fluxo | estático | Uma decisão, sem tempo |
| `aws-sqs-visibilidade` | 05 | sequencia | **animar** | Visibilidade, reaparição, DLQ e redrive: a ordem é a lição |
| `aws-lambda-concorrencia` | 06 | topologia | estático | Três tetos num caminho; não há tempo |
| `aws-rds-failover` | 07 | sequencia | **animar** | O failover e o descarte da conexão morta são uma sequência |
| `aws-kms-envelope` | 08 | sequencia | **animar** | O envelope e a recusa pelo contexto só aparecem passo a passo |
| `aws-telemetria` | 09 | topologia | estático | Para onde cada sinal vai, e o CloudTrail à parte |
| `aws-estabilidade-estatica` | 10 | topologia | **animar** | A AZ cai, e nada muda: uma transição |

Resultado: 5 animados em 10, exatamente 50%. O plano só pede revisão da triagem acima de 50%, então
ela fica como está. Há no máximo 1 animado por marco.

## Ícones

| Nó ou participante | Ícone | Raciocínio |
|---|---|---|
| conta de gerenciamento, Organization (raiz), contas (log central, rede compartilhada, ledger e Pix, homologação e dev) | `plataforma` | Regra do plano (§2.1) e do README: conta de nuvem é `plataforma`, nunca `conta` |
| OUs, SCP | `identidade` | Regra do plano (§2.1): OU e SCP são `identidade` |
| KMS | `identidade` | KMS (catálogo do README) |
| event source mapping, plano de controle | `plataforma` | Componentes do plano de controle da AWS |
| ledger-core, pix-gateway, função do lote, ADOT Collector, tarefas por AZ, SQS/KMS/Secrets (destino do interface endpoint) | `servico` | Serviços e funções |
| Network Firewall, load balancer, RDS Proxy | `gateway` | Borda e proxy |
| gateway endpoint, interface endpoint, Transit Gateway, NAT Gateway, endpoint DNS | `rede` | Roteamento e DNS |
| fila SQS, DLQ | `fila` | Fila |
| DynamoDB, Postgres, primária, standby, nova primária, X-Ray, CloudWatch | `banco` | Armazenamento |
| S3, CloudTrail, conta de log | `arquivo` | Objetos e trilha de auditoria. O marco 09 diz "CloudTrail não é telemetria", então ele não é `telemetria` |
| DICT do Pix | `instituicao` | O Banco Central |

## Animações e fontes

O marco cita a documentação da AWS conferida em nov 2026, sem versão. A documentação da AWS não tem
versão, então a data é a referência. `docs.aws.amazon.com` respondeu desta sessão. Conferi em 07 dez
2026:

- **IAM.** *Policy evaluation logic*: o Deny explícito vence o Allow. Também: com SCP e RCP, a ação
  precisa ser permitida por todas; na mesma conta, basta a identidade ou o recurso.
- **SCP.** *Organizations, SCPs*: não afetam a conta de gerenciamento, afetam a raiz das contas
  membro e não concedem permissão.
- **SQS.** *Dead-letter queues*: o `maxReceiveCount` na política de redrive. *Visibility timeout*:
  `ChangeMessageVisibility` estende ou encurta o prazo.
- **Lambda.** *Lambda with SQS, scaling*: até 1.250 invocações por event source mapping. A
  concorrência máxima não pode passar da reservada, e a reservada é ≥ a soma.
- **RDS.** *Multi-AZ instance failover*: tipicamente de 60 a 120 s. *Multi-AZ DB cluster*:
  tipicamente abaixo de 35 s.
- **KMS.** *API Decrypt*: `InvalidCiphertextException` quando o texto cifrado ou o dado autenticado
  (o contexto) não confere.
- **VPC.** *Gateway endpoints*: "no additional charge".
- **X-Ray.** *OTLP endpoint*: o envio direto por OTLP, autenticado com SigV4, e a integração com o
  Application Signals.

**`aws-avaliacao-iam`** (marco 02, "A lógica de avaliação").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A ordem da avaliação: negação explícita, depois os cortes, depois quem concede | A lista da seção, na ordem da documentação |
| 2 | Um papel da produção pede uma ação; nenhuma política tem Deny explícito para ela | Idem |
| 3 | Há uma SCP na OU, e ela não tem Allow para essa ação | "os cortes": SCP, RCP, *boundary*, *session policy* |
| 4 | Negação implícita, mesmo que a política de identidade conceda | Idem; a SCP "não concede nada" (marco 01) |
| 5 | Com todos os cortes permitindo, basta a identidade ou o recurso conceder, na mesma conta | "**Entre contas, os dois lados.**", e o contrário na mesma conta |

**`aws-sqs-visibilidade`** (marco 05, "*Visibility timeout*, DLQ e *redrive*").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O pix-gateway envia a mensagem para a fila | Ilustrativo (ver divergências) |
| 2 | O ledger-core a recebe, e ela fica invisível pelo visibility timeout | A seção |
| 3 | Quem pode demorar estende o prazo e, ao terminar, apaga a mensagem | "**estende a visibilidade** enquanto trabalha (`ChangeMessageVisibility`)" |
| 4 | Outra mensagem: o consumidor falha e não apaga, e ela reaparece no fim do prazo | A seção |
| 5 | Recebida maxReceiveCount vezes sem ser apagada, ela vai para a DLQ | "Medido, com `maxReceiveCount` 3: os recebimentos contaram 1, 2 e 3" |
| 6 | Corrigida a causa, o redrive a devolve para a fila de origem | "O ***redrive*** (`StartMessageMoveTask`) devolve [...] depois que a causa da falha foi corrigida" |

**`aws-rds-failover`** (marco 07, "O *failover* do lado da aplicação").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O pool resolve o endpoint e fala com a primária | "o *endpoint* DNS do banco" |
| 2 | A primária falha, e o endpoint passa a apontar para a nova primária | Idem; "de 60 a 120 s" e "abaixo de 35 s" (seção "RDS × Aurora") |
| 3 | A conexão que o pool guardava morreu: a gravação que a pega falha | "as conexões abertas morrem" |
| 4 | O pool que verifica a conexão antes de entregar a descarta | A tabela: 4 falhas sem verificação, 1 com |
| 5 | A conexão nova resolve o DNS de novo, e o retry idempotente vai à nova primária | "as novas resolvem o DNS de novo"; "*retry* com idempotência" |

**`aws-kms-envelope`** (marco 08, "KMS e criptografia envelope").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | GenerateDataKey devolve a chave de dados em claro e cifrada | A seção |
| 2 | O objeto é cifrado localmente, e a chave em claro é descartada | Idem |
| 3 | O S3 guarda o objeto cifrado com a chave de dados cifrada ao lado | Idem |
| 4 | Para ler, Decrypt da chave cifrada, registrado no CloudTrail com o contexto | "**Contexto de criptografia.**", `servico=ledger-core` |
| 5 | Com o contexto errado, o KMS recusa: a chave não serve a outro serviço | Idem; `InvalidCiphertextException` (API Decrypt) |

**`aws-estabilidade-estatica`** (marco 10, "Estabilidade estática").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | Três AZs, cada uma com capacidade para a metade do pico | A seção: capacidade pré-provisionada para perder uma AZ |
| 2 | Em operação normal, o load balancer divide a carga pelas três | Idem |
| 3 | A AZ a cai: as tarefas e a primária dela caem juntas | "O que falha junto" |
| 4 | O Multi-AZ, já testado, promove a standby da AZ b | Idem; marco 07 |
| 5 | As duas AZs vivas já aguentam 100% do pico: nada escala, nada é criado | A seção |
| 6 | O plano de controle, lento na falha, não está no caminho de dados | A seção: o caminho de dados não depende do plano de controle |

**Diagramas estáticos.** Cada um vem da seção que acompanha:

- `aws-organizacao`: a tabela de OUs e a SCP de regiões;
- `aws-vpc-saida`: os endpoints, a saída central, o Network Firewall pelo SNI e o DICT;
- `aws-computacao-decisao`: "A escolha é de quem opera o quê", com o EC2;
- `aws-lambda-concorrencia`: "Concorrência contra o banco", com a medição de 200 instâncias;
- `aws-telemetria`: "*Traces*: do X-Ray ao OpenTelemetry" e "CloudTrail não é telemetria".

## Divergências

- **`aws-rds-failover`.** O plano propõe `aws-aurora-failover`. O marco 07 é genérico, sobre RDS e
  Aurora, e a medição do pool vale para os dois. O diagrama segue o marco, com os dois tempos: de 60
  a 120 s no Multi-AZ de instância e abaixo de 35 s no de *cluster*. A medição do laboratório foi
  com o Postgres reiniciado, não com um failover real, como o próprio marco diz.
- **`aws-computacao-decisao`.** O plano compara ECS, EKS e Lambda. O marco diz que "**EC2 ainda é a
  resposta**" quando o software exige a máquina, e o diagrama inclui o EC2.
- **`aws-lambda-concorrencia`.** O plano deixava o marco 06 sem diagrama, ou em aberto. Como o 06
  está no bloco B, que é conceitual, a regra pede um diagrama. Os três tetos entre a fila e o banco
  são o mecanismo próprio do marco. A tabela de *retry* por tipo de invocação continua tabela.
- **`aws-organizacao`.** A conta de sandbox ficou de fora. Com ela, o desenho passava de 12 nós, e a
  OU Sandbox continua no desenho. Ela está na descrição.
- **`aws-kms-envelope`.** O CloudTrail é `arquivo`, não `telemetria`, porque o marco 09 diz
  "CloudTrail não é telemetria": é trilha de auditoria guardada.
- **Nomes ilustrativos.** Alguns nomes são do diagrama, não do marco:
  - quem envia para a fila em `aws-sqs-visibilidade`: `pix-gateway`;
  - o serviço da função em `aws-lambda-concorrencia`: "função do lote", do processador de
    liquidação do desafio;
  - as letras das AZs em `aws-estabilidade-estatica`.

## Pedidos ao player

Nenhum. Tudo coube no esquema.
