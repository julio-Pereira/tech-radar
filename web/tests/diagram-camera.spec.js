// @ts-check
// The camera (Fase 1.9, §3.4): the test that was missing. "Labels inside the
// viewBox" passed while the reader still saw a cut, because the cut was in
// the container's visible area. Here, on every step of every diagram with
// animacao, in the plan's four viewports, inline and in Ampliar, every
// element of the step's focus must lie inside the visible area. The focus
// is derived here on its own, from the compiled spec, not read back from
// the player. And where the camera is off, the whole drawing reads: its
// smallest label renders at 10 px or more (helpers/legivel.js).
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { legivel } = require('./helpers/legivel');

const dataDir = path.join(__dirname, '..', 'data');
const diagramDir = path.join(dataDir, 'diagramas');
const animados = fs.existsSync(diagramDir) ? fs.readdirSync(diagramDir).filter((f) => f.endsWith('.json')).flatMap((f) => {
  const slug = f.slice(0, -5);
  const course = JSON.parse(fs.readFileSync(path.join(dataDir, 'courses', `${slug}.json`), 'utf8'));
  return Object.values(JSON.parse(fs.readFileSync(path.join(diagramDir, f), 'utf8')).diagramas)
    .filter((/** @type {any} */ d) => d.animacao)
    .map((/** @type {any} */ d) => ({
      slug, d,
      marco: course.milestones.find((/** @type {any} */ m) => JSON.stringify(m).includes(`data-diagrama=\\"${slug}/${d.id}\\"`))?.id,
    }));
}) : [];

const VIEWPORTS = [[360, 740], [740, 360], [844, 390], [1280, 800]];
// Chromium runs the whole matrix. The camera's arithmetic (getBBox and the
// viewBox) is the same in every engine; what differs is rendering, and one
// viewport per engine catches that. Firefox and WebKit run the report's
// case, 844x390, on every diagram: CI time, not a failure hidden.
const CROSS_ENGINE_VIEWPORT = '844x390';

/** Selectors of the focus of step k, derived from the spec (§3.2). */
function focusOf(d, k) {
  const s = d.animacao[k];
  const prev = k ? d.animacao[k - 1] : {};
  if (s.foco) return s.foco.map((id) => `[data-id="${id}"], [data-part="${id}"]`);
  if (d.tipo === 'sequencia') {
    const from = prev.ate || 0;
    const out = [];
    for (let m = from; m < (s.ate || 0); m++) {
      out.push(`[data-msg="${m}"]`);
      for (const p of [d.mensagens[m].de, d.mensagens[m].para]) out.push(`[data-part="${p}"]`);
    }
    return out;
  }
  const fl = s.transicao ? [s.transicao] : s.fluxos || [];
  const ids = s.atual ? [s.atual, ...fl.flatMap((f) => [f.de, f.para])]
    : [...Object.keys(s.estados || {}).filter((id) => !k || (prev.estados || {})[id] !== s.estados[id]), ...fl.flatMap((f) => [f.de, f.para])];
  return [...ids.map((id) => `[data-id="${id}"]`), ...fl.map((f) => `[data-aresta="${f.de}>${f.para}"]`)];
}

/** Elements of the focus outside the visible area of their container. */
async function outside(svg, area, sels) {
  return svg.evaluate((s, { sels, areaSel }) => {
    const a = /** @type {HTMLElement} */ (s.closest(areaSel)).getBoundingClientRect();
    const out = [];
    for (const sel of sels) {
      for (const el of s.querySelectorAll(sel)) {
        const r = el.getBoundingClientRect();
        if (r.left < a.left - 1 || r.right > a.right + 1 || r.top < a.top - 1 || r.bottom > a.bottom + 1) {
          out.push(`${sel} (${[r.left, r.right, r.top, r.bottom].map(Math.round)} fora de ${[a.left, a.right, a.top, a.bottom].map(Math.round)})`);
        }
      }
    }
    return out;
  }, { sels, areaSel: area });
}

test('the build produced animated diagrams, each cited by a milestone', () => {
  expect(animados.length).toBeGreaterThan(30);
  for (const { slug, d, marco } of animados) expect(marco, `${slug}/${d.id}`).toBeTruthy();
});

for (const [w, h] of VIEWPORTS) {
  for (const { slug, d, marco } of animados) {
    test(`${slug}/${d.id} a ${w}x${h}: o foco de todo passo fica na área visível e, sem câmera, o desenho é legível, inline e no Ampliar`, async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium' && `${w}x${h}` !== CROSS_ENGINE_VIEWPORT, `matriz completa só no Chromium; neste motor, só ${CROSS_ENGINE_VIEWPORT}`);
      // Instant camera: the test checks where it lands, not the easing.
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width: w, height: h });
      await page.goto(`/#/learn/${slug}`);
      await page.locator(`.timeline-node[data-id="${marco}"] .node-toggle`).click();
      const fig = page.locator(`figure[data-diagrama="${slug}/${d.id}"]`);
      await expect(fig.locator('.diagrama-player')).toBeVisible();
      const problems = [];
      const svg = fig.locator('.diagrama-area > svg');
      for (let k = 0; k < d.animacao.length; k++) {
        if (k) await fig.locator('.diagrama-player-proximo').click();
        await expect(fig.locator('.diagrama-player-posicao')).toHaveText(`passo ${k + 1} de ${d.animacao.length}`);
        problems.push(...(await outside(svg, '.diagrama-area', focusOf(d, k))).map((p) => `inline passo ${k + 1}: ${p}`));
        problems.push(...(await legivel(svg, `inline passo ${k + 1}`)));
      }
      await fig.locator('.diagrama-ampliar').click();
      const dialog = page.locator('dialog.diagrama-dialogo');
      await expect(dialog.locator('.diagrama-player')).toBeVisible();
      await dialog.locator('.diagrama-player-inicio').click();
      const zsvg = dialog.locator('.diagrama-dialogo-area > svg');
      for (let k = 0; k < d.animacao.length; k++) {
        if (k) await dialog.locator('.diagrama-player-proximo').click();
        await expect(dialog.locator('.diagrama-player-posicao')).toHaveText(`passo ${k + 1} de ${d.animacao.length}`);
        problems.push(...(await outside(zsvg, '.diagrama-dialogo-area', focusOf(d, k))).map((p) => `Ampliar passo ${k + 1}: ${p}`));
        problems.push(...(await legivel(zsvg, `Ampliar passo ${k + 1}`)));
      }
      expect(problems).toEqual([]);
    });
  }
}

test('no desktop, um diagrama que cabe não move a câmera entre os passos', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/#/learn/system-design');
  await page.locator('.timeline-node[data-id="caso-pix-ponta-a-ponta"] .node-toggle').click();
  const fig = page.locator('figure[data-diagrama="system-design/sd-pix-estados"]');
  await expect(fig.locator('.diagrama-player')).toBeVisible();
  const svg = fig.locator('.diagrama-area > svg');
  await expect(svg).not.toHaveClass(/diagrama-camera/);
  const vb = await svg.getAttribute('viewBox');
  for (let k = 1; k < 6; k++) {
    await fig.locator('.diagrama-player-proximo').click();
    await expect(svg).toHaveAttribute('viewBox', /** @type {string} */ (vb));
  }
});

test('arrastar suspende a câmera, e "Seguir o passo" a retoma', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/#/learn/system-design');
  await page.locator('.timeline-node[data-id="caso-pix-ponta-a-ponta"] .node-toggle').click();
  const fig = page.locator('figure[data-diagrama="system-design/sd-pix-estados"]');
  await fig.locator('.diagrama-ampliar').click();
  const dialog = page.locator('dialog.diagrama-dialogo');
  const svg = dialog.locator('.diagrama-dialogo-area > svg');
  await expect(svg).toHaveClass(/diagrama-camera/);
  const seguir = dialog.locator('.diagrama-seguir');
  await expect(seguir).toBeHidden();
  const passo1 = await svg.getAttribute('viewBox');

  const b = /** @type {{x: number, y: number, width: number, height: number}} */ (await svg.boundingBox());
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 - 120, b.y + b.height / 2, { steps: 4 });
  await page.mouse.up();
  await expect(seguir).toBeVisible();
  const arrastado = await svg.getAttribute('viewBox');
  expect(arrastado).not.toBe(passo1);
  // The reader leads: the next step does not move the camera back.
  await dialog.locator('.diagrama-player-proximo').click();
  await expect(svg).toHaveAttribute('viewBox', /** @type {string} */ (arrastado));
  await seguir.click();
  await expect(seguir).toBeHidden();
  await expect(svg).not.toHaveAttribute('viewBox', /** @type {string} */ (arrastado));
});

test('"Ajustar à tela" mostra o desenho inteiro e entrega a câmera ao leitor', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/#/learn/system-design');
  await page.locator('.timeline-node[data-id="caso-pix-ponta-a-ponta"] .node-toggle').click();
  const fig = page.locator('figure[data-diagrama="system-design/sd-pix-estados"]');
  await fig.locator('.diagrama-ampliar').click();
  const dialog = page.locator('dialog.diagrama-dialogo');
  await dialog.locator('.diagrama-ajustar').click();
  await expect(dialog.locator('.diagrama-seguir')).toBeVisible();
  // The whole drawing: every state inside the visible area. Not a fixed
  // viewBox: fitViewBox measures the labels, and fonts differ by engine
  // (1100 wide in Chromium, 1111 in Firefox and WebKit on CI).
  const ids = ['validado', 'transito', 'enviado', 'liquidado', 'verificacao', 'revertido'];
  expect(await outside(dialog.locator('.diagrama-dialogo-area > svg'), '.diagrama-dialogo-area', ids.map((id) => `[data-id="${id}"]`))).toEqual([]);
});
