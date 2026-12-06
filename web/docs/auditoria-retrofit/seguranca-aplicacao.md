# Retrofit de visuais — `seguranca-aplicacao`

**Onda:** 2.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 10 arquivos: 9 diagramas citados por marcos e a camada `sa-wt-code-pkce` do
walkthrough `sa-code-pkce-ponta-a-ponta`.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 32% (8/25) | 100% (25/25) |
| Natureza (`cmd/cobertura`) | 0% (0/5) | 100% (5/5) |
| Animados (citados por marco) | 2 | 4 |

Divergências do plano com o código:

- **Os ícones que já havia estavam em `sa-code-pkce-par` (3) e na camada `sa-wt-code-pkce` (5).**
  Ficavam sem ícone 17 nós, em 4 diagramas: `sa-broker` (4), `sa-ciba` (4), `sa-dfd-stride` (5)
  e `sa-ssrf` (4).
- **`sa-ciclo-da-chave` passou de 1100 px (1219) com a natureza e a animação**: o glifo soma
  20 px à célula. Sem tocar no teto, "destruída" desceu para baixo de "n-1: só verifica"; o diagrama
  ficou com 3 colunas.
- **3 fluxos ficam fora da catraca:** `sa-verificar-jws`, `sa-autorizacao` e
  `sa-cadeia-de-suprimentos`.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `sa-dfd-stride` | 01 | topologia | estático | O mapa das fronteiras de confiança é a lição; STRIDE se aplica a cada fluxo ao mesmo tempo |
| `sa-ssrf` | 03 | sequencia | **animar** | Duas cenas em sequência, o ataque e a mitigação, e a segunda só faz sentido depois da primeira |
| `sa-verificar-jws` | 04 | fluxo | estático | Lista de verificações em ordem; cabe numa leitura |
| `sa-code-pkce-par` | 05 | sequencia | já animado | Confere |
| `sa-broker` | 06 | topologia | estático | Estrutura de confiança transitiva |
| `sa-ciba` | 07 | sequencia | já animado | Confere |
| `sa-autorizacao` | 08 | fluxo | estático | Árvore de decisão |
| `sa-ciclo-da-chave` | 10 | estados | **animar** | A rotação é uma sequência no tempo (n assina, n-1 verifica, destruída), e o vazamento é outro caminho a partir da mesma chave ativa |
| `sa-cadeia-de-suprimentos` | 12 | fluxo | estático | Pipeline: estrutura |
| `sa-wt-code-pkce` | — | topologia | já animado (walkthrough) | Camada de `sa-code-pkce-ponta-a-ponta` |

Resultado: 2 animações novas, nos marcos 03 e 10, cada marco com 1 animado. São 2 "animar" em
10 arquivos (20%). Nenhum candidato novo a walkthrough.

## Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `sa-broker` | aplicação (RP) | `servico` | A aplicação que confia no broker |
| `sa-broker` | broker (Keycloak) | `identidade` | O provedor de identidade federado |
| `sa-broker` | IdP corporativo, IdP do parceiro | `identidade` | São provedores de identidade; o papel externo os separa do broker |
| `sa-ciba` | atendente | `pessoa` | Uma pessoa no balcão |
| `sa-ciba` | sistema interno | `servico` | O client OAuth |
| `sa-ciba` | servidor de autorização | `identidade` | Emite o `auth_req_id` e os tokens |
| `sa-ciba` | celular do titular | `cliente` | O dispositivo onde o titular aprova; o mesmo ícone do app no resto do curso |
| `sa-dfd-stride` | app do cliente | `cliente` | Fora da fronteira |
| `sa-dfd-stride` | PSP (webhook) | `instituicao` | Instituição de fora, que envia webhooks |
| `sa-dfd-stride` | pix-gateway, ledger-core | `servico` | Serviços internos |
| `sa-dfd-stride` | Postgres | `banco` | O banco |
| `sa-ssrf` | parceiro (atacante) | `instituicao` | O parceiro é uma instituição; o rótulo diz que ele ataca |
| `sa-ssrf` | pix-gateway | `servico` | O servidor que faz a requisição |
| `sa-ssrf` | egress allowlist | `rede` | Controle aplicado na camada de rede, como o marco insiste |
| `sa-ssrf` | metadados da nuvem | `plataforma` | Endpoint do provedor de nuvem, não da aplicação |

## Natureza

**Perspectiva adotada:** a da **chave**. Terminar a vida útil pelo caminho planejado é o bom
desfecho; ser revogada por vazamento é o ruim.

**Ponto de revisão:** "destruída" em verde pode soar estranho para quem lê a palavra isolada; o
glifo diz "confirmado", e o que se confirma é a rotação concluída sem downtime.

| Diagrama | Estado | Natureza | Raciocínio |
|---|---|---|---|
| `sa-ciclo-da-chave` | gerada | `neutro` | Início do ciclo |
| `sa-ciclo-da-chave` | ativa: assina | `neutro` | Operação normal, sem espera por terceiros |
| `sa-ciclo-da-chave` | n-1: só verifica | `neutro` | Espera os tokens em voo expirarem: um prazo conhecido, não um resultado desconhecido. Por isso não é `indeterminado` |
| `sa-ciclo-da-chave` | destruída | `sucesso` | Final: a rotação terminou como planejado |
| `sa-ciclo-da-chave` | revogada | `falha` | Final: a chave vazou |

## Animações e fontes

**`sa-ssrf`** (marco 03). Fontes: a seção "SSRF, a falha que a nuvem promoveu a crítica" e a
`descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O parceiro cadastra um callback que aponta para 169.254.169.254 | "a **URL de callback fornecida pelo parceiro** [...] e a URL é atacante-controlada" e "frequentemente em `169.254.169.254`" |
| 2 | Sem allowlist, o próprio servidor chama o callback de dentro da rede | `descricao`: "é o próprio servidor que faz a requisição, de dentro da rede" |
| 3 | O endpoint de metadados devolve a credencial da instância | "devolve credencial da instância para quem conseguir fazer o servidor requisitá-lo" |
| 4 | Com egress allowlist na rede, a mesma chamada não sai: destino fora da lista | "**egress allowlist** — o serviço só consegue abrir conexão de saída para destinos explicitamente permitidos, aplicada na camada de rede" |

Fonte primária: OWASP *Server Side Request Forgery Prevention Cheat Sheet*, nas fontes do marco
(<https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html>).

**`sa-ciclo-da-chave`** (marco 10). Fontes: as seções "Rotação sem downtime" e "Revogação e
vazamento", e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A chave é gerada | `descricao`: "A chave é gerada e passa a assinar" |
| 2 | Publicada, ela passa a assinar | Idem |
| 3 | Na rotação, a nova assina e esta só verifica os tokens em voo, pelo kid | "**duas versões válidas simultâneas** (a `n` e a `n-1`) [...] o mecanismo do `kid`" |
| 4 | Expirados os tokens assinados por ela, a chave antiga é destruída | `descricao`: "Expirados esses tokens, a chave antiga é destruída" |
| 5 | Outro caminho: a chave vaza e é revogada de emergência, pelo playbook | "um **playbook de rotação de emergência** escrito com antecedência" |

Fonte primária: OWASP *Secrets Management Cheat Sheet*, nas fontes do marco
(<https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html>).

Nenhum dos dois diagramas tem `indicadores` ou `foco`.

## Pedidos ao player

Nenhum.
