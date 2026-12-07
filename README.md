<img src="web/icon-512.png" alt="Tech Radar logo" width="96" height="96" align="right" />

# Tech Radar

Personal tech article aggregator. Fetches RSS/Atom feeds from Java, Spring, and software architecture sources and serves them as a static SPA — no runtime infrastructure.

## Architecture

```
GitHub Actions (cron 6h)
  └── Go aggregator → web/data/feed.json → GitHub Pages → SPA
```

## Sources

| ID | Name | Category |
|---|---|---|
| baeldung | Baeldung | Java/Spring |
| spring-blog | Spring Blog | Java/Spring |
| martin-fowler | Martin Fowler | Architecture |
| infoq | InfoQ | Architecture |
| thoughtworks | ThoughtWorks | Architecture |
| dzone-java | DZone Java | Java/Spring |
| go-blog | The Go Blog | Go |
| dave-cheney | Dave Cheney | Go |
| engineering-at-meta | Engineering at Meta | Engineering |
| netflix-tech | Netflix Tech Blog | Engineering |

> Some sources (e.g. Baeldung) block GitHub Actions IPs with `HTTP 403`. The aggregator caches each successful fetch in `aggregator/cache/{id}.json`, with the date it was saved, and falls back to it when a live fetch fails — but only if the cache is at most **14 days** old. Past that, the source is left out of the build (with a `WARN`) instead of showing weeks-old items under a fresh "Atualizado" date. Refresh by running locally and committing the updated cache.

> **What the build refuses from a feed.** Every item must link over `https` to a host on the source's `allowed_hosts` (default: the feed's own host), with no user info or port, and have a date that is not in the future. Anything else is dropped and logged. If more than half of a source's items are dropped in one build, the feed looks compromised: the build keeps that source's previous cache and does not overwrite it. Title, summary and author become plain text.

## Curated Baeldung series

Baeldung's evergreen "series" (Java Concurrency, Maven, Spring Boot, …) are not in its RSS feed, so they're hand-curated in `aggregator/series.yaml` and injected as Baeldung items with `kind: "series"`. They power the dedicated **"Baeldung Series"** daily card and show up in search and the Baeldung source filter. Edit `series.yaml` to add or remove series.

## Today's Reading

`web/themes.json` defines the daily cards. Each theme matches items by `sourceId`, `category`, and/or `kind`; a deterministic per-day pick (`cyrb53(localDate + themeId)`) keeps each card stable for the day and rotates it the next.

## Trilhas de Aprendizado (learning tracks)

Beyond aggregating articles, the radar hosts **authored learning tracks** — linear,
progressive courses per technology, with examples adapted to a fintech context. The
content is original and the source material is **referenced by link only** (never copied
or stored). The SPA renders each track as a vertical **timeline** of milestones with
per-browser progress tracking (`localStorage`).

Routes (hash-based, so they work under the `/tech-radar/` Pages prefix):

| Route | View |
|---|---|
| `#/` | Radar (article aggregator) |
| `#/learn` | Track catalog |
| `#/learn/<slug>` | A track's timeline |
| `#/paths/<slug>` | A role-based path over existing milestones (`content/paths/`) |
| `#/desafios` | Desafio bank: catalog, study mode and timed simulated rounds |
| `#/revisar` | Spaced review: quiz cards and the desafio queue |

### Banco de desafios e jornada de entrevista

Interview prep is not a track of its own. It is a **path**, `entrevista-senior`, made of
existing milestones, that ends with the **desafio bank** (`aggregator/content/desafios/`).
A desafio is recurring practice, not a milestone. It has parameters drawn per round,
clarifying questions, estimates, decisions, a twist and a deliverable. The parts the
machine can check are scored apart from the self-assessed rubric:

- Formulas compile to a closed-grammar AST, never `eval`; CI greps for it.
- LLD desafios ship tests that must fail on the skeleton and pass on a reference
  solution, in Go (`-race`) and Java.
- Rounds and drafts live only in the reader's `localStorage`. Behavioural answers never
  leave the browser.

A desafio unlocks once its prerequisite milestones are done. It then comes back on a
schedule driven by its verified score. The path shows a readiness radar on five axes:
HLD, LLD, estimativa, domínio and comportamental. The format, validation rules, schedule
and radar math are in `aggregator/content/desafios/_schema.md`.

### Projeto guia (capstone)

Tracks are not just reading. Each one builds one component of **`fin-platform`**, a single
fintech system that survives across tracks — so the exercises accumulate into a portfolio
instead of dying at the end of a milestone.

| Track | Component | Role |
|---|---|---|
| `spring-boot` | `pix-gateway` (Java) | Payment initiation, idempotency, outbox |
| `go-fintech` | `ledger-core` (Go) | Double-entry ledger, risk decision |
| `kafka` | `pix-stream` | Event backbone, DLQ, projections |
| `kubernetes` | `fin-platform` (GitOps) | Where it all runs, with security |
| `observabilidade` | `fin-watch` | The telemetry, SLOs and on-call over it |
| `arquitetura-eventos` | `fin-flow` | The event design the backbone carries |
| `dados-distribuidos` | `fin-store` | The data layer the ledger is written on |

Each track ships a `PROJETO.md` (spec: increments per milestone, definition of done, game
day) and closes with a `## Capstone` section in its last milestone. `PROJETO.md` is **not**
listed in `milestones:` — it is a repo-level spec, not a rendered milestone. Tracks assume
only **contracts** from each other (an endpoint, a topic), never code, so they can be taken
in any order.

### Authoring a track

One folder per track under `aggregator/content/courses/<slug>/`:

```
aggregator/content/courses/spring-boot/
  course.yaml              # manifest
  01-introducao.md         # one milestone = one markdown file (with frontmatter)
  02-auto-config.md
  03-actuator-observabilidade.md
```

`course.yaml` (manifest):

```yaml
slug: spring-boot
title: "Spring Boot para Fintech"
subtitle: "Do zero a produção, com exemplos de pagamentos e Open Finance."
category: "Java/Spring"          # reuses the radar categories
tags: [java, spring, backend]
level: intermediate              # beginner | intermediate | advanced
lang: pt-BR
estimatedHours: 6
sources:                         # attribution — links only, no copied text
  - title: "Baeldung — Spring Boot"
    url: https://www.baeldung.com/spring-boot
milestones:                      # timeline order = this list's order
  - 01-introducao.md
  - 02-auto-config.md
  - 03-actuator-observabilidade.md
```

Each milestone file is YAML frontmatter + authored markdown body:

```markdown
---
id: auto-config
title: "Auto-configuração e Starters"
summary: "Short one-liner shown collapsed on the timeline."
estimatedMinutes: 25
references:                      # optional, milestone-specific links
  - title: "Spring Boot Reference — Auto-configuration"
    url: https://docs.spring.io/spring-boot/reference/using/auto-configuration.html
---

## Section heading

Authored content… include a `## Exemplo numa fintech` section per milestone.
```

Body anatomy for a full milestone: 4–8 `##` sections → `## Exemplo numa fintech` →
`## Hands-on` → `## Principais aprendizados`, 1.100–1.600 words. The `## Hands-on`
block is written **inline in the milestone**, never as a sibling file, and has five
parts: `**Tutorial**` (guided steps) → `**Desafio**` (do it without the steps) →
`**Invariantes testáveis**` (what must hold, checkable) → `**Complemento**` (optional
extension) → `**Checagem**` (four open recall questions, no answers given).

### Quizzes

A milestone may have a sibling `NN-nome.quiz.yaml`. Absent is valid — the milestone
just renders without a quiz. Four questions is the standard; six for the milestones
that carry the hardest ideas.

```yaml
questions:
  - question: "Qual é o modo de falha característico do CDC?"
    options:                       # 2+ options, exactly one correct
      - "O conector satura a CPU do banco ao ler o log"
      - "O conector bloqueia as tabelas durante a leitura"
      - "Slot de replicação parado faz o WAL encher o disco"
    answer: 2                      # 0-based index into options
    explanation: "Enquanto o slot não confirma consumo, o banco retém o log."
```

**Option order is not yours to worry about.** The compiler shuffles every question's
options deterministically (seeded by `slug/milestone-id/question-index`) and moves
`answer` to wherever the correct option landed. The index you write is never the index
a reader sees, the same quiz always compiles to the same order, and positional bias
cannot be authored back in.

**What is still authoring** (enforced by `TestQuizNotGameable`):

- The correct option must not read as the longest one (max 40% of questions).
  Shuffling moves an option; it does not shorten it. Reasoning belongs in
  `explanation`, not inside the correct option.
- Distractors are real senior mistakes, not obvious absurdities.

**Gating completion on the quiz** is opt-in, per milestone, in the frontmatter:

```yaml
completion: quiz    # the "mark as done" checkbox stays locked until every answer is right
```

Omit it and the reader ticks the box whenever they like — that is the default for every
milestone today. `completion: quiz` on a milestone without a quiz file is a compile
error, and so is any other value, so a typo cannot silently disable the gate. A milestone
already marked done stays unlocked: re-locking a finished node would only punish a revisit.

### Glossary

A track may ship a `GLOSSARIO.md` — plain markdown, no frontmatter, verbetes grouped
by `##`. It is **only compiled when the manifest declares it**:

```yaml
glossary: GLOSSARIO.md           # without this key the file is silently ignored
```

### Cross-track concepts: usar, não reensinar

The same concept shows up in many tracks (ADR, SLO, idempotência, mTLS, FAPI...). Each
transversal concept has **one owner milestone**, the one that actually teaches it; every
other track **uses** the term and explains only the **delta** for its own context. The
owner registry is `aggregator/content/conceitos.yaml` (concept id, owner as `slug/NN`,
exact aliases), and the compiler links each cited term to its owner, with a preview and a
way back. *Status: the registry, the linker (Fase 1; curated seed of 25 concepts in Fase 4) and the preview
(Fase 2: hover 300 ms, keyboard focus, or first tap on touch; `conceitos.json` is fetched
on the first interaction) and the detour/return (Fase 3: following a concept rewrites the
current history entry to `#/learn/<slug>/<marco>/<conceito>`, so Back and a refresh land
on the exact term; a return banner and "Terminou? Voltar" bring the reader back; a detour
never moves "Continuar de onde parou") are in. Reverse links (Fase 4): the owner milestone
lists where its concepts are used ("Usado em"), and the glossary marks the owner's
definition as the principal one — or, when the owner trilha has no entry for the term,
says where it is taught.*

The linker links only the **first occurrence** of each concept per milestone, at most
**8** concept links per milestone, never in the owner milestone, headings, code or links,
and never in a block that already bridges to the same owner (that occurrence still counts
as the first). The author's own pointer also wins: a term right before "(marco NN)" or a
`` (`slug/NN`) `` bridge to a milestone other than the owner stays plain, and doesn't count as
the first occurrence. It writes `web/data/conceitos.json` (owner, summary, "tambem", "citadoEm")
next to `glossary.json`.

- **Use, don't re-teach.** If a concept has an owner, cite the term and write only what
  your context adds; the link and the preview carry the definition.
- **Explicit bridges stay.** A `` `slug/NN` `` bridge ("Reencontro — `slug/NN`") is still
  how an author highlights a relationship on purpose; the concept linker never adds a
  second link to the same owner in a paragraph that already has the bridge.
- **A new transversal concept enters the registry in the same PR as its owner track.**
- **Common words never become concepts.** "Taxa", "Fase", "Política", "Estado", "Token"
  and other everyday Portuguese words, and ambiguous acronyms (TTL), only enter with a
  compound, unambiguous alias.

### Diagrams: typed data, not pictures

A diagram is **content of the first class, like a quiz**: a typed YAML file, validated by
the compiler, drawn by the browser as plain SVG (`web/js/courses/diagram.js`, no
library, no inline style — the CSP is `style-src 'self'`). One file per diagram, in
`content/courses/<trilha>/diagramas/<id>.yaml`, referenced from a milestone by a fenced
block (two ids, one per line, draw them side by side):

````markdown
```diagrama
kafka-particoes-e-isr
```
````

The compiler replaces the block with a `<figure data-diagrama="<slug>/<id>">` holding the
title and the full textual description (readable without JavaScript), and writes the
specs to `web/data/diagramas/<slug>.json`, which the front end fetches only when a
milestone on screen has a diagram. No SVG element is ever allowed by the sanitizer.

Five types, and only five: **`topologia`** (components and connections — `grupos`, `nos`,
`arestas` with `estilo: normal|tracejada`), **`fluxo`** (steps with branches —
`passos`, `arestas` with `tipo: normal|falha|compensacao`), **`estados`** (a life cycle —
`estados`, `transicoes` with `evento` and optional `guarda`, `inicial`, `finais`) and
**`sequencia`** (messages over time — `participantes`, `mensagens` with
`tipo: sync|async|reply` and an optional `nota`) and **`grafico`** (data shape —
distributions, curves, comparisons: `forma: linha|barra|area`, `eixo_x` with
`tipo: categoria|numero`, `eixo_y`, 1–4 `series` of `[x, y]` points, optional
`anotacoes` of type `linha-x|linha-y|faixa-x|faixa-y`, and a mandatory `fonte`: `"dados
ilustrativos"` or the https link of the origin; the figure also carries the numbers as a
table, readable without JavaScript). Grid types place every element with
`col`/`row` (and groups with `cols`/`rows`): the layout is declared by the author, there
is no layout engine. Presentation is semantic — `papel: destaque|externo|fora-da-transacao`
on a node — and becomes a CSS class; colors never go in the YAML. A node or participant
with `conceito: <id>` (from `conceitos.yaml`) is a link to the concept's owner milestone,
with the same detour and return as a concept in the prose. An edge that would cut
through another box is a **build error**: move a node, or bend the edge with
`via: [{ col: 0, row: 0.5 }, { col: 2, row: 0.5 }]` (half steps are the lanes between rows
and columns). A straight edge's label sits at its middle; when it meets another label
there, `rotulo_em: 0.7` moves it along the edge (a fraction of the way, 0.2 to 0.8, not
with `via`).

```yaml
id: exemplo-topologia
tipo: topologia
titulo: "O evento sai do outbox, nunca direto do pix-gateway"   # an assertion, not a label
descricao: >   # mandatory, at least 40 words: what a screen reader reads
  O pix-gateway grava o pagamento na tabela payments e o evento PaymentInitiated ...
grupos:
  - { id: postgres, rotulo: "Postgres", col: 1, row: 0, cols: 1, rows: 2 }
nos:
  - { id: gateway, rotulo: "pix-gateway", col: 0, row: 0, papel: destaque }
  - { id: outbox, rotulo: "outbox", grupo: postgres, col: 1, row: 1, conceito: outbox }
arestas:
  - { de: gateway, para: outbox, rotulo: "INSERT, mesma tx" }
```

The build fails (the track is skipped, and `TestCompileRealContent` fails CI) when: the
`id` differs from the file name; a key is unknown or belongs to another type; an edge,
message or transition points at something not declared; two elements share a grid cell,
or a node lies outside its group; the title passes 90 characters or a label 28; the
description has fewer than 40 words; there are more than 12 elements (6 participants and
14 messages in a sequence) — split the diagram; a `conceito` is not in `conceitos.yaml`;
a `diagrama` block names an id that doesn't exist, or is indented (inside a list or a
quote); an edge crosses a box; a chart breaks its own rules (series, points, increasing
`x`, annotations outside the axes, `log` with values ≤ 0, no `fonte`). A diagram file no
milestone references is a warning, and so is a drawing wider than 1100px — keep to **4
columns or fewer**. Examples of each type live in `aggregator/internal/course/testdata/diagramas/`.

**When to draw.** A milestone gets a diagram when its prose describes **3 or more
components interacting**, an **order of messages**, the **states of a life cycle** or a
**pipeline with branches or compensation**. One diagram, one idea; the title is an
assertion ("o PSP fica fora da transação"), not a label ("Transações"). Use the domain's
names — `pix-gateway`, `ledger-core`, `pix-stream`, real topics and events — never
`Service A`. The diagram complements the prose: the text stays self-sufficient, and the
diagram never states a fact the text doesn't support. **ASCII diagrams are not allowed**:
a fenced block without a language (or `text`) that has box-drawing characters or arrows
fails the build. Every track was converted; the rule is permanent.

**Coverage report.** `go run ./cmd/cobertura` (in `aggregator/`) prints, per track, the
diagrams, the animated ones and the charts, the milestones with prose and no diagram, and
the ASCII left. The floor is **⌈milestones with prose / 2⌉** diagrams; a stub milestone
(it opens with `> **Stub.**`) doesn't count until its prose exists. CI writes the report
to the job summary and uploads it as the `cobertura-diagramas` artifact. It informs, it
doesn't gate: a track below the floor is marked ⚠.
A last section lists **milestones without a diagram that show a sign of the trigger**: two or
more config or shell blocks in the prose, a list of four or more steps with flow verbs, four or
more arrows, or six or more state terms. The trigger is the author's judgment, so this list is a
prompt to look, never a failure.
The report ends with the **glossary coverage**: per track, how many glossary entries resolve to
a real milestone (`Onde na prática: marco NN`, with NN existing in the track). Only those enter
the spaced review (`#/revisar` shows cards from completed milestones only). The same numbers are
pinned by a golden file (`internal/course/testdata/glossario-cobertura.golden`); changing them
is deliberate: `UPDATE_GOLDEN=1 go test ./internal/course -run TestCoberturaGlossarioGolden`.
A floor test (`TestCoberturaGlossarioPiso`) fails the build if any track drops below 95%.

**Planning a new track.** The plan's table of milestones gets a **"diagrama"** column: for
each milestone, the diagram it will have (type and one-line idea) or "—" when the prose
doesn't hit any of the triggers above. The diagrams are written with the prose, not
retrofitted later.

**Animation by steps.** A diagram whose lesson is a process in time — a rolling update,
a canary, a saga compensating, an alert's life cycle — gets an `animacao:` list (the plan
calls it `passos`, but that key is already the node list of `fluxo`). Animate when the
**order or the transition is the content**, never to decorate.

```yaml
animacao:
  - legenda: "4 pods v1 atendem; maxSurge 1, maxUnavailable 0"   # step 1 = the base drawing
  - legenda: "Sobe 1 pod v2; fica fora do Service até ficar ready"
    estados: { p5: novo }          # ativo | novo | saindo | removido | falha | inativo | destaque
    rotulos: { p5: "v2 · iniciando" }
    fluxos: [ { de: svc, para: p5, rotulo: "5%" } ]   # an existing edge, same direction
    anotacao: "capacidade nunca abaixo de 4"
```

`estados` and `rotulos` are **cumulative** (they hold until a later step changes them);
`fluxos` and `anotacao` last one step. A `fluxos` label only replaces an edge label that
exists. In `estados`, every step names the `atual` state and may name the `transicao`; in
`sequencia`, `animacao: mensagens` makes one step per message, or each step reveals up to
message `ate`. At most 12 steps; each `legenda` (≤ 90 characters) is an assertion, like a
title. **Numbers must agree** across legend, labels and prose — percentages, replicas,
limits (a canary of 5% with 20 replicas is 1 pod). The compiler validates all of it and
writes the steps as a numbered list in the textual description. The player
(`web/js/courses/diagram-player.js`, ≤ 4 KB gzip, loaded only for a track with an animated
diagram) never autoplays, pauses off screen and in a hidden tab, is driven by keyboard
(Space, ←/→, Home/End), announces each legend, and with `prefers-reduced-motion` changes
steps without moving anything.

On screen the figure is wider than the reading column (up to 1100px), never shrinks below
80% of its natural size, and says in text when it still has to scroll; **Ampliar** opens
it full screen in a modal dialog — the main path on a phone. `web/tests/diagram-real.spec.js`
opens every compiled diagram and fails on a label outside the drawing, two labels on top
of each other, a line over a box, a figure that scrolls on a 1280px desktop, or a CSP
violation. The renderer and its primitives have a budget of **10 KB gzip** together,
checked by a test; what not every diagram uses stays out of it and loads on first use:
Ampliar (`diagram-zoom.js`, on the first click) and the `grafico` type (`diagram-chart.js`,
only on a track with a chart), each with its own ceiling.

**Walkthroughs by events** (Fase 1.7). When the lesson is a long chain of cause and
effect between components — from `kubectl apply` to a Pod receiving traffic, a Pix end to
end — a diagram's 12 steps are not enough and the prose drifts away from the drawing. A
walkthrough is typed data too: `content/courses/<trilha>/walkthroughs/<id>.yaml`,
referenced from a milestone by a fenced `walkthrough` block with its id (same rules as
`diagrama`: column 0, an unknown id fails the build, and so does a walkthrough no
milestone cites). It never draws a layout of its own: `atores` are the single source of
truth, each `camada` points to an existing **`topologia`** diagram whose nodes use the
actors' ids (`pai` builds the breadcrumb, `Cluster / node-2`), and each `etapa` fixes one
layer and lists its `eventos`.

```yaml
id: k8s-do-apply-ao-pod-ready
titulo: "Do kubectl apply ao Pod recebendo tráfego"
resumo: "Ninguém manda o nó rodar o Pod: cada componente observa o API server e reage"
atores:
  - { id: kubectl, rotulo: "kubectl" }
  - { id: api, rotulo: "kube-apiserver" }
camadas:
  - { id: cluster, rotulo: "Cluster", diagrama: k8s-wt-cluster }
  - { id: node-2, rotulo: "node-2", diagrama: k8s-wt-node, pai: cluster }
paineis:
  - { id: deployment, linguagem: yaml, titulo: "deployment.yaml", conteudo: "…" }
etapas:
  - id: pedido
    titulo: "O pedido chega"
    subtitulo: "Gravar não é executar"
    camada: cluster
    texto: "Markdown curto (≤ 120 palavras)."
    eventos:
      - de: kubectl
        para: api
        msg: "kubectl envia o Deployment via HTTPS, autenticado pelo certificado do kubeconfig"
        painel: { id: deployment, linhas: "1-6" }   # N or N-M, inside the panel
        tipo: sync            # optional: sync | async | reply | timeout
        anotacao: "≤ 60 caracteres, só neste evento"
        estados: { api: ativo }   # cumulative, the values of Fase 1.6
```

An event is a `fluxo` of Fase 1.6: the edge `de → para` must exist **in that direction**
in the diagram of the step's layer (a watch and a write are two edges). **A missing answer is
never a `reply`**: it is `tipo: timeout`, with `de` the one who asked and waited and `para` the
one who did not answer, on the edge of the original request — and the build fails unless an
earlier event made that request (`de → para`, `sync` or `async`). The player draws it with no
packet: the edge dashed with "✕ sem resposta" near the silent end, a dotted arrow that stops
short of the lifeline in the sequence, `de ⇢ para · sem resposta` on the card, "Sem resposta de
{para} para {de}" announced, and `(sem resposta)` in the textual description. Event numbers run
across the whole walkthrough ("evento 14 de 18"); steps have their own. `msg` (≤ 110
characters) is an assertion in the present with an explicit subject, like a legend.
Limits: 8 steps, 6 events per step, 30 events, 3 layers (depth 2), 4 panels of 40 lines;
past that, split the process in two walkthroughs or two milestones. **The sequence view is
derived, never written**: one `sequencia` per step, one message per event, labelled with
the topology edge's label (or "evento N"). With up to 6 actors every step shows all of
them in the declared order, so columns never move; with more, a step shows only the actors
it uses and says how many it left out, and a step that would need more than 6 columns
fails the build. The compiler writes the specs to `web/data/walkthroughs/<slug>.json` and
the full textual description into the milestone — every step, its prose and every event
as `origem → destino: msg` — for a screen reader, a reader without JavaScript and a
printout. A walkthrough is never part of the completion gate (the quiz is).

The player (`web/js/courses/walkthrough-player.js`, ≤ 6 KB gzip, downloaded only for a
milestone with a walkthrough) shares its core with the diagram player
(`diagram-core.js`: the packet, the state marks, pausing out of sight) and draws the
layers and the sequences with the same renderer. On a phone the view is sticky on top
(at most 45vh) with the breadcrumb and a `Topologia | Sequência` tablist, then the event
card (`origem → destino`, the `msg`, the annotation), the controls (⏮ « ◀ ▶ ▶| » and
0,5× / 1× / 2×), "Etapa 6 de 7", the step's prose and, when the event has one, the panel
with its lines highlighted (closed by default); on a desktop the view takes the whole
column, at most half the screen high, with the event card and the rest under it.
It never autoplays: play runs the current step and stops at its end, so the reader gets
to the prose before going on. Space, ←/→, PageUp/PageDown and Home/End drive it; each
event is announced ("Evento 16 de 19. kubelet (worker2) para kube-apiserver. …"), and a new step's
title first. Off screen, in a hidden tab or with `prefers-reduced-motion` nothing moves,
not even the change of layer. **Ampliar** opens the view full screen, on the current event,
with its own event card, controls and announcements (the page behind a modal dialog is
inert): the zoomed view follows the walkthrough across layers and views, plays the same way,
and closing it leaves the figure on the event where the dialog stopped.
A deep link lands paused on one event: `#/learn/<slug>/<marco>/wt/<id>/<evento>` (the
4th segment is `wt`, which is why no concept may have that id); moving inside the player
replaces the entry instead of adding history.

**The nature of a state** (Fase 1.9). A state of an `estados` diagram can carry `natureza:`, from a closed catalog:

| `natureza` | Means | Glyph |
| --- | --- | --- |
| `neutro` | an internal step, no decision pending | none |
| `externo` | waiting for a third party (SPI, PSP, IdP) | send |
| `indeterminado` | unknown result, needs a query or a reconciliation | hourglass |
| `sucesso` | positive outcome | confirmed |
| `falha` | rejection or reversal | undone |

The glyph comes from the nature, not from the author (the build still refuses `icone` in `estados`). Border, glyph and label take the nature's color, from tokens in `style.css` that a test checks for contrast. The build fails on:
- a nature outside the catalog;
- `indeterminado` in `finais`: an unknown result is never an end;
- `indeterminado` with no path to a final state;
- a final state whose nature is neither `sucesso` nor `falha`.

**What travels, and indicators per step** (Fase 1.9). In an animated diagram of `estados`, what travels along the transition is the **payment's token**: a diamond, the object that changes state. It is not a message, so it is not the round packet of a topologia, and the walkthrough rule "an absence is never a `reply`" does not apply to it. With reduced motion there is no token; the transition is highlighted.

Any animated diagram can declare up to 3 `indicadores` (`id`, `rotulo` ≤ 18). A step of `animacao` sets them with `indicadores: { spi: { valor: "prazo vencido", natureza: indeterminado } }` (`valor` ≤ 24, `natureza` from the catalog above). The value is cumulative, like the states, and shows "—" until the first step that sets it.

Indicators are **authored text, not telemetry**. The cards are the walkthrough metrics' cards, categorical: the nature's color plus the text mark "mudou", never color alone. `aria-live` says only what changed, and the textual description lists the values after each step. The build fails on an unknown id, a value or label too long, a nature outside the catalog, an indicator no step sets, and indicators in a diagram without `animacao`.

**Accumulated metrics** (Fase 1.8). A walkthrough can declare up to 3 `metricas`. Each has:
- `id`;
- `rotulo`, at most 18 characters;
- optional `unidade`, up to 4 characters: `s`, `min`, `h`, `R$`, `%`…;
- `casas` (0–4);
- optional `max`, shown as "N de M";
- optional `icone`, from the catalog.

An event changes them with `metricas: { transito: "=120.00", envios: "+1" }`: `=N` sets, `+N` adds, and the value is cumulative, like the states. A metric shows "—" until the first event that sets it. The compiler computes every value after every event and writes it as text (decimal comma; `R$` before the number, the other units after it). The player only shows it, with no arithmetic and no animation.

The build fails on:
- an unknown metric;
- an operation that is neither `+N` nor `=N`;
- more decimal places than `casas`;
- a negative time or money value;
- a value past `max`;
- a declared metric no event sets.

The cards live in `walkthrough-metricas.js` (≤ 1 KB gzip), downloaded only for a walkthrough with metrics. The card an event changed is marked with ▲, never by color alone. `aria-live` adds only the metrics that changed, and the textual description lists the values after each event. **Every number needs a source** in the milestone, a panel or the hands-on. If there is none (a timeout the content never quantifies, say), that metric does not exist.

**Walkthrough or animated diagram.** Use a walkthrough when the process has **more than
12 steps, or changes scale** (cluster → node), **or needs a panel** that ties an event to
the YAML, the command or the log the reader sees; anything shorter stays an animated
diagram. `msg` is an assertion in the present with its subject ("O scheduler grava um
Binding para o worker2"), not a label. Numbers agree across YAML, panel, `msg` and
prose — replicas, node names, the one Pod followed — and with the rest of the track
(the kubernetes pilot uses the track's 3 replicas and the `kind` cluster of milestone 01,
not new ones). A panel that shows tool output that was not captured from a real run says
so in its `nota` ("Saída ilustrativa").

**Icons by component type** (Fase 1.8). A node of a `topologia` or a participant of a
`sequencia` can carry `icone:` from a closed catalog of 19 (13 of Fase 1.8, 6 from the
unfreeze of 06/dez/2026). Each icon fixes the node's shape,
so the author picks only the icon:

| `icone` | For | Shape |
|---|---|---|
| `cliente` | app, browser, device, `kubectl` | pill |
| `pessoa` | end customer, support, on-call, operator | pill |
| `servico` | application service (`pix-gateway`, `fin-flow`, an API) | box |
| `gateway` | API gateway, ingress, edge | box |
| `rede` | DNS, load balancer, proxy, `kube-proxy`, CNI, Toxiproxy | hexagon |
| `banco` | relational or document database, `etcd`, a ledger as storage | cylinder |
| `cache` | Redis used as a cache, local cache | short cylinder |
| `fila` | Kafka, queue, topic, event bus | horizontal tube |
| `job` | timer, cron, reconciliation, batch | box |
| `arquivo` | object, settlement file, backup | folded corner |
| `identidade` | IdP, authorization server, HSM, KMS | box |
| `plataforma` | control-plane components, scheduler, kubelet, runtime | box |
| `instituicao` | SPI/BACEN, a third-party PSP, DICT, a data holder seen from outside | double border |
| `thread` | thread, goroutine, virtual thread, execution frame | box |
| `memoria` | variable, field, shared structure, heap, in-memory object | box |
| `telemetria` | metric, trace, span, log as a **signal** | box |
| `mensagem` | event, command, message as **data** | folded corner |
| `conta` | accounting account (asset, liability, transitory…) | box |
| `lancamento` | journal entry, posting, movement | folded corner |

The catalog lives in `aggregator/internal/course/diagrams_icones.go`; the icons are authored
symbols in `web/assets/icones.svg`, drawn in `currentColor` and decorative (the label stays
the accessible name). Each symbol is `i-<icone>`, on a 24×24 grid with a 1.5 stroke, round caps
and joins, `path`/`circle`/`rect` only and no text, and must read at 16 px. The sprite carries no
comments: every byte counts on the player's route budget (`web/tests/route-budget.spec.js`).

- **What an icon is not:** an icon says **what** the component is; `papel` says **how** it takes part in that figure. The two coexist.
- **Where icons are refused:** in a `fluxo` (nodes are activities) or in `estados` (nodes are states), `icone` is a build error. So is an icon outside the catalog, and a walkthrough actor drawn with different icons in two layers. A walkthrough has no icon field of its own: actors inherit it from their layer node.
- **Choosing between two icons:** the icon describes the component's role **in that figure**. In a diagram about storage the ledger is `banco`; in a diagram of services it is `servico`. The ambiguous pairs:
  - `mensagem` × `fila`: the data × the medium. The event is `mensagem`; the broker or topic that carries it is `fila`.
  - `telemetria` × `servico`/`banco`: the signal × who collects or keeps it. The metric is `telemetria`; the collector is `servico`; Prometheus or Loki is `banco`.
  - `memoria` × `cache`: inside the process × a cache component. A field or an `AtomicLong` is `memoria`; Redis is `cache`.
  - `conta` × `banco`: the accounting concept × the storage. The payer's account in a posting is `conta`; the ledger's database is `banco`.
  - `thread` × `job`: who executes × what runs on a schedule. A goroutine is `thread`; a nightly reconciliation is `job`.
  - `plataforma` × `conta`: a cloud account × an accounting account. **A cloud account is `plataforma`**: an AWS account, an Azure subscription or management group. `conta` is accounting only.
  - `cache` × `banco` for Redis: Redis as a cache is `cache`; Redis holding state whose loss has an effect (a lock or lease, an idempotency reservation, a counter) is `banco`.
- **Width:** a diagram with icons is 20 px wider per cell. If that crosses the 1,100 px warning, shorten a label; never raise the ceiling.
- **Convention:** every **new** `topologia` and `sequencia` has an icon on every node. The older diagrams get them track by track, when the track is revisited; the "Ícones" and "Natureza" columns of `go run ./cmd/cobertura` show how far each track is.
- **Ratchet** (visual retrofit, `web/docs/AUDITORIA-retrofit-visuais.md`): a track enters it by setting `cobertura_completa: true` in its `course.yaml` (checked by `aggregator/internal/course/diagrams_catraca.go`) in the PR that completes it, and never leaves. For a track in the ratchet, a `topologia` node or a `sequencia` participant without `icone`, or an `estados` state without `natureza`, fails the build. When no icon of the catalog fits, the case goes to "Pedidos ao player" in the track's audit file (`web/docs/auditoria-retrofit/<trilha>.md`), never to a node without an icon.

**The camera** (Fase 1.9). A step player (an animated diagram, a walkthrough, inline or in
Ampliar) shows the whole drawing while it reads: its smallest label, at its font size times
the scale the figure shows it at, renders at **10 px or more** (`LEGIVEL_PX` in
`diagram-camera.js`, the one criterion in every mode), and nothing scrolls. Below that the
camera frames each step's focus, never past 1:1; a drag or "Ajustar à tela" hands it to the
reader until "Seguir o passo". `diagram-camera.spec.js` and `diagram-walkthrough-camera.spec.js`
check, on every step and event in four viewports, that the focus is on screen and that the
drawing reads whenever the camera is off.

**Budgets: per file and per route.** Each module of the front has a gzip ceiling of its own
(`web/tests/diagram-budget.spec.js`), and each kind of route has one for everything it
downloads (`web/tests/route-budget.spec.js`: code, the player's share of it, and data apart,
each the measure of its date plus 10%). A route is one milestone: a course opens with every
milestone's HTML built but no figure drawn, and a milestone's renderer and players are
downloaded when it is first opened (`sections.js` `hydrateMilestone`, 06/dez/2026). Opening a
course with no milestone expanded downloads no diagram module, and the route "trilha aberta
sem marco expandido" holds that. **A module may be extracted only if it loads on
demand**: it must stay off some route where the file it came from loads. Extracting code
just to fit a per-file ceiling does not count; the route ceiling decides. Raise a ceiling
only with a date and a reason.

**Player frozen since 01/dez/2026.** `diagram*.js`, `walkthrough*.js` and the sprite only
take: defect fixes, accessibility, performance, and what new content needs **within the
existing schema**. A new player feature (an event type, a camera mode, a visual component)
needs a plan approved by Julio first. Out until then: nodes that appear progressively,
labels anchored to nodes, a deadline ring, and semantic tokens on the step states of a
`topologia`. The focus is the content: icons, `natureza` and selective animation, track by
track (`web/docs/AUDITORIA-retrofit-visuais.md`, one file per track in
`web/docs/auditoria-retrofit/`), guided by `go run ./cmd/cobertura`. When a track needs
something the player doesn't do, it is not built: it goes to "Pedidos ao player" in that
track's file, and the diagram stays static.

**First unfreeze, 06/dez/2026 (approved by Julio).** Scope: only the icon catalog and the sprite
grow, by six icons (`thread`, `memoria`, `telemetria`, `mensagem`, `conta`, `lancamento`), with
shapes that already exist, no renderer change and no new schema field. Everything else above
stays frozen, including animating a side-by-side pair without the camera (`spring-boot`).

**Illustrations** (what isn't a graph — the anatomy of a log record, say) are authored
images in `content/courses/<trilha>/assets/` (`svg`, `png` or `webp`, at most 200 KB),
referenced as `![alt text](assets/file.svg)` with a non-empty alt. Remote images and
hotlinks fail the build; the files are copied to `web/data/assets/<slug>/`.

Each track with a capstone component also opens with a **"você está aqui"** mini-map:
its component on the fin-platform map, between what it uses and what uses it, linking to
`#/fin-platform` (drawn from `capstones.json` with the same SVG primitives).

### Compiling

The same `go run .` that builds the feed also compiles tracks: it renders each
milestone's markdown to HTML (goldmark, GFM), **sanitizes it at build time**
(`bluemonday`), and writes `web/data/courses/<slug>.json` plus a lightweight
`index.json` catalog. A malformed track is logged and skipped — it never aborts the
feed build (and vice versa). Validation failures: missing/duplicate `slug`, a milestone
file listed but absent, a duplicate milestone `id`, or invalid frontmatter.

Skipping is right in production and dangerous in CI — a track can disappear from the
site without anything turning red. `go test ./...` (a required CI step) closes that:
`TestCompileRealContent` compiles the real `content/courses` and fails if any track was
skipped or came out with zero milestones, `TestQuizNotGameable` enforces the length rule
above across every quiz in the repo, `TestShuffleIsStableAndKeepsTheAnswer` guards that
the shuffle stays deterministic and never loses the correct answer, and
`TestGlossaryIsDeclared` catches a `GLOSSARIO.md` that no manifest declares — which would
otherwise compile in silence and never render. `TestConceitosResolve` fails on an invalid
`conceitos.yaml` (ids, owners, alias collisions, an owner that never mentions its own
concept, an empty `resumo` with no glossary entry to fall back on), and
`go test ./internal/course -run TestRelatorioConceitos -v` prints the non-blocking curation
report: links per concept, links cut by the cap, and the candidate terms not yet registered.

## Running locally

```bash
cd aggregator
OUTPUT_FILE=../web/data/feed.json go run .
# then serve web/ with any static server, e.g.:
python3 -m http.server 8080 --directory web
```

## Deployment

Push to `main` or wait for the 6-hour cron. GitHub Actions builds the feed and deploys to GitHub Pages automatically.

**Setup (one-time):** Enable GitHub Pages in Settings → Pages → Source: GitHub Actions.

## Adding sources

Edit `aggregator/sources.yaml` — add an entry with `id`, `name`, `category`, and RSS/Atom `url`. The aggregator discovers and caps items automatically.

## Config

Environment variables (override `sources.yaml` defaults):

| Variable | Default | Description |
|---|---|---|
| `SOURCES_FILE` | `sources.yaml` | Path to sources config |
| `SERIES_FILE` | `series.yaml` | Path to curated Baeldung series |
| `OUTPUT_FILE` | `../web/data/feed.json` | Output path for feed JSON |
| `CACHE_DIR` | `cache` | Per-source fetch cache directory |
| `COURSES_CONTENT_DIR` | `content/courses` | Source folder for authored tracks |
| `COURSES_OUTPUT_DIR` | `../web/data/courses` | Output dir for compiled track JSON |

## Licenses

- **Code** (the aggregator, the tools, the site in `web/`, and every source file inside `aggregator/content/`, such as the desafios' skeletons, tests and reference solutions): [MIT](LICENSE).
- **Content** (the trilhas, marcos, tutorials, quizzes, glossaries, diagrams, desafios and paths in `aggregator/content/`, and the docs in `web/docs/`): [CC BY-NC-SA 4.0](LICENSE-CONTENT). You may copy and adapt it with credit, for non-commercial use, under the same license.
- **Third-party articles:** the radar only links to them. Their titles and summaries in `web/data/feed.json` belong to their authors and outlets, and neither license above applies to them.

Security reports and the repository's controls: [SECURITY.md](SECURITY.md).
