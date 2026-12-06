# Retrofit de visuais — `open-finance-brasil`

**Onda:** 1, aguarda revisão do Julio.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 7 arquivos: 5 diagramas citados por marcos e as 2 camadas do walkthrough
`of-iniciacao-ponta-a-ponta`.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 51% (14/27) | 100% (27/27) |
| Natureza (`cmd/cobertura`) | 100% (3/3) | 100% (3/3) |
| Animados (citados por marco) | 2 | 4 |

Ficavam sem ícone 13 nós:

- `of-ecossistema`: 6 nós;
- `of-dcr`: 3 participantes;
- `of-fapi`: 4 participantes.

A natureza de `of-consentimento` já tinha sido feita na Fase 1.9.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `of-ecossistema` | 01 | topologia | estático | A lição são os papéis e quem confirma cada um: estrutura |
| `of-dcr` | 02 | sequencia | **animar** | Handshake de registro: o transmissor só devolve o `client_id` **depois** de conferir a SSA no diretório, e a ordem é a lição |
| `of-fapi` | 03 | sequencia | **animar** | PAR, consentimento, código, troca com PKCE e chamada vinculada: cada passo protege o seguinte |
| `of-consentimento` | 04 | estados | já animado | Confere nos testes da 1.9 |
| `of-iniciacao` | 07 | sequencia | já animado | Confere nos testes da 1.9 |
| `of-wt-ecossistema`, `of-wt-detentora` | 07 | topologia | já animado (walkthrough) | Camadas de `of-iniciacao-ponta-a-ponta` |

Resultado: 2 animações novas, uma no marco 02 e outra no marco 03, cada marco com 1 animado. São
4 animados em 7 arquivos, abaixo do teto de 50% para os "animar" da triagem (2 de 7). Nenhum
candidato novo a walkthrough.

## Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `of-ecossistema` | cliente | `cliente` | Quem consente |
| `of-ecossistema` | receptora (TPP), ITP (TPP) | `instituicao` | Instituições de fora, que chamam o banco |
| `of-ecossistema` | transmissora, detentora de conta | `gateway` | São **papéis do mesmo banco**, dentro do grupo "banco do cliente". Usar `instituicao` sugeriria duas instituições, contra a lição de que um banco exerce os dois papéis e cada chamada é feita num só. Cada papel é a fachada de API daquele papel |
| `of-ecossistema` | diretório | `identidade` | A autoridade que confirma quem é participante, com que papel e em que estado |
| `of-dcr` | TPP | `instituicao` | Participante de fora |
| `of-dcr` | transmissor (AS) | `identidade` | O servidor de autorização, que registra o cliente OAuth |
| `of-dcr` | diretório | `identidade` | Assina a SSA e publica o JWKS: a âncora de confiança. Os dois nós `identidade` se distinguem pelo papel (destaque × externo) |
| `of-fapi` | TPP | `instituicao` | Participante de fora |
| `of-fapi` | cliente | `cliente` | Quem autentica e consente |
| `of-fapi` | servidor de autorização | `identidade` | Emite o token |
| `of-fapi` | API de dados | `gateway` | A borda que confere o token e o certificado. É o mesmo ícone da "API de pagamentos" em `of-wt-detentora` |

## Animações e fontes

**`of-dcr`** (marco 02). Fontes: as seções "SSA" e "DCR" do marco, e a `descricao` do diagrama.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O TPP obtém do diretório a SSA, um JWT assinado pelo diretório | "A SSA [...] é um JWT assinado pelo diretório" |
| 2 | O TPP apresenta a SSA ao registro do transmissor, numa conexão mTLS | `descricao`: "Na conexão mTLS, apresenta a SSA ao endpoint de registro" |
| 3 | O transmissor busca no diretório o JWKS e o status atual da organização | "o status atual da organização que ela representa" |
| 3 (anotação) | SSA bem assinada de org revogada não vale | "uma SSA tecnicamente bem assinada, mas de uma organização já revogada, não deveria ser aceita" |
| 4 | Confere assinatura, emissor, expiração e se o certificado é da mesma organização | "verificar a assinatura [...], o emissor, a expiração" e, na `descricao`, "se o certificado de transporte é da mesma organização da SSA" |
| 5 | Só então devolve o client_id; atualizar e remover seguem o mesmo ciclo | "registrar, atualizar (metadados, chaves) e remover" |

**`of-fapi`** (marco 03). Fontes: as seções "PAR", "Token vinculado ao certificado" e
"`redirect_uri` exata, PKCE, `state` e `nonce`" do marco.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O TPP empurra o request object assinado pelo PAR e recebe uma referência opaca | "o cliente empurra os parâmetros [...] recebendo em troca uma referência opaca" |
| 2 | O cliente autentica e consente no servidor de autorização | `descricao`: "autentica e consente" |
| 3 | O código volta à redirect_uri exata, com state e nonce conferidos | Seção da `redirect_uri` exata, PKCE, `state` e `nonce` |
| 4 | Na troca, o TPP prova o PKCE e recebe um token vinculado ao certificado | `descricao`: "Na troca do código, o TPP prova o PKCE [...] e recebe um token vinculado ao certificado" |
| 5 | A API só aceita o token se a conexão atual usa o mesmo certificado | "verifica que o certificado da conexão atual é o mesmo que o vinculado" |
| 5 (anotação) | token copiado não serve sem a chave | "torna um token roubado (copiado de algum lugar) inútil para quem não também possui a chave privada" |

Nenhum dos dois diagramas tem `indicadores` ou `foco`.

## Pedidos ao player

Nenhum.
