# Retrofit de visuais — `conectividade-multicloud`

**Onda:** 3.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 13 diagramas, todos citados por marcos, e nenhum walkthrough.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/40) | 100% (40/40) |
| Natureza (`cmd/cobertura`) | 0% (0/11) | 100% (11/11) |
| Animados (citados por marco) | 2 | 4 |

Divergências do plano com o código:

- **Nenhum dos dois diagramas `estados` declara `finais`.** `cm-bgp-sessao` é um ciclo: a sessão
  sempre volta a IDLE. `cm-parceiro` termina em DESLIGADO pelo título, mas o arquivo não o declara
  final. Não acrescentei `finais`, que mudaria o conteúdo. Uma consequência: `indeterminado` não
  serve em nenhum dos dois, porque a regra exige caminho até um estado final.
- **Dois diagramas passaram de 1100 px com os ícones.** Nenhum teto subiu; os dois encurtaram
  rótulos:
  - `cm-caminho` (1113 px): "ExpressRoute Gateway" virou "gateway do ER", como o "circuito ER" do
    mesmo diagrama. O nome completo continua nos marcos 04, 06 e 10;
  - `cm-failover` (1173 px): "attachment · SP" e "attachment · metro 2" viraram "VLAN · SP" e
    "VLAN · metro 2", porque o recurso é o VLAN attachment.
- **3 fluxos e 2 gráficos ficam fora da catraca.**

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `cm-decisao` | 01 | fluxo | estático | Árvore de decisão |
| `cm-faixas` | 02 | topologia | estático | O NAT e as duas faixas, lidos de uma vez |
| `cm-bgp-sessao` | 03 | estados | **animar** | A ordem do handshake é a lição, e o diagnóstico ("presa em ACTIVE") depende de saber onde a sessão parou |
| `cm-provisionamento` | 04 | sequencia | **animar** | O título já diz: é a ordem que leva do pedido à rota, com duas organizações e duas chaves |
| `cm-caminho` | 05 | topologia | estático | O caminho privado: estrutura |
| `cm-iac` | 06 | fluxo | estático | Pipeline |
| `cm-camadas` | 07 | sequencia | já animado | Confere |
| `cm-zona-parceiros` | 08 | topologia | estático | Os três pontos de filtro, vistos juntos |
| `cm-parceiro` | 09 | estados | estático | Ciclo curto, lido de uma vez; a lição é que ele termina em DESLIGADO provado |
| `cm-failover` | 10 | topologia | já animado | Confere, com os rótulos novos |
| `cm-p99` | 11 | grafico | estático | Curva |
| `cm-custo` | 12 | grafico | estático | Curva |
| `cm-game-day` | 13 | fluxo | estático | Procedimento |

Resultado: 2 animações novas, nos marcos 03 e 04, cada um com 1 animado. São 2 "animar" em 13
arquivos (15%). Nenhum candidato novo a walkthrough.

## Ícones

É uma trilha de rede: roteadores, circuitos, attachments, gateways de VPN e faixas de endereço
usam `rede`.

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| todos | ledger-core | `servico` | O serviço da fin-platform |
| todos | API de score | `servico` | O serviço do fornecedor; o papel externo diz de quem é |
| `cm-camadas` | VPN Gateway (Azure), FCR, HA VPN (Google) | `rede` | Equipamentos de rede |
| `cm-caminho` | gateway do ER, circuito ER, Fabric Cloud Router, VLAN attachment, Cloud Router | `rede` | Idem |
| `cm-caminho` | parceiro 2 | `instituicao` | Outra instituição no mesmo FCR |
| `cm-failover` | ER, FCR e VLAN dos dois metros, VPN pela internet | `rede` | Idem |
| `cm-faixas` | NAT na borda, as duas faixas 100.64 | `rede` | O NAT e as faixas de endereço que cada lado enxerga |
| `cm-provisionamento` | fin-platform | `pessoa` | O time que faz os pedidos nos portais e passa as chaves |
| `cm-provisionamento` | Azure, Google Cloud | `plataforma` | Provedores de nuvem |
| `cm-provisionamento` | Equinix Fabric | `rede` | O fabric de interconexão |
| `cm-provisionamento` | fornecedor | `instituicao` | A outra organização, com a outra chave |
| `cm-zona-parceiros` | firewall: nega tudo | `gateway` | O ponto de controle na borda da zona |
| `cm-zona-parceiros` | borda Azure, FCR, rede corporativa, Cloud Router | `rede` | Pontos de filtro e redes |
| `cm-zona-parceiros` | parceiro B | `instituicao` | Outra instituição |

## Natureza

**Perspectiva adotada:** a da **sessão** em `cm-bgp-sessao` e a do **parceiro** em `cm-parceiro`.

**Ponto de revisão:** DESLIGADO em verde. A lição do marco 09 é que o fim correto do ciclo é o
desligamento provado; a leitura é a mesma de "destruída" em `sa-ciclo-da-chave`.

| Diagrama | Estado | Natureza | Raciocínio |
|---|---|---|---|
| `cm-bgp-sessao` | IDLE | `neutro` | Ponto de partida e de retorno |
| `cm-bgp-sessao` | CONNECT | `externo` | Tenta abrir o TCP: depende do vizinho responder |
| `cm-bgp-sessao` | ACTIVE | `falha` | "a sessão está em `Active` quer dizer que nem o TCP se estabeleceu" (marco 03). Não é final: tenta de novo. `indeterminado` não serve, porque o diagrama não tem final |
| `cm-bgp-sessao` | OPENSENT | `externo` | Mandou o OPEN e espera o vizinho aceitar |
| `cm-bgp-sessao` | OPENCONFIRM | `externo` | Espera o KEEPALIVE do vizinho |
| `cm-bgp-sessao` | ESTABLISHED | `sucesso` | Só ali as rotas são trocadas |
| `cm-parceiro` | PROPOSTO, CONTRATADO | `neutro` | Etapas internas, sem espera por terceiro |
| `cm-parceiro` | CONECTADO | `neutro` | Operação normal, como "ativa" em `sa-ciclo-da-chave` |
| `cm-parceiro` | EM REVISÃO | `neutro` | Decisão interna com data marcada, não resultado desconhecido |
| `cm-parceiro` | DESLIGADO | `sucesso` | O fim provado do ciclo, que o título contrapõe ao "esquecido" |

## Animações e fontes

**`cm-bgp-sessao`** (marco 03). Fontes: o parágrafo da sessão BGP, a seção "`max-prefix`: o
disjuntor" e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A sessão começa em IDLE | `descricao`: "A sessão começa em IDLE" |
| 2 | start: ela tenta abrir o TCP na porta 179 | "abrem uma **sessão** sobre TCP na porta 179" |
| 3 | O TCP falha: espera em ACTIVE e tenta de novo; senha errada costuma prender aqui | `descricao`: "Se o TCP falha, espera em ACTIVE e tenta de novo; uma senha errada costuma deixar a sessão presa aqui" |
| 4 | Com o TCP aberto, os roteadores trocam OPEN, com ASN e parâmetros | `descricao`: "os roteadores trocam a mensagem OPEN, com ASN e parâmetros" |
| 5 | Aceito o OPEN, eles confirmam com um KEEPALIVE | `descricao`: "Aceito o OPEN, confirmam com um KEEPALIVE" |
| 6 | Só em ESTABLISHED as rotas são trocadas | "passam por estados até `Established`: só ali trocam rotas" |
| 7 | Estourar o max-prefix ou o hold timer devolve a IDLE: todas as rotas somem | "se o **hold timer** expira [...] a sessão cai e todas as rotas aprendidas dele somem" e "Passou do limite, a sessão cai" |

Fonte primária: RFC 4271, nas fontes do marco (<https://www.rfc-editor.org/rfc/rfc4271>).

**`cm-provisionamento`** (marco 04). Fontes: as seções de ExpressRoute e Partner Interconnect do
marco e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | O fin-platform cria o circuito ExpressRoute e recebe a service key: a cobrança começa | "o Azure devolve a **service key** [...] A cobrança do circuito começa quando a service key é emitida". O marco marca esse ponto como **conferir** os termos vigentes, e a legenda não vai além do que o diagrama já dizia na nota |
| 2 | Do outro lado, o fornecedor cria o VLAN attachment e manda a pairing key | "Ao criar o attachment, o Google devolve uma **pairing key**" |
| 3 | Com a service key, a conexão do Fabric leva o circuito a Provisioned | "`NotProvisioned` → `Provisioning` → `Provisioned`. Só o provedor o muda, quando conclui o lado dele com a service key" |
| 4 | Com a pairing key, a segunda conexão deixa o attachment em PENDING_CUSTOMER | `descricao`: "o attachment vai a PENDING_CUSTOMER" |
| 5 | Só o fornecedor ativa o attachment | `descricao`: "só o fornecedor o ativa" |
| 6 | Por último, o private peering e a ligação do gateway: só então há rota | "Só com o provedor em `Provisioned` dá para configurar o **private peering**" e, na `descricao`, "só então há rota" |

Fonte primária: "ExpressRoute workflows" da documentação do Azure, nas fontes do marco
(<https://learn.microsoft.com/azure/expressroute/expressroute-workflows>).

Nenhum dos dois diagramas tem `indicadores` ou `foco`.

## Pedidos ao player

Nenhum.
