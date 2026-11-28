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
