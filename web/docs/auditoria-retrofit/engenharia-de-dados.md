# Retrofit de visuais — `engenharia-de-dados`

**Onda:** 4.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 7 diagramas, todos citados por marcos, e nenhum walkthrough.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/9) | 100% (9/9) |
| Natureza (`cmd/cobertura`) | 0% (0/7) | 100% (7/7) |
| Animados (citados por marco) | 1 | 3 |

Divergências do plano com o código:

- **Com os ícones, `ed-iceberg` deixou de compilar.** As células ficaram mais largas, e a aresta
  S2 → vetor de deleção passou a atravessar S1 e A.parquet, então o build pulou a trilha. Mudou a
  posição de três nós, sem encurtar rótulos:
  - o vetor de deleção foi para o meio da coluna 2;
  - A.parquet foi para baixo, com o S1 ao lado.

  A aresta S2 → A ganhou um `via` em (1.5, 1.5).
- **3 fluxos ficam fora da catraca:** `ed-wap`, `ed-dag` e `ed-qualidade`.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `ed-wap` | 01 | fluxo | estático | Write-audit-publish como estrutura |
| `ed-ingestao` | 02 | sequencia | **animar** | A ordem é a lição: sobreposição, cursor, 429 respeitado, dedup, e a marca d'água gravada só no fim |
| `ed-consentimento` | 03 | estados | estático | 4 estados e 5 transições, lidos de uma vez; a lição é o histórico imutável, não a ordem |
| `ed-iceberg` | 05 | topologia | **animar** | Time travel é uma mudança de ponto de vista: ler o S2 e depois ler o S1 |
| `ed-dag` | 07 | fluxo | estático | Estrutura do DAG |
| `ed-qualidade` | 08 | fluxo | estático | Portões de qualidade |
| `ed-watermark` | 11 | estados | já animado | Confere |

Resultado: 2 animações novas, uma no marco 02 e outra no marco 05. São 2 "animar" em 7 arquivos (29%).
Nenhum candidato a walkthrough.

## Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `ed-iceberg` | catálogo | `servico` | O catálogo é um serviço que guarda o ponteiro para o snapshot atual |
| `ed-iceberg` | snapshots S1 e S2, A.parquet, B.parquet, vetor de deleção | `arquivo` | Arquivos de metadado e de dado no lake |
| `ed-ingestao` | ingestor | `job` | Coleta agendada e incremental |
| `ed-ingestao` | transmissora | `instituicao` | Instituição participante do Open Finance |
| `ed-ingestao` | marca d'água | `banco` | Estado persistido entre coletas |

## Natureza

**`ed-consentimento`**: a perspectiva é a de **o dado poder ser usado**. É a mesma de
`of-consentimento` em `open-finance-brasil`, já mergeado, onde AUTHORISED é `sucesso` e
REJECTED, que cobre revogado e expirado, é `falha`.

| Estado | Natureza | Raciocínio |
|---|---|---|
| AUTORIZADO | `sucesso` | O dado pode ser usado para a finalidade |
| RENOVADO | `sucesso` | Continua podendo, com o histórico preservado |
| EXPIRADO | `falha` | Final: o uso acabou por prazo |
| REVOGADO | `falha` | Final: o uso acabou pelo titular |

A falha é do uso do dado, não do titular: revogar é um direito, e o diagrama não o trata como erro.

**`ed-watermark`**: a perspectiva é a do **agregado da janela**. Não há estados finais.

| Estado | Natureza | Raciocínio |
|---|---|---|
| ABERTA | `neutro` | Acumulando |
| FECHADA E PUBLICADA | `sucesso` | Agregado publicado num sink idempotente |
| CORRIGIDA | `sucesso` | O atrasado vira ajuste auditável, nunca perda: a lição do marco é que isso é o caminho correto, não uma falha |

## Animações e fontes

**`ed-ingestao`** (marco 02). Fontes: as seções "Paginação, incremental × completo", "Limite de
taxa, `Retry-After`, e *backoff* com *jitter*" e "Mudança de schema sem aviso, e a desduplicação por
chave de negócio" do marco, e a `descricao`.

| Passo | `ate` | Legenda | Fonte |
|---|---|---|---|
| 1 | 1 | O ingestor lê a marca d'água da última coleta bem-sucedida: 10h00 | "uma marca d'água (o instante da última coleta bem-sucedida)" |
| 2 | 2 | Pede o que mudou desde 9h55: a sobreposição pega o registro das 9h58 visto às 10h01 | "criado na transmissora com timestamp 9h58 mas só ter ficado visível para consulta às 10h01" e a `descricao` |
| 3 | 4 | As páginas vêm por cursor, um token opaco que aponta de onde continuar | "Paginação por cursor (um token opaco apontando \"a partir daqui\")" |
| 4 | 6 | Um 429 com Retry-After de 30 s é respeitado exatamente, sem backoff próprio | "o ingestor precisa esperar exatamente isso, não um valor arbitrário próprio" |
| 5 | 8 | Passada a espera, o mesmo cursor retoma a coleta até a última página | As mensagens 7 e 8 do diagrama |
| 6 | 9 | A sobreposição traz duplicatas, removidas pela chave de negócio | `descricao`: "A sobreposição traz duplicatas, removidas pela chave de negócio" |
| 7 | 10 | Só no fim, com a coleta completa, a nova marca d'água é gravada | `descricao`: "só no fim a nova marca d'água é gravada" |

Fonte primária: as especificações do Open Finance Brasil, nas fontes do marco
(<https://openfinancebrasil.atlassian.net/wiki/spaces/OF/overview>).

**`ed-iceberg`** (marco 05). Fonte: a seção "Formato de tabela: o que o Parquet sozinho não
resolve" do marco, e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O formato de tabela é uma camada de metadado sobre arquivos Parquet | "resolvem isso com uma camada de metadado sobre os arquivos" |
| 2 | O catálogo aponta para o snapshot atual da tabela | `descricao`: "O catálogo aponta para o snapshot atual da tabela" |
| 3 | O snapshot S2, imutável, lista os arquivos válidos agora: A e B | "cada mudança na tabela gera um novo snapshot, imutável, apontando para o conjunto de arquivos válido naquele momento" |
| 4 | Um vetor de deleção marca as linhas apagadas de A, sem reescrever o arquivo | `descricao`: "um vetor de deleção que marca as linhas de A apagadas sem reescrever o arquivo" |
| 5 | Time travel: consultar como a tabela estava ontem é ler o S1, que só tem o A | "time travel (consultar como a tabela estava ontem)" e a `descricao`: "Consultar como a tabela estava ontem é ler o S1" |

A anotação do passo 5, "confira a versão da spec: vetor de deleção ou delete file", vem da ressalva do
marco: "confira a versão da especificação em uso antes de assumir qual das duas existe no seu
ambiente". No passo 5, catálogo, S2, B.parquet e o vetor ficam `inativo`, porque não fazem parte da
leitura do S1.

Fonte primária: a especificação de tabelas do Apache Iceberg, nas fontes do marco
(<https://iceberg.apache.org/spec/>).

Nenhum dos dois tem `indicadores` nem `foco`.

## Pedidos ao player

Nenhum.
