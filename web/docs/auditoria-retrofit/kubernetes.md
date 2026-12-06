# Retrofit de visuais — `kubernetes`

**Onda:** 3.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 14 arquivos: 12 diagramas citados por marcos e as camadas `k8s-wt-cluster` e
`k8s-wt-node` do walkthrough `k8s-do-apply-ao-pod-ready`.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 29% (20/68) | 100% (68/68) |
| Natureza (`cmd/cobertura`) | — | — |
| Animados (citados por marco) | 5 | 6 |

Divergências do plano com o código:

- **Nenhum diagrama `estados`.** Natureza não se aplica.
- **Os ícones que já havia estavam em `k8s-control-plane` (7) e nas duas camadas do walkthrough.**
  Ficavam sem ícone 48 nós, em 9 diagramas. Os dois fluxos (`k8s-escala-por-lag` e
  `k8s-operator`) ficam fora da catraca.
- **Três diagramas passaram de 1100 px com os ícones.** Nenhum teto subiu; os três mudaram de
  layout:
  - `k8s-deployment-e-service` (1152 px): o Service desceu para baixo dos pods, e o diagrama
    ficou com 3 colunas;
  - `k8s-gitops` (1152 px): o cluster desceu para baixo do Argo CD e o `kubectl edit` foi para
    o lado dele, também em 3 colunas;
  - `k8s-rolling-update` (1139 px): com ícone, 5 colunas não cabem nem com o rótulo mais curto
    (40 + 4 × (160 + 56) + 160 + 40 = 1104 px). Os 5 pods passaram a uma coluna dentro do
    Deployment, com o Service à esquerda, no meio. A animação não muda.
- **Os marcos 06 e 13 já tinham 2 animados cada**, que é o teto: `k8s-gitops` (13) fica estático
  por isso.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `k8s-control-plane` | 01 | topologia | estático | O walkthrough `k8s-do-apply-ao-pod-ready` já anima o caminho do apply ao pod |
| `k8s-deployment-e-service` | 02 | topologia | estático | A hierarquia de objetos e o selector: estrutura |
| `k8s-gateway-api` | 04 | topologia | estático | Quem é dono de cada objeto: estrutura |
| `k8s-rolling-update` | 06 | topologia | já animado | Confere com o novo layout |
| `k8s-terminacao-do-pod` | 06 | sequencia | já animado | Confere |
| `k8s-escala-por-lag` | 07 | fluxo | já animado | Confere |
| `k8s-operator` | 08 | fluxo | estático | O laço de reconciliação, lido de uma vez |
| `k8s-rbac-e-identidade` | 10 | topologia | estático | Mapa de permissões dentro e fora do cluster |
| `k8s-default-deny-e-mtls` | 11 | topologia | **animar** | O marco ensina na ordem: fecha tudo, abre o necessário, o DNS quebra primeiro, e o pod sem policy continua de fora |
| `k8s-blue-green` | 13 | topologia | já animado | Confere |
| `k8s-canary-com-analise` | 13 | topologia | já animado | Confere |
| `k8s-gitops` | 13 | topologia | estático | O marco 13 já tem 2 animados |
| `k8s-wt-cluster`, `k8s-wt-node` | — | topologia | já animado (walkthrough) | Camadas de `k8s-do-apply-ao-pod-ready` |

Resultado: 1 animação nova, no marco 11. É 1 "animar" em 14 arquivos. Nenhum candidato novo a
walkthrough.

## Ícones

Objetos declarativos do Kubernetes (Deployment, ReplicaSet, GatewayClass, HTTPRoute, RoleBinding,
ClusterRole, AnalysisTemplate, os ConfigMaps) usam `arquivo`: são manifestos guardados na API, e
`arquivo` é o ícone de "arquivos e objetos". Por isso não há Pedido ao player. Os componentes do
control plane seguem `k8s-control-plane`, que já usava `plataforma`.

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `k8s-blue-green`, `k8s-canary-com-analise`, `k8s-deployment-e-service`, `k8s-gateway-api`, `k8s-rolling-update` | Service, tráfego do pix-gateway | `rede` | O Service é um IP virtual que distribui conexões; o mesmo ícone do kube-proxy no walkthrough |
| `k8s-blue-green` | blue v1, green v2 | `servico` | Conjuntos de pods da aplicação |
| `k8s-canary-com-analise` | estável v1, canário v2 | `servico` | Idem |
| `k8s-canary-com-analise` | AnalysisTemplate | `arquivo` | Objeto declarativo |
| `k8s-canary-com-analise` | Prometheus | `banco` | Base de séries temporais consultada pela análise |
| `k8s-default-deny-e-mtls` | Gateway (borda) | `gateway` | A entrada do cluster |
| `k8s-default-deny-e-mtls` | pix-gateway, ledger-core, outro pod | `servico` | Pods da aplicação |
| `k8s-default-deny-e-mtls` | kube-dns | `rede` | Resolução de nomes |
| `k8s-deployment-e-service` | Deployment, ReplicaSet v1 e v2 | `arquivo` | Objetos declarativos |
| `k8s-deployment-e-service`, `k8s-gateway-api` | pods | `servico` | O ícone dos containers do pod em `k8s-control-plane` |
| `k8s-gateway-api` | GatewayClass, HTTPRoute | `arquivo` | Objetos declarativos |
| `k8s-gateway-api` | Gateway | `gateway` | A borda que a plataforma opera |
| `k8s-gitops` | CI: sem credencial | `job` | Execução de pipeline |
| `k8s-gitops` | PR: autor ≠ revisor | `pessoa` | A lição é a revisão por outra pessoa |
| `k8s-gitops` | repo de config (Git) | `arquivo` | Os manifestos versionados |
| `k8s-gitops` | Argo CD, cluster | `plataforma` | Infraestrutura da plataforma |
| `k8s-gitops` | kubectl edit à mão | `cliente` | O mesmo ícone do `kubectl` em `k8s-control-plane` |
| `k8s-rbac-e-identidade` | SA pix-gateway, token OIDC projetado, IAM do provedor, credencial temporária | `identidade` | A cadeia de identidade de workload, do cluster ao provedor |
| `k8s-rbac-e-identidade` | RoleBinding, ClusterRole, get configmaps | `arquivo` | Objetos e recursos da API |
| `k8s-rbac-e-identidade` | Secret Manager | `banco` | Guarda os segredos |
| `k8s-rolling-update` | pods v1 e vaga do surge | `servico` | Pods da aplicação |
| `k8s-terminacao-do-pod` | cliente | `cliente` | Quem chama |
| `k8s-terminacao-do-pod` | kube-proxy | `rede` | O mesmo ícone do walkthrough |
| `k8s-terminacao-do-pod` | API server, kubelet | `plataforma` | Os mesmos de `k8s-control-plane` |
| `k8s-terminacao-do-pod` | pod pix-gateway | `servico` | O pod |

## Animações e fontes

**`k8s-default-deny-e-mtls`** (marco 11). Fontes: as seções "Default-deny primeiro" e "O DNS é a
primeira coisa que quebra" do marco, e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A default-deny isola todos os pods do namespace: nada entra e nada sai | "Sem `ingress:` nem `egress:` declarados, nada entra e nada sai" |
| 2 | Abre-se o necessário: a borda entra no pix-gateway pelo ingress | `descricao`: "Depois abre-se o necessário. O pix-gateway recebe tráfego da borda" |
| 3 | A saída para o DNS também é liberada, ou é a primeira coisa que quebra | "O DNS é a primeira coisa que quebra [...] O egress bloqueado impede o pod de alcançar o CoreDNS" |
| 4 | Egress no gateway e ingress no ledger: o salto vai em mTLS | "conexão precisa de egress na origem **e** ingress no destino" e, na `descricao`, "com o mesh o salto vai em mTLS" |
| 5 | Outro pod do namespace, sem policy que o permita, não alcança o ledger-core | `descricao`: "Um outro pod do namespace, sem policy que o permita, não alcança o ledger-core" |
| 5 (anotação) | sem policy, bloqueado | Idem |

Fonte primária: "Network Policies" da documentação do Kubernetes, nas fontes do marco
(<https://kubernetes.io/docs/concepts/services-networking/network-policies/>).

O diagrama não tem `indicadores` nem `foco`.

## Pedidos ao player

Nenhum.
