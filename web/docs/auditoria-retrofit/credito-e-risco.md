# Retrofit de visuais — `credito-e-risco`

**Onda:** 1, aguarda revisão do Julio.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 17 arquivos, todos citados por marcos, e nenhum walkthrough.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/12) | 100% (8/8) |
| Natureza (`cmd/cobertura`) | 0% (0/20) | 100% (20/20) |
| Animados (citados por marco) | 0 | 7 |

O total de ícones caiu de 12 para 8 porque `cr-perda-esperada` deixou de ser `topologia` (ver
"Divergência" abaixo).

## Divergência: `cr-perda-esperada` passa a `fluxo`

Os quatro nós do diagrama são grandezas (PD 4%, LGD 45%, EAD R$ 10.000 e perda esperada R$ 180),
não componentes, e nenhum ícone do catálogo descreve uma grandeza.

A própria trilha já desenha grandezas calculadas como `fluxo`: é o caso de `cr-provisao-fechamento`,
com "ECL por cenário" e "Σ provisão". Por isso o tipo foi corrigido para `fluxo`. O desenho é o
mesmo, sem ícones, e o texto não mudou.

Não é contorno da catraca: o tipo anterior é que estava errado. **Ponto de revisão** para o Julio.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `cr-ciclo` | 01 | estados | **animar** | 9 estados: o ciclo de vida, com o retorno da cobrança e três terminais, é a lição |
| `cr-price-sac` | 02 | grafico | fora do escopo | — |
| `cr-razao` | 03 | fluxo | estático | Pipeline linear; a ordem de imputação já está nos rótulos (1º, 2º, 3º) |
| `cr-saga` | 03 | fluxo | **animar** | Ramo de falha e compensação: o desembolso que falha depois da assinatura |
| `cr-cascata` | 04 | fluxo | **animar** | O caminho tomado é a lição: fontes baratas, pré-decisão, bureau só na dúvida, degradação |
| `cr-politica` | 05 | fluxo | **animar** | Camadas sempre na mesma ordem, e a recusa leva o motivo da camada |
| `cr-funcao-pura` | 05 | topologia | estático | Estrutura: entradas, versão, função, log e replay |
| `cr-perda-esperada` | 06 | fluxo | estático | Uma fórmula, que se lê de uma vez |
| `cr-psi` | 06 | grafico | fora do escopo | — |
| `cr-reserva-limite` | 07 | sequencia | **animar** | Corrida entre dois saques: a ordem das respostas é a lição |
| `cr-buckets` | 08 | estados | **animar** | O rolamento faixa a faixa, e as saídas por pagamento ou renegociação |
| `cr-portao-contato` | 08 | fluxo | estático (animar depois) | Dois portões, cada um com uma saída, visíveis de uma vez. Fica atrás de `cr-buckets` no limite de atenção |
| `cr-estagios` | 09 | estados | **animar** | O movimento entre estágios, incluindo a cura com observação, é a lição |
| `cr-provisao-fechamento` | 09 | fluxo | estático | Pipeline linear de fechamento |
| `cr-escada` | 10 | grafico | fora do escopo | — |
| `cr-vintage` | 11 | grafico | fora do escopo | — |
| `cr-degradacao` | 12 | fluxo | estático | Sequência linear de eventos; não há ramo |

Resultado:

- **7 animações novas, cada marco com no máximo 1.** Os marcos 03 e 05 têm um diagrama animado e
  outro estático.
- **Proporção:** os 7 "animar" são 41% dos 17 diagramas, abaixo de 50%.
- **"Animar depois":** `cr-portao-contato`.
- **Candidato a walkthrough:** `cr-ciclo` com `cr-saga`, `cr-buckets` e `cr-estagios`. Juntos,
  contam um contrato da proposta à baixa, atravessando a saga de contratação, o atraso e a
  provisão, com mudança de escala do contrato para a carteira. Fica só registrado.

## Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `cr-funcao-pura` | proposta + instantâneo, versão + data | `arquivo` | As entradas imutáveis da decisão: documentos |
| `cr-funcao-pura` | função de decisão | `servico` | O que computa |
| `cr-funcao-pura` | log de decisão | `banco` | Onde a decisão e os motivos ficam guardados |
| `cr-funcao-pura` | replay | `job` | Reexecução em lote sobre o log |
| `cr-reserva-limite` | saque A, saque B | `cliente` | Quem pede a reserva |
| `cr-reserva-limite` | limites | `banco` | A linha que a escrita condicional atualiza |

## Natureza

**Perspectiva:** a do **contrato**. Terminal bom é `sucesso` (o contrato liquidado) e terminal
ruim é `falha` (negado ou baixado). Os estados intermediários são `neutro`, salvo onde a saída
depende do devedor.

| Diagrama | Estado | Natureza | Raciocínio |
|---|---|---|---|
| `cr-ciclo` | PROPOSTA, EM ANÁLISE, FORMALIZADO, VIGENTE, EM ATRASO | `neutro` | Etapas do processo. EM ANÁLISE espera a decisão da própria política, não um resultado desconhecido |
| `cr-ciclo` | EM COBRANÇA | `externo` | A saída depende do devedor: regulariza, renegocia ou não paga |
| `cr-ciclo` | NEGADO | `falha` | A proposta não vira contrato |
| `cr-ciclo` | LIQUIDADO | `sucesso` | Contrato quitado, ou liquidado por renegociação |
| `cr-ciclo` | BAIXADO | `falha` | Sem recuperação |
| `cr-buckets` | EM DIA, 1–30, 31–60, 61–90, ACIMA DE 90 | `neutro` | Classificação por dias de atraso. A faixa já diz a gravidade, e colorir cada uma pela natureza repetiria a informação |
| `cr-buckets` | BAIXADO | `falha` | Prejuízo |
| `cr-buckets` | RENEGOCIADO | `sucesso` | O contrato termina liquidado por outro, como em `cr-ciclo`, onde a renegociação leva a LIQUIDADO |
| `cr-estagios` | ESTÁGIO 1, 2, 3 | `neutro` | Estágios de provisão, com ida e volta pela cura |
| `cr-estagios` | BAIXADO | `falha` | Baixa |

**Ponto de revisão:** RENEGOCIADO como `sucesso`. Para o contrato original ele é um fim limpo,
mas o histórico de atraso não zera. A alternativa seria `falha`.

## Animações e fontes

Cada legenda sai da `descricao` do diagrama, que resume o marco, e da prosa do marco que cita o
diagrama.

**`cr-ciclo`** (marco 01):

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A proposta nasce e é submetida à análise | "A proposta entra em análise" |
| 2 | Em análise, a política decide: aprovar ou negar | "é negada ou aprovada" |
| 3 | Aprovada e com a CCB assinada, o contrato está formalizado | Idem |
| 4 | O desembolso torna o contrato vigente | Idem |
| 5 | Uma parcela vence sem pagamento: o contrato entra em atraso | "entra em atraso" e o evento "venceu sem pagar" |
| 6 | Em atraso, ele vai para a cobrança | "vai para a cobrança" |
| 7 | O cliente regulariza, e o contrato volta a vigente | "volta a vigente se regulariza" |
| 8 | O cliente quita: liquidado é terminal, e nenhum evento o reabre em silêncio | "nenhum evento os reabre em silêncio" |
| 8 (anotação) | comando repetido não muda o estado duas vezes | "o mesmo comando repetido não muda o estado duas vezes" |
| 9 | Outro desfecho: a análise nega a proposta | "é negada" |
| 10 | Outro desfecho: uma renegociação liquida o contrato e origina outro | "é liquidado por uma renegociação, que origina um contrato novo" |
| 11 | Outro desfecho: sem recuperação na cobrança, o contrato é baixado | "baixado sem recuperação" |

**`cr-saga`** (marco 03):

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | Contratar é uma saga: aprovar, assinar, desembolsar e registrar | "aprovar, assinar, desembolsar e registrar" |
| 2 a 4 | Aprovação, assinatura da CCB, desembolso e registro | Idem |
| 5 | Outro caso: o desembolso falha depois da assinatura | "Se o desembolso falha depois da assinatura" |
| 6 | A saga reverte a formalização: nenhum contrato assinado fica sem dinheiro | "reverte a formalização, em vez de deixar um contrato assinado e sem dinheiro num limbo" |
| 6 (anotação) | cada comando leva chave de idempotência | "Cada comando carrega uma chave de idempotência" |

**`cr-cascata`** (marco 04): as legendas seguem a `descricao` frase a frase:

- fontes baratas primeiro;
- consentimento válido para a finalidade;
- pré-decisão;
- decisão sem consulta paga;
- bureau só na faixa de dúvida, "que custa por consulta e responde em segundos";
- regra de degradação quando o bureau "estoura o orçamento de tempo".

**`cr-politica`** (marco 05): as legendas seguem a `descricao` frase a frase:

- a ordem fixa das camadas;
- regras de corte "sem consulta cara: documento inválido, restrição grave";
- capacidade de pagamento;
- score e cutoffs;
- tabela de estratégia, que devolve "limite, taxa e prazo";
- "qualquer camada pode recusar, e a recusa leva o código de motivo daquela camada".

**`cr-reserva-limite`** (marco 07): R$ 800, "afeta uma linha", R$ 200, "afeta zero linhas", "a
recusa explicada" e "o limite nunca fica negativo, sem nenhum lock explícito". Tudo da
`descricao`, e os números batem com os rótulos das mensagens.

**`cr-buckets`** (marco 08): as legendas seguem a `descricao`:

- a faixa de 1 a 30 dias;
- "a cada 30 dias sem regularizar, ele rola para a faixa seguinte";
- "candidato a baixa para prejuízo";
- "pagando, ele volta a estar em dia";
- a renegociação em 31 a 60, "sem zerar o histórico de atraso".

**`cr-estagios`** (marco 09): as legendas seguem a `descricao`:

- "perda esperada em 12 meses";
- o gatilho "atraso acima de 30 dias" e a "provisão pela vida inteira";
- "ativo problemático";
- "só [...] depois de um período de observação sem o gatilho";
- a baixa a partir do estágio 3.

Nenhum dos diagramas tem `indicadores` ou `foco`.

## Largura

Com o glifo de natureza e a folga da animação, dois diagramas passaram de 1100 px. Os rótulos
foram encurtados, sem subir o teto:

| Diagrama | Largura | Mudança | Resultado |
|---|---|---|---|
| `cr-ciclo` | 1110 px | Aresta "sem recuperação" virou "não recuperou" | Abaixo de 1100 px |
| `cr-cascata` | 1104 px | Aresta "estourou" virou "estoura" | Abaixo de 1100 px |

## Orçamento por rota e tempo de teste

**Rota "marco com gráfico".** Em `route-budget.spec.js`, essa rota media `credito-e-risco`, que
era o curso "só gráfico". Com as animações, o curso passa a carregar o player animado, e a parcela
do player sobe de 11350 B para 19514 B. Os tetos de JS não mudam neste plano, e a medida já não
representa a rota. A rota passou então a `lideranca-tecnica` (marco `planejar-e-prever-com-dados`),
o único curso com gráfico e sem animação.

| | Antes, em `credito-e-risco` | Agora, em `lideranca-tecnica` |
|---|---|---|
| Código (B) | 88462 | 88462 |
| Player (B) | 11350 | 11350 |
| Dados (B) | 80259 | 114926 |

Código e player são os mesmos módulos, e o teto deles não mudou. Só o medido de dados é novo,
porque o curso é outro.

**Aviso para a onda 4:** se `lideranca-tecnica` ganhar animação, a rota "só gráfico" fica sem
curso.

**Tempo de teste.** O teste de desktop de `diagram-real.spec.js` confere os rótulos em cada passo
animado. Com 47 passos na trilha, ele leva 12 s no WebKit local e estourou os 30 s no CI. O
timeout passou a 30 s mais 1 s por passo animado da trilha, sem pular nenhuma verificação.

## Pedidos ao player

Nenhum. O caso de `cr-perda-esperada` foi resolvido no conteúdo, com a correção do tipo.
