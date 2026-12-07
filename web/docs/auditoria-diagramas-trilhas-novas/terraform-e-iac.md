# Diagramas — `terraform-e-iac`

**Ordem:** 5 de 6.

Parte da [auditoria dos diagramas nas trilhas novas](../AUDITORIA-diagramas-trilhas-novas.md):
a re-auditoria, a triagem, os ícones, as fontes, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tinha 7 marcos com prosa e nenhum diagrama. O `cmd/cobertura` listava todos os 7 como
marcos sem diagrama e não marcava sinal de gatilho em nenhum. A prosa usa blocos `text` e `hcl`
como saída medida, não como configuração a desenhar.

A leitura mostra os gatilhos:

- o grafo e a substituição são estrutura e transição;
- o bloqueio e a esteira são ordem;
- o lugar onde o segredo aparece e os estados por fronteira são estruturas;
- o brownfield é um fluxo de passos.

| `cmd/cobertura` | Antes | Depois |
|---|---|---|
| Marcos com diagrama | 0 de 7 | 6 de 7 |
| Diagramas (mínimo 4) | 0 ⚠ | 6 |
| Animados | 0 | 3 (50%) |
| Ícones | — | 100% (26/26) |
| Natureza | — | — (sem diagrama de estados) |
| Catraca | não | 🔒 `cobertura_completa: true` |

**Bloco conceitual.** O `course.yaml` não divide a trilha em blocos. Considerei conceituais os
marcos 01 a 03, porque são os mecanismos do Terraform (o grafo, o estado e o segredo). Os marcos
05 a 07 também têm diagrama, cada um pelo seu gatilho.

O marco 04, de módulos, versões e provedores, fica sem diagrama. A versão semântica, as restrições e
o *lock file* são tabelas e blocos de HCL, e a atualização de versão maior é uma lista de passos que
o código já mostra.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `tf-grafo-substituicao` | 01 | topologia | **animar** | A substituição, o banco vazio e as duas proteções que falham ou salvam são uma transição |
| `tf-bloqueio` | 02 | sequencia | **animar** | Quem chega primeiro e o 412 do segundo: a ordem é a lição |
| `tf-onde-o-segredo-aparece` | 03 | topologia | estático | Por onde o segredo passa e onde ele fica; não há tempo |
| `tf-estados-por-fronteira` | 05 | topologia | estático | Uma estrutura: fronteiras, ambientes e as saídas publicadas |
| `tf-brownfield` | 06 | fluxo | estático | Uma sequência de passos sem decisão de tempo, lida inteira |
| `tf-esteira` | 07 | sequencia | **animar** | Plano, política, revisão, apply do plano salvo e *drift*: a ordem é a lição |

Resultado: 3 animados em 6, exatamente 50%. O plano só pede revisão da triagem acima de 50%, então
ela fica como está. Há no máximo 1 animado por marco.

## Ícones

| Nó ou participante | Ícone | Raciocínio |
|---|---|---|
| estado (`terraform.tfstate`, os estados por fronteira), `.tflock`, plano salvo, variável `sensitive` | `arquivo` | Regra do plano (§2.1): estado e *lock file* são `arquivo` |
| `database.ledger`, ledger novo, papel `ledger_app` | `banco` | Objetos no Postgres |
| grant do papel app | `identidade` | Uma permissão |
| Secrets Manager | `identidade` | Cofre de segredos, como o KMS no catálogo do README |
| provedor `postgresql` | `plataforma` | Quem fala com a API da plataforma |
| esteira A e B, `terraform apply`, *job* de plan, *job* de apply | `job` | Execuções de esteira |
| Conftest | `servico` | O motor de política |
| revisor | `pessoa` | Regra do plano (§2.1): revisor humano é `pessoa` |
| `TF_LOG=TRACE` | `telemetria` | Um sinal (o log) |

Os links de conceito são `argumento-write-only`, no papel `ledger_app`, e `aws-secrets-manager`, no
cofre.

## Fontes

O `PROJETO.md` fixa o **Terraform 1.17.1** (testado em 9 e 10 nov 2026). Conferi em 07 dez 2026 no
`hashicorp/terraform`, *tag* `v1.17.1`:

- `internal/backend/remote-state/s3/client.go`: o `.tflock` é gravado com `IfNoneMatch: "*"`;
- `internal/terraform/node_resource_abstract_instance.go`: o erro do `prevent_destroy` é
  `Instance cannot be destroyed`;
- `internal/backend/local/backend_local.go`: o plano salvo velho falha com `Saved plan is stale`;
- `CHANGELOG.md`: a 1.17.1 é de 28 out 2026.

E no `hashicorp/web-unified-docs`, `terraform/v1.17.x`, `manage-sensitive-data/write-only.mdx`: os
argumentos *write-only* pedem a 1.11 ou mais nova, com o `password_wo_version` ao lado.

O resto vem medido no laboratório do marco e fica com a conferência do marco:

- o 412 do S3 e o "2 s depois" da segunda esteira;
- os 6 recursos importados;
- o código de saída 2 do *drift*;
- as duas linhas do `TF_LOG`;
- o `database "ledger_prod" already exists`.

**`tf-grafo-substituicao`** (marco 01, "O que força a substituição" e "O bloco `lifecycle`").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O grant referencia o banco: a aresta é implícita, e ele espera o banco existir | "o *grant* espera o banco existir, e sai antes dele na destruição" |
| 2 | Mudar lc_collate, um atributo ForceNew, força a substituição: delete e create | "`lc_collate` [...] `# forces replacement`"; "`["delete", "create"]`" |
| 3 | Sem lifecycle, a substituição destrói o velho primeiro e cria o novo depois | "vira **destruir e criar de novo**"; "`create_before_destroy` [...] inverte a ordem" |
| 4 | O resultado é um banco novo e vazio: os dados do ledger ficaram no velho | "O resultado é um banco novo e vazio" |
| 5 | Com prevent_destroy, o plan falha antes: Instance cannot be destroyed | "Medido aqui: `Error: Instance cannot be destroyed`" |
| 6 | create_before_destroy com nome fixo também falha: o banco ledger_prod já existe | "falhou com `database "ledger_prod" already exists`" |

**`tf-bloqueio`** (marco 02, "Bloqueio: um escritor por vez" e "O bloqueio nativo do S3").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A esteira A grava o .tflock com escrita condicional e adquire o bloqueio | "grava um objeto `<chave>.tflock` com uma escrita condicional (`If-None-Match: *`)" |
| 2 | A esteira B tenta 2 s depois: o objeto existe, e o S3 responde 412 | "dois `apply` disparados com 2 segundos de diferença"; "`412 PreconditionFailed`" |
| 3 | B falha sem ler nem gravar o estado: nada é sobrescrito | "quem chega primeiro adquire o bloqueio, e o outro falha" |
| 4 | A aplica, grava o estado e libera o bloqueio | "o primeiro `apply` terminou" |
| 5 | Rodada de novo, B vê o que A criou, e o plan sai vazio | "e o `plan` seguinte saiu vazio" |

**`tf-esteira`** (marco 07, "A esteira da IaC", "Papéis separados" e "*Drift* agendado").

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | No PR, o job de plan, com papel de leitura por OIDC, salva o plano com -out | Passo 4 da lista; "**`plan`:** leitura no estado e leitura na nuvem" |
| 2 | O Conftest avalia o plano em JSON contra as regras do negócio | Passo 5; a tabela "política própria (Conftest)" |
| 3 | O resumo vai para o PR com o hash do arquivo, e o revisor aprova | Passos 6 e 7; "o *hash* do arquivo contra o registrado no PR" |
| 4 | No merge, o job de apply confere o hash e aplica o mesmo plano salvo | Passo 8: "`apply` **do mesmo plano salvo**" |
| 5 | Se outro apply mudou o estado no meio, o plano salvo é recusado | "falhou com `Error: Saved plan is stale`" |
| 6 | Um job agendado procura drift: saída 2 abre um alerta para uma pessoa decidir | "`plan -refresh-only -detailed-exitcode` [...] Saída 2"; "é uma pessoa" |

**Diagramas estáticos.** Cada um vem da seção que acompanha:

- `tf-onde-o-segredo-aparece`: "`sensitive` é sobre exibição", "Efêmeros e *write-only*" e "O que
  ainda vaza";
- `tf-estados-por-fronteira`: "Estados por fronteira" (marco 02) e "A ordem entre estados";
- `tf-brownfield`: "Descobrir o que existe", "O bloco `import`" e "Refatorar".

## Divergências

- **`tf-estados-por-fronteira`.** O plano não diz em que marco ele entra. O conceito nasce no 02
  ("Estados por fronteira e o acoplamento entre eles"), mas o 02 já tem o `tf-bloqueio`. O diagrama
  entrou no 05, na "A ordem entre estados", que fecha o assunto com a ordem rede → dados →
  aplicação. Assim um marco a mais ganhou figura. O desenho mostra dois ambientes, produção e dev; a
  homologação, que o marco também tem, ficou na descrição.
- **`tf-onde-o-segredo-aparece`.** O plano propõe um fluxo "`sensitive` × efêmero × *write-only*". Um
  fluxo com os três lado a lado seria o par lado a lado que o plano proíbe. O diagrama virou uma
  topologia de onde o valor passa e onde fica: o cofre e o efêmero, o *write-only* até o papel, só a
  versão no estado, e a variável `sensitive` em texto claro no estado e no plano salvo.
- **`tf-grafo-substituicao`.** O plano fala de "substituição em cascata". O marco não mede uma
  cascata: o *grant* referencia o nome do banco, que não muda. O diagrama mostra a substituição do
  banco e as duas proteções que o marco mede, e não afirma que o *grant* é refeito.
- **`tf-brownfield`.** O "plan recusa" sai do rascunho sem revisão. Ele resume as três medições do
  marco (o ruído, o inválido e o `for_each`), que estão na descrição.
- **Nomes ilustrativos.** "Esteira A" e "esteira B" são do diagrama. O marco mede dois `apply`
  disparados à mão.

## Pedidos ao player

Nenhum. Tudo coube no esquema.
