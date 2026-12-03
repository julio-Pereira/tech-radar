# Auditoria — Câmera por passo, semântica de estados e stepper no player (Fase 1.9)

Plano: "Câmera por passo, semântica de estados e stepper no player (Fase 1.9)", a partir do
relatório do Julio "Análise Crítica e Plano de Engenharia — Animação Pix Ponta a Ponta (SPI)", de
28 nov 2026. Base: `main` em `fd4d97b`. Onde o plano diverge do código, o código vence e a
divergência fica aqui.

## 1. PR 1 — Diagnóstico (§8, item 1)

### 1.1 O diagrama e o marco reais

O relatório fala em "Marco 08". O diagrama da máquina de estados (`VALIDADO → EM_TRANSITO →
ENVIADO_AO_SPI → EM_VERIFICACAO / LIQUIDADO / REVERTIDO`) é **`system-design/sd-pix-estados`**,
citado no marco **09**, `caso-pix-ponta-a-ponta`. Ele é do tipo `estados`, tem 6 nós em 4 colunas,
natural de 1100 × 256, e 6 passos de animação.

### 1.2 Re-auditoria de `main`

| Ponto do plano | Estado no código |
| --- | --- |
| Diagramas "com `passos`" | O campo se chama **`animacao`** (Fase 1.6). `passos` é o nome dos nós de um `fluxo`. O plano diz `passos` querendo dizer `animacao`; os novos campos (`foco`, `indicadores`) entram em cada item de `animacao`. Há **35** diagramas com `animacao`: 18 `sequencia`, 8 `estados`, 6 `topologia` e 3 `fluxo`. |
| Terminal com borda dupla | Declarado no nível do diagrama, em `finais: [liquidado, revertido]`, não por estado. O renderer desenha um `rect.diagrama-no-final` interno. A regra "indeterminado nunca é `terminal: true`" (§4.2) vira **"indeterminado nunca está em `finais`"**. |
| Temas claro e escuro | **Um tema só**, como já registrado na Fase 1.8 (`AUDITORIA-icones-e-metricas.md`, §1). Os tokens `--sem-*` (§4.3) nascem só para o tema do site; "nos dois temas" vira "no tema do site". |
| Sprite da 1.8 | Existe: `web/assets/icones.svg` (13 símbolos, 892 B gzip, teto 4 KB). Os glifos `i-est-*` entram nele. |
| Layout | Feito no **front** (`diagram.js`), com o espelho em Go (`diagrams_layout.go`) só para validar. O foco da câmera (§3.2) se calcula no cliente com `getBBox()`, como o plano prevê. |
| Atalhos `←`, `→`, `Espaço` | Existem no player da 1.6 (`diagram-player.js`) e no do walkthrough. No "Ampliar", o player espelho recebe o mesmo `keydown`. |

### 1.3 O corte, reproduzido

Caso Pix, passo 4, "Ampliar" a 844 × 390, no Chromium:

- O diálogo mede 844 × 390. O cabeçalho ocupa 71 px (o título quebra em duas linhas) e o player, 86 px. Sobram **232 px** para a área do diagrama, 59% da altura.
- O "Ampliar" desenha o SVG em **tamanho natural, 1:1** (1100 × 256), dentro de uma área com rolagem de 812 × 200 úteis.
- `LIQUIDADO` e `EM_VERIFICACAO` começam em x = 929 e ficam **inteiros fora** da área. No passo 4, o estado atual é justamente `EM_VERIFICACAO`.
- No print do relatório, o leitor já tinha rolado para a direita, e por isso o corte aparece em `EM_TRANSITO`, à esquerda. A causa é a mesma.

**A causa:** o "Ampliar" mostra o diagrama em 1:1 e deixa a rolagem por conta do leitor. "Ajustar à tela" é o único enquadramento que mostra tudo, e nele o rótulo fica com 8,9 px. O teste "rótulos dentro do `viewBox`" passa porque o `viewBox` está certo: o que corta é a **área visível do contêiner**, como o plano antecipou (§3.4).

### 1.4 Medida em todos os 35 diagramas com animação

Feita com `spikes/player-camera/medir.spec.js` (config própria, fora do CI). Os dados estão em
`spikes/player-camera/medidas.json`.

| Viewport | "Ampliar" corta (de 35) | Inline rola na horizontal | Legível em "Ajustar à tela" (rótulo ≥ 12 px) | Menor rótulo ajustado (mín. / mediana) | Altura do diagrama no "Ampliar" |
| --- | --- | --- | --- | --- | --- |
| 360 × 740 | 35 | 35 | 0 | 3,6 / 4,8 px | 66–74% |
| 740 × 360 | 35 | 19 | 0 | 3,1 / 4,1 px | 56–61% |
| 844 × 390 | 34 | 10 | 1 | 3,7 / 5,0 px | 59–64% |
| 1280 × 800 | 6 | 0 | 29 | 11,5 / 12 px | 83% |

O que isso muda no plano:

1. **"Caber primeiro" (§3.1) separa bem desktop de celular.** No desktop, 29 dos 35 diagramas cabem legíveis e a câmera não se moveria. No celular, nenhum cabe, nem deitado. Lá a câmera sempre enquadra o foco do passo.
2. **No celular, o foco pode não caber nem em 1:1.** No caso Pix a 360 × 740, o foco do passo 4 (`ENVIADO_AO_SPI → EM_VERIFICACAO`, mais o rótulo "timeout") vai de x = 638 a x = 1076 nas coordenadas do desenho. São 438 unidades, que viram 486 com a margem de 24 de cada lado, contra 328 px úteis. A regra do plano já cobre isso: o zoom nunca passa de 1:1 nem fica menor que o enquadramento completo. A câmera enquadra o foco na maior escala que caiba (≈ 0,67, rótulo de 8 px). Isso é melhor que os 3,6 px de "Ajustar à tela", mas fica abaixo de 12 px, e eu registro assim, sem prometer mais.
3. **A meta de 65% da altura (§6.2) falha hoje nos dois celulares deitados:** 56–61% a 740 × 360 e 59–64% a 844 × 390. O cabeçalho em duas linhas e o player com legenda são a causa, o que confirma o item 5.

### 1.5 Orçamentos (gzip), antes da Fase 1.9

| Arquivo | Hoje | Teto |
| --- | ---: | ---: |
| `diagram.js` + `diagram-svg.js` | 8.092 B | 10.000 |
| `diagram-player.js` | 2.340 B | 4.000 |
| `diagram-core.js` (compartilhado) | 1.591 B | — (vai junto dos players) |
| `diagram-zoom.js` | 1.276 B | 1.500 |
| `walkthrough-player.js` | 5.916 B | 6.000 |
| `walkthrough-metricas.js` | 838 B | 1.000 |
| `diagram-chart.js` | 3.133 B | 3.500 |
| `assets/icones.svg` | 892 B | 4.000 |

O `diagram-player.js` tem folga para a câmera e o stepper (1,6 KB). O `diagram-zoom.js` tem só 224 B, e o "Ampliar" vai precisar de mais (cabeçalho em uma linha, "Seguir o passo"). O `walkthrough-player.js` tem 84 B, então a câmera na visão do walkthrough (item 7) teria de vir num módulo próprio, como as métricas da 1.8.

## 2. PR 2 — Câmera por passo (§3)

### O que entra

- **`diagram-camera.js`**, um módulo próprio que o `diagram-player.js` importa: 1.728 B gzip, com teto de 2 KB em `diagram-budget.spec.js`. Com a câmera junto, o player passaria dos 4 KB (4.045 B). Como o §7 do plano manda, ela foi para um módulo com teto próprio, que o walkthrough poderá reusar no item 7. O `diagram-player.js` fica em 2.809 B.
- **Interpolação:** o `viewBox` é interpolado por `requestAnimationFrame` em 280 ms, com *ease-out* cúbico. Uma troca nova cancela a anterior. Com `prefers-reduced-motion` a troca é instantânea. O que muda é um atributo, nunca um `style`.
- **Foco do passo**, derivado no cliente com `getBBox()` (o layout é do front, §1.2):
  - `estados`: `atual`, as pontas da `transicao` e a aresta dela, com o rótulo.
  - `topologia` e `fluxo`: os nós cujo estado mudou em relação ao passo anterior, mais as pontas e as arestas dos `fluxos`.
  - `sequencia`: as mensagens reveladas no passo e os cabeçalhos dos participantes delas. Para isso o participante ganhou `data-part` no `drawSequence`, sem virar `data-id`, para não entrar nos estados do player.
  - O campo opcional `foco: [ids]` num passo de `animacao` sobrescreve o foco derivado. O build falha se um id não existir (`TestAnimacaoFoco`, com casos em grafo e em sequência).
- **Enquadramento:** margem de 24, zoom de no máximo 1:1 e nunca menor que o enquadramento completo, centrado no foco e preso aos limites do desenho.
- **"Ajustar à tela":** mostra o desenho inteiro e suspende a câmera.
- **Arrastar:** com o ponteiro, mais de 4 px, move o `viewBox` e suspende a câmera. Em ambos os casos aparece "Seguir o passo", e a próxima troca de passo não move a câmera de volta: o leitor manda.

### Divergência: quando a câmera "cabe" (§3.1)

O plano pede "o menor rótulo com ≥ 12 px" para a câmera ficar parada. Os rótulos de aresta têm 12 px em 1:1, então essa regra só aceitaria o desenho em 100% ou mais. No desktop, a figura inline mostra os diagramas largos entre 80% e 100% do natural (regra C1, em produção desde a Fase 1.5), sem corte. Pela regra de 12 px, a câmera **se moveria no desktop**, o que contradiz o aceite "no desktop, quando o diagrama cabe legível, a câmera não se move".

A regra adotada é a que já vale para o leitor: **cabe quando a figura não rola**.
- **Inline:** sem a câmera, a área tem rolagem horizontal? Se tem, a câmera liga. Uma primeira versão comparava a largura com 80% do natural e errava por 3 a 4 px nos arredondamentos das classes `diagrama-lN`, cortando a ponta direita de três diagramas a 740 px. A medida direta resolve isso.
- **"Ampliar":** cabe quando o desenho inteiro aparece a 80% ou mais. Nesse caso ele é mostrado inteiro e escalado à área, nunca em 1:1 com rolagem, que era a causa do corte (§1.3).

### O que a câmera não faz

- **Pinça (*pinch-zoom*):** no celular, o gesto é o zoom da página, do navegador, e não um zoom do diagrama. O leitor tem "Ajustar à tela" e o arrasto. Um zoom próprio por pinça fica fora deste PR.
- **Visão do walkthrough:** não tem câmera. É o item 7, opcional, com o ok do Julio (feito no §7).
- **Altura da figura inline:** com a câmera ligada, a figura tem altura fixa de 15rem (240 px), para não pular de altura a cada passo.

### `diagram-camera.spec.js`

O teste percorre os 35 diagramas com `animacao`, todos os passos, nos 4 viewports do plano, inline e no "Ampliar". Ele deriva o foco **por conta própria** a partir do JSON compilado, sem ler de volta o que o player calculou. Cada elemento do foco tem de ficar inteiro dentro do retângulo visível do contêiner, com tolerância de 1 px. São 140 combinações; com a regra de 80% da primeira versão, 3 falhavam a 740 × 360, e com a medida direta passam todas.

Testes adicionais:
- no desktop, o caso Pix não move a câmera em nenhum dos 6 passos;
- o arrasto suspende a câmera, o passo seguinte não a move, e "Seguir o passo" a retoma;
- "Ajustar à tela" mostra `0 0 1100 256` e exibe "Seguir o passo".

### Tempo de CI (decisão do Julio, 28 nov 2026)

Com a matriz completa nos três motores, a câmera somava 432 execuções, e o e2e do #202 passou de 23 minutos, contra 15 a 18 antes. Decisão: o **Chromium roda a matriz completa**; **Firefox e WebKit rodam só 844 × 390**, o cenário do relatório, em todos os 35 diagramas, mais os testes de arrasto, de "Ajustar à tela" e do desktop.

A conta da câmera (`getBBox` e o `viewBox`) é a mesma em todo motor. O que muda é a renderização, e um viewport por motor pega essa diferença. As combinações de fora aparecem como `skipped` com o motivo. Isso reduz a cobertura de motores por tempo, não esconde falha: antes do corte, a matriz completa passou nos três motores (846 de 846).

## 3. PR 3 — Natureza, glifos e tokens (§4)

### O que entra

- **Compilador** (`diagrams_natureza.go`):
  - `natureza` é opcional, só em `estados`, e tem um catálogo fechado: `neutro`, `externo`, `indeterminado`, `sucesso` e `falha`.
  - O glifo vem da natureza e é gravado no nó compilado como `icone` (`est-enviar`, `est-ampulheta`, `est-confirmado`, `est-desfeito`; `neutro` não tem glifo). Assim o renderer o desenha como os ícones da 1.8, com a mesma largura de +20 px no JS e no espelho em Go, sem caminho novo.
  - O autor **não** escolhe o glifo: `icone` continua recusado em `estados`.
- **Regras do §4.2** (falham o build), testadas em `diagrams_natureza_test.go` com um caso válido e um inválido por regra:
  - natureza fora do catálogo;
  - natureza fora de `estados`;
  - `indeterminado` em `finais`, o que a §1.2 traduz da regra do plano sobre `terminal: true`;
  - `indeterminado` sem caminho até um final, por busca em largura sobre as transições (o caso válido chega ao final por um estado intermediário);
  - final com natureza diferente de `sucesso` ou `falha` (um final sem natureza continua válido, porque a natureza é opcional).
- **Glifos** no sprite da 1.8: 4 símbolos `i-est-*` desenhados para o projeto, com as mesmas regras (24 × 24, traço de 1,5, `currentColor`). O sprite foi de 892 para 1.086 B gzip, com teto de 4 KB.
- **Tokens** (`style.css`): `--sem-neutro`, `--sem-externo`, `--sem-indeterminado`, `--sem-sucesso` e `--sem-falha`.
  - Em `course.css`, cada `.diagrama-no--nat-*` deriva `--sem-borda`, `--sem-texto` e `--sem-fundo` (14% da cor sobre `--surface2`).
  - A borda, a borda dupla de terminal, o glifo e o rótulo saem na cor da natureza. O fundo é um tom da superfície, nunca saturado com texto branco.
- **Estado atual:** mantém a borda mais espessa e ganha um `drop-shadow` estático, na cor da natureza.
- **Recuo:** enquanto um passo tem `atual`, o player marca o SVG com `diagrama-com-atual`, e os outros estados com natureza recuam só no fundo e na borda (`fill-opacity` e `stroke-opacity` de 0,55). O rótulo não recua.

### Divergência: os valores da paleta

O relatório propõe `#3A4454`, `#5E5A8F`, `#C09B42`, `#367F54` e `#9E453A`. Como o plano antecipou (§2), eles reprovam no tema escuro. Os tokens adotados mantêm a intenção (slate, índigo, âmbar, esmeralda, coral) em tons claros sobre o fundo escuro:

| Natureza | Token | Rótulo sobre o fundo | Rótulo sobre o fundo recuado | Borda sobre a figura | Borda recuada |
| --- | --- | ---: | ---: | ---: | ---: |
| neutro | `#a9b1c2` | 5,29 | 6,42 | 7,81 | 3,30 |
| externo | `#a8a6ff` | 5,17 | 6,25 | 7,66 | 3,25 |
| indeterminado | `#f2c063` | 6,47 | 8,02 | 10,00 | 3,95 |
| sucesso | `#5fd49b` | 6,03 | 7,40 | 9,11 | 3,69 |
| falha | `#ff8f80` | 5,22 | 6,30 | 7,60 | 3,21 |

`diagram-tokens.spec.js` recalcula essa tabela a partir dos próprios CSS (as cores de `style.css`, o tom e a opacidade de `course.css`) e falha se algum valor cair abaixo de 4,5:1 (texto) ou 3:1 (borda). O mesmo arquivo confere no navegador, no fixture de `estados`:
- a classe, o glifo e a cor resolvida da borda e do rótulo;
- que `neutro` não tem glifo e que um estado sem natureza fica como antes.

### Fora deste PR

- **Grade de pontos no fundo:** fica de fora (era opcional). O fundo continua liso; a decisão e o motivo ficam registrados aqui.
- **Conteúdo:** nenhum diagrama real usa `natureza` ainda; os pilotos são o item 6.
- **O fixture de `estados`:** ganhou `neutro` em `inactive`, `externo` em `firing` e `sucesso` em `resolved`. `pending` ficou sem natureza, para cobrir o caso opcional.

## 4. PR 4 — Ficha do pagamento e indicadores (§5)

### Ficha (§5.1)

- `packet()` (`diagram-core.js`) ganhou o modo **ficha**: um losango (`path.diagrama-pacote.diagrama-ficha`, na cor `--sem-externo`) em vez do círculo.
- O player usa a ficha em todo diagrama `estados`. A ficha percorre a aresta da `transicao` com o mesmo núcleo dos pacotes (WAAPI + `getPointAtLength`), então respeita play/pause, velocidade e `prefers-reduced-motion`; com movimento reduzido não há ficha, e a aresta fica destacada como antes.
- A ficha é uma só por passo, porque uma transição é uma aresta.
- A convenção está no README: o que viaja é o objeto que muda de estado, não uma mensagem. Por isso a regra do walkthrough "não-resposta nunca é `reply`" não se aplica.
- Teste no caso Pix real: o losango aparece e nenhum círculo; com movimento reduzido, nada aparece e `document.getAnimations()` fica vazio.

### Indicadores (§5.2)

- **Compilador** (`diagrams_indicadores.go`):
  - `indicadores` no diagrama (até 3, `rotulo` ≤ 18) e, em cada passo de `animacao`, `indicadores: { id: { valor, natureza } }` (`valor` ≤ 24, natureza do catálogo da §4.1).
  - A semântica é cumulativa: o passo compilado leva os valores vigentes e `indicadores_mudou`.
  - A descrição textual acrescenta os valores depois de cada passo que os muda.
- **Erros de build** (`diagrams_indicadores_test.go`):
  - limite estourado;
  - rótulo ou valor longos;
  - id desconhecido;
  - natureza fora do catálogo;
  - indicador que nenhum passo define;
  - indicadores sem `animacao`.
- **Cartões:** o módulo lazy das métricas da 1.8 (`walkthrough-metricas.js`) virou genérico, com `cartoes(defs, marca)` e `set(valores, mudou)`.
  - O walkthrough continua com a marca ▲; os indicadores usam "mudou", como pede o plano.
  - O cartão leva a classe da natureza, com borda e valor na cor do token.
  - O módulo ficou em 990 B gzip, dentro do teto de 1 KB.
  - O player de diagramas só o baixa para um diagrama com `indicadores`.
- **No player:** os cartões ficam no topo da barra do player (na figura e no "Ampliar"), e uma região `aria-live` própria diz só o que mudou ("Pods prontos: 1 de 2."). Nada anima.
- **Fixture:** `exemplo-animado` ganhou 2 indicadores, e o golden foi regenerado. `diagram-player.spec.js` cobre:
  - o "—" inicial;
  - a acumulação;
  - a marca;
  - a natureza;
  - o `aria-live`, inclusive quieto num passo sem mudança;
  - nenhuma animação;
  - o "Ampliar".

### Orçamentos

| Arquivo | Antes | Depois | Teto |
| --- | ---: | ---: | ---: |
| `diagram-player.js` | 2.867 | 3.067 | 4.000 |
| `diagram-core.js` | 1.591 | 1.717 | — |
| `walkthrough-metricas.js` | 838 | 990 | 1.000 |
| `walkthrough-player.js` | 5.916 | 5.933 | 6.000 |

O módulo de cartões está a 10 B do teto. Uma próxima mudança nele precisa ou de cortar código ou de rever o teto, com data e motivo.

### Fora deste PR

- **Posição dos indicadores:** no cabeçalho do "Ampliar", à direita (§6.2), é o item 5. Aqui eles ficam na barra do player.
- **Conteúdo do caso Pix:** a natureza e os indicadores reais são o item 6, com a nota "aguarda revisão do Julio".

## 5. PR 5 — Stepper e layout com altura < 480 px (§6)

### Stepper (§6.1)

- O player de diagramas ganha `ol.diagrama-stepper`, com um `<button>` real por passo:
  - `aria-label="Ir ao passo N: {legenda}"` e `aria-current="step"` no atual;
  - no atual, o número em negrito e, quando o passo tem `atual` com natureza, a cor da natureza (nunca só a cor).
- Clicar pausa e posiciona, pelo mesmo `stepTo` das setas; o teclado (Tab e Enter) também funciona.
- Os alvos têm no mínimo 24 × 24 px (WCAG 2.5.8). Com mais de 8 passos em telas de até 420 px, o número some e o alvo fica, porque o nome está no `aria-label`. O diagrama com mais passos tem 10 (`entrega-continua-e-devops/ec-canary-vs-ab`), e o teste mede os 10 alvos a 360 px, sem rolagem lateral.
- No walkthrough, os pontos de progresso das etapas viraram botões (`Ir à etapa N: {título}`, `aria-current`) que levam ao início da etapa.

### Layout com altura < 480 px (§6.2)

Só no "Ampliar":
- **Cabeçalho em uma linha:** o título é truncado com reticências, e o completo continua sendo o nome acessível do diálogo, porque o `aria-labelledby` aponta para o `h2`.
- **Indicadores à direita:** com `indicadores`, o player do "Ampliar" coloca os cartões no cabeçalho, antes de "Ajustar à tela", e os remove ao fechar.
- **Faixa única embaixo:** controles, stepper, velocidade e legenda. A legenda tem 2 linhas no máximo (`line-clamp`), e um toque a abre.

| Viewport | Altura do diagrama antes (§1.4) | Depois |
| --- | ---: | ---: |
| 844 × 390 | 59% | **78%** |
| 740 × 360 | 56% | **76%** |
| 360 × 740 (não muda: altura ≥ 480) | 71% | 66% |

Em retrato o número caiu de 71% para 66% porque o stepper ganhou uma linha. Continua acima de 65%, mas a meta do plano é para os celulares deitados.

### Orçamento

| Arquivo | Antes | Depois | Teto |
| --- | ---: | ---: | ---: |
| `diagram-player.js` | 3.067 | 3.562 | 4.000 |
| `walkthrough-player.js` | 5.933 | **5.995** | 6.000 |

Os botões das etapas levaram o walkthrough a 6.018 B, e cortar comentários (servidos sem minificação) o trouxe de volta a 5.995. Sobram 5 B: a câmera na visão do walkthrough (item 7) não cabe neste arquivo e terá de vir num módulo próprio ou num teto revisto com data e motivo.

### Testes (`diagram-stepper.spec.js`)

- O stepper do caso Pix: 6 botões, nomes, `aria-current`; o clique pausa; o teclado funciona.
- Os alvos de 24 px com 10 passos a 360 px.
- O diagrama com ≥ 65% da altura e o título em uma linha a 844 × 390 e a 740 × 360, com o nome acessível completo.
- Os indicadores no cabeçalho, que saem ao fechar.
- Os pontos do walkthrough como botões.

## 6. PR 6 — Pilotos (§8, item 6)

### Caso Pix: `system-design/sd-pix-estados` (marco 09)

**Natureza:**

| Estado | Natureza | Por quê |
| --- | --- | --- |
| `VALIDADO` | neutro | etapa interna e síncrona (limite e antifraude), sem decisão pendente |
| `EM_TRANSITO` | neutro | reserva local no ledger, ainda dentro do sistema |
| `ENVIADO_AO_SPI` | externo | aguarda um terceiro, o SPI |
| `EM_VERIFICACAO` | indeterminado | resultado desconhecido; sai por consulta ou pela conciliação D+1. Não é final, e as regras do §4.2 conferem que chega a `LIQUIDADO` e a `REVERTIDO` |
| `LIQUIDADO` | sucesso | final |
| `REVERTIDO` | falha | final |

**Indicadores** (`spi` "Resposta do SPI", `reenvio` "Reenvio"), cumulativos:

| Passo | Resposta do SPI | Reenvio |
| --- | --- | --- |
| 1 — validado | — | — |
| 2 — em trânsito | — | — |
| 3 — enviado ao SPI | aguardando (externo) | — |
| 4 — timeout | prazo vencido (indeterminado) | bloqueado (neutro) |
| 5 — consulta: liquidou | liquidou (consulta) (sucesso) | bloqueado |
| 6 — D+1: não liquidou | não liquidou (D+1) (falha) | bloqueado |

> **Revisado pelo Julio — domínio regulado.** Os textos dos indicadores acima partiram da semente do plano (§5.2). Pontos da revisão:
> - **Revisado (Julio, 29/nov):** "Reenvio: bloqueado" passou de `falha` (semente do plano) para `neutro`. Não reenviar depois de um timeout é o comportamento **correto**, e o coral lia como erro.
> - **Revisado (Julio, 01/dez): mantido.** "não liquidou (D+1)" descreve o resultado da conciliação, não o mecanismo de devolução do valor. "Reversão em D+1", "estorno automático" e "devolução" têm significados distintos no arranjo Pix, e nenhum deles foi usado de propósito.
>
> Fonte normativa: o Regulamento do Pix (Resolução BCB nº 1/2020 e alterações), em https://www.bcb.gov.br/estabilidadefinanceira/pix. As legendas dos passos não mudaram neste PR.

**Layout.** O glifo põe +20 px em cada coluna, e o diagrama passaria de 1.100 para 1.180 px de largura natural, acima do aviso de 1.100 (C1). Nesse caso a figura rolaria no desktop e a câmera se moveria lá, contra o aceite do §9.
- Os rótulos dos estados são os nomes do protocolo e não encolhem. A largura vinha do vão entre colunas, puxado pelo rótulo horizontal "D+1: não liquidou" da segunda linha.
- `REVERTIDO` desceu para a linha 3, abaixo de `EM_VERIFICACAO` (col 3). Esse rótulo ficou vertical, e a largura natural caiu para 997 px.
- As 7 transições e os rótulos não mudaram, e o compilador não acusa aresta atravessando caixa.

### `observabilidade/obs-ciclo-do-alerta` (prova de que é genérico)

| Estado | Natureza | Por quê |
| --- | --- | --- |
| `inactive` | neutro | regra avaliada, nada pendente |
| `pending` | **neutro** | **não** é `indeterminado`: a saída é determinística, pelo `for` (dura → `firing`; volta a falsa → `inactive`). Não há resultado desconhecido a consultar, como o plano antecipou (§8, item 6). |
| `firing` | externo | notificou e aguarda o plantão, um terceiro |
| `resolved` | sucesso | desfecho positivo; não é final (esfria e volta a `inactive`), e a regra de finais não se aplica |

O diagrama não tem `finais`, então nenhuma regra de terminal entra. Não ganhou indicadores: o piloto prova a natureza, não o conteúdo de indicadores.

### `open-finance-brasil/of-consentimento`

| Estado | Natureza | Por quê |
| --- | --- | --- |
| `AWAITING_AUTHORISATION` | externo | aguarda o cliente autorizar, na detentora |
| `AUTHORISED` | sucesso | desfecho positivo; não é final (pode ser revogado ou expirar) |
| `REJECTED` | falha | final (negado, prazo, revogado ou expirado); a regra "final é sucesso ou falha" vale |

### Validação

- Build sem aviso de largura.
- Os 3 diagramas passam nas regras do §4.2.
- `diagram-camera.spec.js` percorre os 3 (o caso Pix no desktop continua sem mover a câmera).
- `diagram-tokens.spec.js` garante o contraste das cores usadas.

**Divergência encontrada na validação (Firefox, 844×390).** Com o glifo, o rótulo "janela curta normal" do `obs-ciclo-do-alerta` ficou a 1,4 unidade da borda direita do viewBox. O `fitViewBox` só abria folga quando o desenho *passava* da borda. Como o Firefox mede o texto alguns px mais largo que o Chromium, o rótulo saía 2 px da área visível. Agora a folga (`FIT_PAD`, 8) vale sempre que o desenho chega a menos de 8 da borda (`diagram.js`). Nesse diagrama o viewBox foi de 820 para 827 de largura.

## 7. Item 7 — Câmera na visão do walkthrough (ok do Julio, 29/nov)

**Medição antes (Chromium, escala do desenho inteiro inline = min(largura da área / largura natural, altura máxima / altura natural)):**

| Viewport | Escala dos 7 walkthroughs |
| --- | --- |
| 360×740 | 0,28–0,37 |
| 740×360 | 0,32–0,59 |
| 844×390 | 0,42–0,56 |
| 1280×800 | 0,59–0,79 |

**Divergência do plano: o limiar inline é 0,5, não 0,8 (C1).** Na visão do walkthrough o desenho encolhe para caber na coluna, em vez de rolar como a figura do diagrama. Por isso o critério do player ("a figura rolaria") nunca dispara aqui. E pela régua C1 (80% do natural) a câmera ligaria em todos os casos, inclusive no desktop, onde a visão divide a largura com o cartão.
- A câmera inline liga abaixo de **metade** do tamanho natural (`ENCOLHE` em `walkthrough-visao.js`), onde um rótulo de 13 px cai abaixo de 6,5 px e deixa de ser lido.
- No desktop o desenho continua inteiro.
- No celular em retrato a câmera liga em todos os walkthroughs. Deitado, depende do diagrama.
- No **Ampliar** vale a regra do player: inteiro com ajuste de 0,8 ou mais, enquadrado abaixo disso.
- **Aguarda confirmação do Julio.**

**Foco de um evento.** A aresta do evento (na Sequência, a mensagem) e as duas pontas (`data-id` na Topologia, `data-part` na Sequência).
- Cada camada e cada visão têm a sua câmera. Só o "Seguir o passo" da visão mostrada fica na caixa.
- Arrastar e "Ajustar à tela" suspendem a câmera como no player, e "Seguir o passo" a retoma.

**Módulo.** `walkthrough-visao.js` (1.519 B gzip, teto de 2 KB) recebe a função que acende o evento (`light`, antes no player) e o enquadramento.
- O `walkthrough-player.js` cai de 5.995 para 5.494 B.
- O `diagram-camera.js` ganha o modo `encolhe` e expõe o botão `seguir`: 1.728 → 1.824 B, teto de 2 KB.
- Na visão inline, com a câmera ligada, a altura fica fixa em `min(15rem, 42vh)`, para a figura não pular de evento para evento.
- O `fitViewBox` volta a rodar pelo `ResizeObserver` da área quando o primeiro ajuste aconteceu antes de a figura ter layout.

**Testes.**
- `diagram-walkthrough-camera.spec.js`: todo evento de todo walkthrough, nas 4 viewports, inline e no Ampliar, com a aresta e as pontas na área visível. O Firefox e o WebKit rodam só 844×390.
- Também nele: desktop sem câmera; arrastar e "Seguir o passo"; um único "Seguir o passo" ao trocar de visão.
- `walkthrough.spec.js` ("rótulos dentro do viewBox"): com a câmera ligada, o viewBox enquadra o evento e não o desenho. A checagem passa a valer só sem a câmera; o desktop continua cobrindo o desenho inteiro.

**Observações fora do escopo:**
- A 740×360 o cabeçalho fixo do site ocupava cerca de metade da altura e cobria os botões do cartão do walkthrough. Já era assim no `main`. **Corrigido em seguida:**
  - abaixo de 480 px de altura o cabeçalho rola com a página;
  - numa coluna só, a visão do walkthrough, mais alta que a tela, também deixa de ser fixa;
  - `cabecalho.spec.js` cobre o caso.
- Em 1:1, a marca "✕ sem resposta" de um timeout ficava sobre o rótulo de resposta da aresta (por exemplo, no `sd-pix-resultado-desconhecido`, evento 8). Já existia antes, mas no desenho encolhido não se notava. Sem a correção, 5 dos 6 timeouts sobrepunham. **Corrigido em seguida:**
  - a marca vai para o primeiro de 24 pontos que não cobre rótulo nem caixa: três posições ao longo da aresta, perto da ponta que não respondeu primeiro, e oito deslocamentos (sobre a aresta, ao lado dela ou além dos rótulos das duas mãos);
  - mede em unidades do desenho (`getBBox`) e repete quando a área ganha layout;
  - o teste de timeout do `walkthrough.spec.js` confere, nos 3 motores, que a marca não cobre nenhum outro rótulo nem caixa.

## 8. Fechamento das Fases 1.8 e 1.9 (revisão do Julio, 01 dez 2026)

Base: `main` em `582218f`. Os pontos da task foram re-auditados no código antes da mudança. Onde a task e o código divergiam, vale o código, e a divergência fica registrada abaixo.

### 8.1 Decisões registradas

1. **Spike 2.5D: A (plana), definitiva.** Registrada em `AUDITORIA-icones-e-metricas.md` §5 e no README do spike. `spikes/icones-25d/` fica como registro, fora do build.
2. **Critério da câmera em px:** `LEGIVEL_PX = 10` substitui o `ENCOLHE = 0.5` do §7, que aguardava confirmação, e o 0,8 da C1 (§8.2).
3. **Risco no `fin-flow` (evento × pedido e resposta): segue aberto, com o Julio.** Nada mudou no `PROJETO.md` nem no roteiro `ae-saga-sem-resposta`.

### 8.2 Câmera: um critério só, em px

**Re-auditoria.** A task descreve dois números, 0,8 no player e no "Ampliar" e 0,5 no walkthrough inline. No código eram três regras:

| Modo | Regra antes |
| --- | --- |
| Player inline | **rolagem**: a câmera ligava se a figura rolava. Os 80% da C1 só entravam pelo `min-width` das classes `diagrama-lN` (§2). |
| "Ampliar" (player e walkthrough) | ajuste ≥ 0,8 |
| Walkthrough inline | ajuste ≥ 0,5 (`ENCOLHE`) |

**Agora.** Há uma constante só, `LEGIVEL_PX = 10`, em `diagram-camera.js`, e uma medida só:
- A câmera mede o desenho **inteiro no layout da própria figura** (no "Ampliar", ajustado à área). Para isso ela põe o `viewBox` completo e tira a classe, e restaura os dois antes da pintura, sem piscar.
- A escala é a do `preserveAspectRatio` (`min(largura / vw, altura / vh)`), sobre a caixa fracionária (`getBoundingClientRect`).
- A fonte é a **menor `font-size` efetiva** entre os `text` da figura, lida uma vez. Hoje são 13 px no nó, 12 px na aresta, no grupo e na mensagem, e 11 px na nota de uma `sequencia`. Nada é fixado em 13.
- A câmera fica desligada quando nada rola **e** `fonte × escala ≥ 10`. Senão, ela enquadra o foco. Saem o `ENCOLHE`, o parâmetro `encolhe` e o 0,8.
- A classe `diagrama-camera` passa a significar "câmera ligada" em todos os modos. No "Ampliar", um desenho legível ganha `diagrama-inteiro`: ele ocupa a área, ajustado e inteiro. Antes, ele levava `diagrama-camera` mesmo parado.

**Equivalência com a regra antiga.** Para um rótulo de 13 px, 10 px equivalem a uma escala de 10/13 ≈ **0,77**, perto do 0,8 da C1. Mas a menor fonte de quase todo diagrama é a de 12 px (aresta, grupo ou mensagem), e aí o limiar fica em 10/12 ≈ **0,83**. Com uma nota de 11 px, fica em 0,91. Nesses casos a regra nova é **mais exigente** que a C1, porque mede o rótulo que de fato existe.

**Player inline, câmera ligada antes e agora (Chromium).** A medida alcançou 32 dos 35 diagramas com `animacao`. Os outros 3 têm a figura visível só em outra cópia do marco, mas o teste de câmera cobre os 35.

| Viewport | Antes (rolagem) | Agora (rolagem ou < 10 px) | Menor rótulo sem câmera |
| --- | ---: | ---: | ---: |
| 360×740 | 32 | 32 | — |
| 740×360 | 17 | 18 | 10,4 px |
| 844×390 | 8 | 10 | 10,2 px |
| 1280×800 | 0 | 0 | 11,2 px |

- A regra nova liga a câmera em mais 3 casos:
  - `dd-2pc` a 740×360 (escala 0,88, rótulo de 9,7 px);
  - `sb-graceful-shutdown` a 844×390 (0,88, 9,6 px);
  - `sd-orcamento-de-latencia` a 844×390 (0,91, 9,99 px).
- Nos três a figura não rolava e mostrava rótulos abaixo de 10 px sem reagir.
- No desktop nada muda: nenhum dos diagramas liga a câmera a 1280×800.
- No "Ampliar", a mesma regra substitui o 0,8. O teste confere os 35 diagramas, passo a passo.

**Testes.** `diagram-camera.spec.js` e `diagram-walkthrough-camera.spec.js` passam a conferir também que, com a câmera desligada, o menor rótulo renderizado (`font-size` × `getScreenCTM().a`) fica ≥ 10 px. A conferência cobre todos os passos e eventos, inline e no "Ampliar", nas 4 viewports, com tolerância de 0,01 px para ruído de ponto flutuante. A medida é compartilhada em `tests/helpers/legivel.js`.
- Os testes de foco na área visível não mudaram e continuam verdes.
- O aceite "no desktop, quando o diagrama cabe legível, a câmera não se move" continua valendo: no caso Pix a 1280×800, o desenho aparece a 1:1 e o menor rótulo fica com 12 px.
- Como nos PRs anteriores, o Firefox e o WebKit rodam a matriz só a 844×390.

### 8.2.1 Desktop do walkthrough: largura total ou colunas

Escala e menor rótulo do desenho inteiro, sem câmera, nas duas visões de cada walkthrough. Medido no Chromium com a regra nova. A tabela vale para 1280×800 e 1440×900, porque a coluna de leitura tem a mesma largura nas duas. Onde difere, o valor de 1440×900 vem entre parênteses.

| Walkthrough | Visão | (b) `3fr / 2fr`: escala / rótulo | (a) largura total: escala / rótulo |
| --- | --- | ---: | ---: |
| `ae-saga-sem-resposta` | Topologia | 0,63 / 7,5 px | 1,06 / 12,7 px |
| | Sequência | 0,93 / 11,2 px | 1,58 / 18,9 px |
| `dd-2pc-em-duvida` | Topologia | 0,78 / 9,3 px | 1,10 / 13,2 px (1,24 / 14,8) |
| | Sequência | 0,59 / 7,1 px | 1,00 / 12,0 px |
| `k8s-do-apply-ao-pod-ready` | Topologia | 0,67 / 8,0 px | 0,85 / 10,2 px (0,95 / 11,4) |
| | Sequência | 1,20 / 14,4 px | 1,38 / 16,6 px (1,55 / 18,6) |
| `of-iniciacao-ponta-a-ponta` | Topologia | 0,69 / 8,3 px | 1,17 / 14,0 px |
| | Sequência | 1,68 / 20,1 px | 1,64 / 19,7 px (1,84 / 22,1) |
| `pg-um-pix-por-dentro` | Topologia | 0,59 / 7,0 px | 0,99 / 11,9 px |
| | Sequência | 1,14 / 13,7 px | 1,38 / 16,6 px (1,55 / 18,6) |
| `sa-code-pkce-ponta-a-ponta` | Topologia | 0,79 / 9,5 px | 1,10 / 13,2 px (1,24 / 14,8) |
| | Sequência | 0,62 / 7,5 px | 1,05 / 12,6 px |
| `sd-pix-resultado-desconhecido` | Topologia | 0,66 / 7,9 px | 1,11 / 13,3 px |
| | Sequência | 1,20 / 14,4 px | 1,64 / 19,7 px (1,84 / 22,1) |
| **Inteiros e legíveis sem câmera** | | **5 de 14** | **14 de 14** |

**Escolha: (a), visão em largura total.** O cartão, os controles, as métricas e a prosa vêm abaixo dela.
- A altura continua limitada: a área tem no máximo 54vh, e o desenho, 50vh.
- Sem o limite, o desenho do `k8s` (Topologia) chegaria a 528 px de altura, e o cartão terminaria abaixo da dobra a 1280×800.
- Com 50vh, o pior caso é esse mesmo `k8s` (Topologia): ele fica com escala 0,85 e rótulo de 10,2 px, ainda acima de 10.
- Um teste novo em `diagram-walkthrough-camera.spec.js` confere, nos 7 walkthroughs e nas duas visões a 1280×800, três coisas:
  - a visão ocupa a largura da coluna;
  - o cartão do evento termina dentro da tela, com a figura no topo, logo abaixo do cabeçalho fixo;
  - a câmera fica desligada.

**Dois ajustes que a largura total pediu, achados pela suíte completa:**
- **Altura < 480 px.** A 844×390 a visão fixa ficava em cima do cartão, porque a regra do §7 que a tirava do `sticky` só valia até 768 px de largura, quando havia colunas acima disso. Agora o walkthrough tem uma coluna em toda largura, e abaixo de 480 px de altura a visão rola com a página em qualquer largura. `cabecalho.spec.js` cobre o caso.
- **`dd-wt-2pc`.** Desenhado a 1,1× no desktop, o rótulo "voto / decisão?" (banco → coordenador) passou a encostar em "decide à mão" (plantonistas → banco), acima do limiar de sobreposição de `walkthrough.spec.js`. Com a escala de 0,78 das colunas, o encontro ficava abaixo do limiar. O rótulo foi para `rotulo_em: 0.7`, como no `ae-saga` (#214). Isso é conteúdo dentro do esquema existente.

**Efeito colateral, aceito.** Numa coluna só, a visão fixa (`sticky`) cobre o alto da tela enquanto o leitor rola a prosa da etapa, como já acontecia no celular em retrato. Com as colunas, a prosa corria ao lado da visão.

### 8.3 Orçamento por rota

`web/tests/route-budget.spec.js` funciona assim:
- Para cada rota, ele captura no Playwright os `.js`, `.svg` e `.json` same-origin baixados até todas as figuras estarem prontas.
- Cada arquivo é comprimido com `zlib` no nível padrão, a partir do arquivo servido, como nos testes por arquivo.
- Roda só no Chromium.
- O teto de cada rota é o valor medido + 10%, com a data no comentário do teste.

**Divergência: o que é uma rota.** No código, abrir uma trilha desenha **todas** as figuras dela, não só as do marco aberto (`sections.js` desenha o artigo inteiro).
- O marco da task para "diagrama estático", "kafka", baixava o player e a câmera por causa de outros marcos da mesma trilha.
- Por isso cada rota é uma trilha cujos diagramas são só daquele tipo, e o teste abre o marco indicado. O estático virou `arquitetura-de-software/01` e o gráfico, `credito-e-risco/02`, que não têm diagrama animado.
- O caso Pix (`system-design/09`) cobre ao mesmo tempo o "diagrama animado com indicadores" e o "walkthrough com métricas". `dados-distribuidos/08` é a segunda rota de walkthrough.

**Acréscimo à task: um teto para a parte do player.** O código da rota inclui a casca do app, cerca de 79 KB que toda rota baixa, porque as views são importadas estaticamente. Com isso, 10% do total dariam cerca de 10 KB de folga, o bastante para um módulo novo de player passar sem ninguém ver, que é o problema que a task quer resolver. Por isso a soma de `diagram*.js`, `walkthrough*.js` e `icones.svg` tem um teto próprio, também de medido + 10%.

Medido em 03 dez 2026, gzip em bytes:

| Rota | Código (js + svg) | dos quais o player | Dados (json) |
| --- | ---: | ---: | ---: |
| início (`#/`) | 79.165 | 2.053 | 175 |
| trilha sem diagrama (`kotlin-backend`) | 79.165 | 2.053 | 70.800 |
| marco com diagrama estático (`arquitetura-de-software/01`) | 85.330 | 8.218 | 53.619 |
| marco com diagrama animado com indicadores e walkthrough com métricas (caso Pix, `system-design/09`) | 101.756 | 24.644 | 101.228 |
| marco com walkthrough e métricas (`dados-distribuidos/08`) | 101.756 | 24.644 | 159.386 |
| marco com gráfico (`credito-e-risco/02`) | 88.462 | 11.350 | 80.259 |

**O `feed.json` fica fora dos dados.** Ele é o feed de notícias buscado de fora no build, e o tamanho dele segue as fontes do dia: 2,2 KB numa máquina sem rede, 31,7 KB na CI. Isso não tem a ver nem com o código nem com o conteúdo do site, e por isso ele não conta. A primeira versão do teste o contava e falhou na CI do #215, porque o teto tinha sido medido localmente.

O que a medida mostra:
- **Um marco com walkthrough baixa 24,6 KB gzip de player**, e não os cerca de 20 KB que a task estimou:

  | Arquivo | Bytes |
  | --- | ---: |
  | `diagram.js` | 6.165 |
  | `walkthrough-player.js` | 5.494 |
  | `diagram-player.js` | 3.530 |
  | `diagram-svg.js` | 2.053 |
  | `diagram-camera.js` | 1.848 |
  | `walkthrough-visao.js` | 1.793 |
  | `diagram-core.js` | 1.698 |
  | `icones.svg` | 1.088 |
  | `walkthrough-metricas.js` | 975 |

  A diferença está no sprite e no `diagram-svg.js`, que a estimativa provavelmente não contou.
- **`diagram-svg.js` desce em toda rota, até no início.** O minimapa "você está aqui" (`minimap.js`) o importa estaticamente.
- **`walkthrough-visao.js` desce em toda rota com walkthrough**, sempre junto do `walkthrough-player.js`, que o importa estaticamente. Como módulo separado, ele não ganhou nada: só tirou o `walkthrough-player.js` do teto por arquivo. Ele não foi revertido. Juntar os dois não reduziria o total da rota (seriam os mesmos bytes num arquivo só) e estouraria o teto de 6 KB do player.
- **`diagram-camera.js` desce junto do `diagram-player.js` em toda rota com diagrama animado.** Ele também é estático, e o mesmo vale para ele.
- **`walkthrough-metricas.js` é lazy de fato:** não desce nas rotas estática nem de gráfico.

**Regra nova**, no README e no topo de `diagram-budget.spec.js`: um módulo só pode ser extraído se for carregado sob demanda, ou seja, se ficar fora de alguma rota em que o arquivo de origem desce. Extrair só para caber no teto por arquivo não vale. O teto por rota é o que decide.

**Orçamentos por arquivo, depois desta task:**

| Arquivo | Antes | Depois | Teto |
| --- | ---: | ---: | ---: |
| `diagram-camera.js` | 1.824 | 1.848 | 2.000 |
| `walkthrough-visao.js` | 1.970 | 1.793 | 2.000 |

O critério em px custou 24 B, compensados com comentários mais curtos. O `walkthrough-visao.js` perdeu o `ENCOLHE` e o comentário que o explicava. Nenhum módulo foi extraído.

### 8.4 Congelamento do player

> **Player congelado desde 01/dez/2026.** `diagram*.js`, `walkthrough*.js` e o sprite só recebem: correção de defeito, acessibilidade, desempenho e o que um conteúdo novo exigir **dentro do esquema existente**. Recurso novo de player (tipo de evento, modo de câmera, componente visual) só entra com plano aprovado pelo Julio. Ficam fora até lá: nós que aparecem progressivamente, etiquetas ancoradas a nós, anel de prazo e tokens semânticos nos estados de passo da `topologia`.

O foco volta para o **conteúdo**: o retrofit de ícones e `natureza` nos diagramas das trilhas mais usadas, guiado pelo `cmd/cobertura`. Isso é uma task própria, fora desta.
