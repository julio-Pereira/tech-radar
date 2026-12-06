# Retrofit de visuais — `entrega-continua-e-devops`

**Onda:** 3.

Parte da [auditoria do retrofit de visuais](../AUDITORIA-retrofit-visuais.md): a re-auditoria,
a triagem, os ícones, a natureza, as animações, as divergências e os pedidos ao player desta
trilha.

## Re-auditoria

A trilha tem 7 diagramas, todos citados por marcos, e nenhum walkthrough.

| | Antes | Depois |
|---|---|---|
| Ícones (`cmd/cobertura`) | 0% (0/19) | 100% (19/19) |
| Natureza (`cmd/cobertura`) | 0% (0/5) | 100% (5/5) |
| Animados (citados por marco) | 2 | 3 |

Divergências do plano com o código:

- **O marco 07 já tem 2 animados** (`ec-canario` e `ec-canary-vs-ab`), que é o teto.
- **`ec-canary-vs-ab` passou para 1127 px com os ícones.** As duas arestas com rótulo mais longo na
  mesma linha encurtaram: "linha de base" virou "base" e "id do cliente" virou "por id". A legenda do
  passo 3 continua dizendo "linha de base". O diagrama ficou com cerca de 1043 px.
- **3 fluxos ficam fora da catraca:** `ec-pipeline`, `ec-iac` e `ec-mudanca-regulada`.

## Triagem

| Diagrama | Marco | Tipo | Classe | Motivo |
|---|---|---|---|---|
| `ec-pipeline` | 02 | fluxo | estático | Os estágios da esteira: estrutura |
| `ec-promover` | 05 | topologia | estático | Um único digest para dois ambientes, visto de uma vez |
| `ec-iac` | 06 | fluxo | estático | Pipeline de infraestrutura |
| `ec-canario` | 07 | estados | já animado | Confere |
| `ec-canary-vs-ab` | 07 | topologia | já animado | Confere, com os rótulos novos |
| `ec-migrar-antes` | 08 | sequencia | **animar** | A ordem é a lição: expandir, conviver com o N-1, implantar o N e só depois contrair |
| `ec-mudanca-regulada` | 09 | fluxo | estático | Fluxo de aprovação |

Resultado: 1 animação nova, no marco 08. É 1 "animar" em 7 arquivos (14%). Nenhum candidato novo a
walkthrough.

## Ícones

| Diagrama | Nó | Ícone | Raciocínio |
|---|---|---|---|
| `ec-canary-vs-ab` | requisições, clientes | `cliente` | Quem chega |
| `ec-canary-vs-ab` | v1 estável, v2 canário, variantes A e B | `servico` | Versões da aplicação |
| `ec-canary-vs-ab` | flag do cliente | `servico` | O serviço que avalia a flag |
| `ec-canary-vs-ab` | decisor, análise no fim | `job` | Rodam por janela ou no fim do período, não por requisição |
| `ec-migrar-antes` | pipeline | `job` | Execução da esteira |
| `ec-migrar-antes` | banco | `banco` | O banco |
| `ec-migrar-antes` | app N-1, app N | `servico` | As duas versões do app |
| `ec-promover` | commit, imagem @sha256, config por ambiente | `arquivo` | Artefatos: o código, a imagem imutável e a configuração injetada |
| `ec-promover` | build uma vez | `job` | Execução do build |
| `ec-promover` | homologação, produção | `plataforma` | Ambientes |

## Natureza

**Perspectiva adotada:** a da **versão nova** no canário.

| Diagrama | Estado | Natureza | Raciocínio |
|---|---|---|---|
| `ec-canario` | IMPLANTADO | `neutro` | No ambiente, ainda sem tráfego |
| `ec-canario` | OBSERVANDO | `neutro` | A decisão é uma função nossa sobre a janela, não um resultado de terceiro: o mesmo critério do bloqueio cautelar em `pagamentos-e-liquidacao` |
| `ec-canario` | SEGURADO | `indeterminado` | Sinal inconclusivo, resolvido por mais uma janela; volta a OBSERVANDO e alcança PROMOVIDO ou REVERTIDO, como a regra exige |
| `ec-canario` | PROMOVIDO | `sucesso` | Final |
| `ec-canario` | REVERTIDO | `falha` | Final |

## Animações e fontes

**`ec-migrar-antes`** (marco 08). Fontes: as seções "*Expand/contract* automatizado" e "Matriz de
compatibilidade" do marco, e a `descricao`.

| Passo | Legenda | Fonte |
|---|---|---|
| 1 | A pipeline aplica primeiro a migração de expansão, que adiciona sem remover | "adicionar o novo sem remover o antigo" e, na `descricao`, "A pipeline aplica primeiro a migração de expansão" |
| 2 | O app N-1 continua lendo e escrevendo contra o schema já migrado | "a versão anterior do app (N-1) continua funcionando corretamente contra o schema já migrado para N?" |
| 3 | Só então o app N é implantado e passa a usar a coluna nova | `descricao`: "Só então o app N é implantado e passa a usar a coluna nova" |
| 4 | A contração vem numa migração posterior, quando nenhum N-1 roda mais | `descricao`: "A contração [...] vem numa migração posterior, quando nenhum N-1 roda mais" |

Fonte primária: *Continuous Delivery*, nas fontes do marco (<https://continuousdelivery.com/>).

O diagrama não tem `indicadores` nem `foco`.

## Pedidos ao player

Nenhum.
