// @ts-check
// The budget per route (fechamento 1.8/1.9). The per-file ceilings in
// diagram-budget.spec.js each pass while the total grows unseen, one
// extracted module at a time. Here, for each kind of route, the same-origin
// .js, .svg and .json the browser downloads until the figures are ready,
// each gzipped with zlib at its default level from the file served, as the
// per-file tests do. Code (.js, .svg) and data (.json) have separate
// ceilings: data grows with the content, not with the code. The player's
// share of the code (diagram*, walkthrough*, the sprite) has its own too:
// 10% of the whole code would hide a new module of several KB. Bytes, not
// rendering: Chromium only.
//
// What a route is, in the code: since 06 dez 2026 (pós-retrofit) a course
// opens with its milestones built but not hydrated, and a milestone's figures
// are drawn when it is opened (sections.js hydrateMilestone). So a route is
// one milestone, whatever the course: the bytes of opening the course plus
// opening that milestone. Before, opening a course drew every figure of it,
// and a route had to be a course whose diagrams were all of one kind.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const WEB = path.join(__dirname, '..');

// Ceiling = measured + 10%. Measured on main + this PR, 03 dez 2026
// (AUDITORIA-player-camera.md, §8.3). Raise one only with a date and a reason.
// 06 dez 2026 (pós-retrofit, marcos sob demanda): every route remeasured by
// milestone. No ceiling goes up: where the new measure is below the old one
// it replaces it, and where it is above (code grew a little since 03 dez,
// within the 10%) the old one stays (AUDITORIA-retrofit-visuais.md,
// Pós-retrofit).
const ROTAS = [
  { nome: 'início', url: '/#/', medido: { codigo: 79165, player: 2053, dados: 175 } },
  // 07 dez 2026 (diagramas nas trilhas novas, PLANO §3): kotlin-backend ganhou
  // diagramas, e "trilha sem diagrama" deixou de existir no catálogo. A rota
  // passa a ser um marco sem diagrama aberto (kotlin-para-quem-vem-de-java),
  // numa trilha que tem diagramas noutros marcos: abrir o marco não pode
  // baixar nenhum módulo de diagrama. Nenhum teto de código sobe.
  { nome: 'marco sem diagrama', url: '/#/learn/kotlin-backend', marco: 'kotlin-para-quem-vem-de-java', semDiagrama: true, semModulosDeDiagrama: true, medido: { codigo: 79165, player: 2053, dados: 70800 } },
  // 06 dez 2026: a course with every kind of figure, opened with no milestone
  // expanded, downloads no diagram module. diagram-svg.js (2053 B) is the
  // shared SVG helper that the minimap, the paths and the capstone import
  // statically, on every route; it is the whole "player" here, as on the
  // home page. Before this route existed, the same page downloaded 24653 B.
  { nome: 'trilha aberta sem marco expandido', url: '/#/learn/system-design', semModulosDeDiagrama: true, medido: { codigo: 79362, player: 2053, dados: 92266 } },
  // 06 dez 2026 (retrofit de visuais, decisão do Julio): arquitetura-de-software
  // ganhou ícones, exigidos pela catraca, e a rota passa a baixar o sprite
  // (assets/icones.svg, 1088 B gz), que conta no player. O player é remedido
  // com o sprite: 8218 + 1088 = 9306 B.
  // 06 dez 2026 (pós-retrofit): a rota é o marco estilos-arquiteturais, só com
  // topologias estáticas. A trilha voltou a ter a animação de
  // as-portas-e-adaptadores, num outro marco, que esta rota não abre.
  { nome: 'marco com diagrama estático', url: '/#/learn/arquitetura-de-software', marco: 'estilos-arquiteturais', medido: { codigo: 85330, player: 9306, dados: 53619 } },
  { nome: 'marco com diagrama animado com indicadores e walkthrough com métricas (caso Pix)', url: '/#/learn/system-design', marco: 'caso-pix-ponta-a-ponta', medido: { codigo: 101756, player: 24644, dados: 101228 } },
  { nome: 'marco com walkthrough e métricas', url: '/#/learn/dados-distribuidos', marco: 'transacoes-distribuidas', medido: { codigo: 101756, player: 24644, dados: 159386 } },
  // 05 dez 2026 (retrofit de visuais): credito-e-risco ganhou diagramas
  // animados e deixou de ser uma rota "só gráfico"; a rota passa a
  // lideranca-tecnica, o único curso com gráfico e sem animação. Código e
  // player medem o mesmo de antes (os mesmos módulos); só o dado é outro
  // curso (AUDITORIA-retrofit-visuais.md, credito-e-risco).
  { nome: 'marco com gráfico', url: '/#/learn/lideranca-tecnica', marco: 'planejar-e-prever-com-dados', medido: { codigo: 88462, player: 11350, dados: 114926 } },
];
const teto = (/** @type {number} */ n) => Math.ceil(n * 1.1);

/** gzip of the served file, by URL path. */
const gz = (/** @type {string} */ p) => zlib.gzipSync(fs.readFileSync(path.join(WEB, decodeURIComponent(p)))).length;

for (const r of ROTAS) {
  test(`orçamento da rota: ${r.nome}`, async ({ page, baseURL, browserName }) => {
    test.skip(browserName !== 'chromium', 'bytes, não renderização: um motor basta');
    const origin = new URL(/** @type {string} */ (baseURL)).origin;
    /** @type {Set<string>} */
    const baixados = new Set();
    page.on('response', (res) => {
      const u = new URL(res.url());
      if (u.origin === origin && /\.(js|svg|json)$/.test(u.pathname) && res.ok()) baixados.add(u.pathname);
    });
    await page.goto(r.url);
    await page.waitForLoadState('networkidle');
    if (r.marco) {
      await page.locator(`.timeline-node[data-id="${r.marco}"] .node-toggle`).click();
      if (r.semDiagrama) {
        // The milestone opens (its prose is hydrated) and has no figure.
        await expect(page.locator(`.timeline-node[data-id="${r.marco}"] .milestone-body`)).toBeVisible();
        await expect(page.locator(`.timeline-node[data-id="${r.marco}"] figure[data-diagrama], .timeline-node[data-id="${r.marco}"] figure[data-walkthrough]`)).toHaveCount(0);
      }
      const figs = page.locator(`.timeline-node[data-id="${r.marco}"] figure[data-diagrama], .timeline-node[data-id="${r.marco}"] figure[data-walkthrough]`);
      if (!r.semDiagrama) await expect(figs.first()).toBeVisible();
      // Every figure ready: lazy ones render once scrolled into view.
      for (let n = 0; n < (await figs.count()); n++) {
        await figs.nth(n).scrollIntoViewIfNeeded();
        await expect(figs.nth(n).locator('svg').first()).toBeVisible();
      }
      await page.waitForLoadState('networkidle');
    }
    const lista = [...baixados].sort().map((p) => ({ p, b: gz(p) }));
    const soma = (/** @type {RegExp} */ re) => lista.filter((x) => re.test(x.p)).reduce((a, x) => a + x.b, 0);
    const codigo = soma(/\.(js|svg)$/);
    const player = soma(/^\/(js\/courses\/(diagram|walkthrough)[^/]*\.js|assets\/icones\.svg)$/);
    // The news feed is fetched from outside at build time: its size follows
    // the day's sources (2 KB on a box without network, 32 KB on CI), not
    // the site's code or content, so it stays out of the route's data.
    const dados = soma(/\.json$/) - lista.filter((x) => x.p === '/data/feed.json').reduce((a, x) => a + x.b, 0);
    if (r.semModulosDeDiagrama) {
      const modulos = lista.map((x) => x.p).filter((p) => /^\/(js\/courses\/(diagram|walkthrough)[^/]*\.js|assets\/icones\.svg)$/.test(p) && p !== '/js/courses/diagram-svg.js');
      expect(modulos, `"${r.nome}" baixou módulo de diagrama sem marco aberto`).toEqual([]);
    }
    console.log(`${r.nome}: código ${codigo} B (player ${player} B), dados ${dados} B\n${lista.map((x) => `  ${x.b}\t${x.p}`).join('\n')}`);
    expect(codigo, `código (js + svg) de "${r.nome}"`).toBeLessThanOrEqual(teto(r.medido.codigo));
    expect(player, `player (diagram*, walkthrough*, sprite) de "${r.nome}"`).toBeLessThanOrEqual(teto(r.medido.player));
    expect(dados, `dados (json) de "${r.nome}"`).toBeLessThanOrEqual(teto(r.medido.dados));
  });
}
