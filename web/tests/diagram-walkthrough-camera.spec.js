// @ts-check
// The camera in the walkthrough's view (Fase 1.9, item 7). On every event of
// every walkthrough, in the plan's four viewports, inline and in Ampliar, the
// event's edge (or message) and both its ends lie inside the visible area,
// and where the camera is off, the whole drawing reads (helpers/legivel.js).
// Named diagram-* so Firefox and WebKit run it too (CROSS_ENGINE), at 844x390
// only, as the diagram camera's matrix.
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { legivel } = require('./helpers/legivel');

const dataDir = path.join(__dirname, '..', 'data');
const wtDir = path.join(dataDir, 'walkthroughs');
const roteiros = fs.existsSync(wtDir) ? fs.readdirSync(wtDir).filter((f) => f.endsWith('.json')).flatMap((f) => {
  const slug = f.slice(0, -5);
  const course = JSON.parse(fs.readFileSync(path.join(dataDir, 'courses', `${slug}.json`), 'utf8'));
  return Object.values(JSON.parse(fs.readFileSync(path.join(wtDir, f), 'utf8')).walkthroughs).map((/** @type {any} */ w) => ({
    slug, w,
    marco: course.milestones.find((/** @type {any} */ m) => JSON.stringify(m).includes(`data-walkthrough=\\"${slug}/${w.id}\\"`))?.id,
    eventos: w.etapas.flatMap((/** @type {any} */ e) => e.eventos),
  }));
}) : [];

const VIEWPORTS = [[360, 740], [740, 360], [844, 390], [1280, 800]];
const CROSS_ENGINE_VIEWPORT = '844x390';

/** The event's focus that lies outside the visible area of its container. */
async function outside(svg, area, ev) {
  return svg.evaluate((s, { ev, areaSel }) => {
    const a = /** @type {HTMLElement} */ (s.closest(areaSel)).getBoundingClientRect();
    const sels = [`[data-aresta="${ev.de}>${ev.para}"]:not(.diagrama-oculto)`, '[data-msg].diagrama-percorrida',
      ...[ev.de, ev.para].map((id) => `[data-id="${id}"], [data-part="${id}"]`)];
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
  }, { ev, areaSel: area });
}

test('the build produced walkthroughs, each cited by a milestone', () => {
  expect(roteiros.length).toBeGreaterThan(5);
  for (const { slug, w, marco } of roteiros) expect(marco, `${slug}/${w.id}`).toBeTruthy();
});

for (const [vw, vh] of VIEWPORTS) {
  for (const { slug, w, marco, eventos } of roteiros) {
    test(`${slug}/${w.id} a ${vw}x${vh}: a aresta do evento e suas pontas ficam na área visível e, sem câmera, o desenho é legível, inline e no Ampliar`, async ({ page, browserName }) => {
      test.skip(browserName !== 'chromium' && `${vw}x${vh}` !== CROSS_ENGINE_VIEWPORT, `matriz completa só no Chromium; neste motor, só ${CROSS_ENGINE_VIEWPORT}`);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width: vw, height: vh });
      await page.goto(`/#/learn/${slug}`);
      await page.locator(`.timeline-node[data-id="${marco}"] .node-toggle`).click();
      const fig = page.locator(`figure[data-walkthrough="${slug}/${w.id}"]`);
      await expect(fig.locator('.wt-area svg')).toBeVisible();
      const problems = [];
      // Inline by keyboard, the walkthrough's own shortcut.
      await fig.locator('.wt-area').focus();
      for (let n = 0; n < eventos.length; n++) {
        if (n) await page.keyboard.press('ArrowRight');
        await expect(fig.locator('.wt-lado .wt-num')).toHaveText(`Evento ${n + 1} de ${eventos.length}`);
        problems.push(...(await outside(fig.locator('.wt-area > svg'), '.wt-area', eventos[n])).map((p) => `inline evento ${n + 1}: ${p}`));
        problems.push(...(await legivel(fig.locator('.wt-area > svg'), `inline evento ${n + 1}`)));
      }
      await fig.locator('.diagrama-ampliar').click();
      const dialog = page.locator('dialog.diagrama-dialogo');
      await expect(dialog.locator('.wt-zoom')).toBeVisible();
      await dialog.locator('.wt-inicio').click();
      for (let n = 0; n < eventos.length; n++) {
        if (n) await dialog.locator('.wt-prox').click();
        await expect(dialog.locator('.wt-num')).toHaveText(`Evento ${n + 1} de ${eventos.length}`);
        problems.push(...(await outside(dialog.locator('.diagrama-dialogo-area > svg'), '.diagrama-dialogo-area', eventos[n])).map((p) => `Ampliar evento ${n + 1}: ${p}`));
        problems.push(...(await legivel(dialog.locator('.diagrama-dialogo-area > svg'), `Ampliar evento ${n + 1}`)));
      }
      expect(problems).toEqual([]);
    });
  }
}

const PIX = { slug: 'system-design', id: 'sd-pix-resultado-desconhecido' };
async function abrir(page, w, h) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: w, height: h });
  const r = /** @type {any} */ (roteiros.find((x) => x.w.id === PIX.id));
  await page.goto(`/#/learn/${PIX.slug}`);
  await page.locator(`.timeline-node[data-id="${r.marco}"] .node-toggle`).click();
  const fig = page.locator(`figure[data-walkthrough="${PIX.slug}/${PIX.id}"]`);
  await expect(fig.locator('.wt-area svg')).toBeVisible();
  return fig;
}

test('no desktop, a visão inline mostra o desenho inteiro e não move a câmera', async ({ page }) => {
  const fig = await abrir(page, 1280, 800);
  const svg = fig.locator('.wt-area > svg');
  await expect(svg).not.toHaveClass(/diagrama-camera/);
  const vb = await svg.getAttribute('viewBox');
  await fig.locator('.wt-area').focus();
  for (let n = 1; n < 5; n++) {
    await page.keyboard.press('ArrowRight');
    await expect(svg).toHaveAttribute('viewBox', /** @type {string} */ (vb));
  }
  await expect(fig.locator('.diagrama-seguir')).toBeHidden();
});

test('no celular, arrastar a visão suspende a câmera, e "Seguir o passo" a retoma', async ({ page }) => {
  const fig = await abrir(page, 360, 740);
  const svg = fig.locator('.wt-area > svg');
  await expect(svg).toHaveClass(/diagrama-camera/);
  const seguir = fig.locator('.diagrama-seguir');
  await expect(seguir).toHaveCount(1);
  await expect(seguir).toBeHidden();
  await svg.scrollIntoViewIfNeeded();
  const b = /** @type {{x: number, y: number, width: number, height: number}} */ (await svg.boundingBox());
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 - 80, b.y + b.height / 2, { steps: 4 });
  await page.mouse.up();
  await expect(seguir).toBeVisible();
  const arrastado = await svg.getAttribute('viewBox');
  await fig.locator('.wt-area').focus();
  await page.keyboard.press('ArrowRight');
  await expect(fig.locator('.wt-lado .wt-num')).toHaveText(/^Evento 2 /);
  await expect(svg).toHaveAttribute('viewBox', /** @type {string} */ (arrastado));
  await seguir.click();
  await expect(seguir).toBeHidden();
  await expect(svg).not.toHaveAttribute('viewBox', /** @type {string} */ (arrastado));
});

test('trocar para Sequência deixa só o "Seguir o passo" da visão mostrada', async ({ page }) => {
  const fig = await abrir(page, 360, 740);
  await fig.locator('.wt-aba', { hasText: 'Sequência' }).click();
  await expect(fig.locator('.wt-area > svg')).toBeVisible();
  await expect(fig.locator('.diagrama-seguir')).toHaveCount(1);
  await fig.locator('.wt-aba', { hasText: 'Topologia' }).click();
  await expect(fig.locator('.diagrama-seguir')).toHaveCount(1);
});

// Fechamento 1.8/1.9, layout (a): on the desktop the view takes the whole
// column, and the event card under it stays on screen at 1280x800, the view
// shown from its top, under the site's sticky header, with no scrolling.
test('a 1280x800, com a visão em largura total, o cartão do evento aparece sem rolagem em todo walkthrough', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 800 });
  const problems = [];
  for (const { slug, w, marco } of roteiros) {
    await page.goto(`/#/learn/${slug}`);
    await page.locator(`.timeline-node[data-id="${marco}"] .node-toggle`).click();
    const fig = page.locator(`figure[data-walkthrough="${slug}/${w.id}"]`);
    await expect(fig.locator('.wt-area svg')).toBeVisible();
    for (const aba of ['Topologia', 'Sequência']) {
      await fig.locator('.wt-aba', { hasText: aba }).click();
      await expect(fig.locator('.wt-area > svg')).toBeVisible();
      const r = await fig.evaluate((f) => {
        const header = /** @type {HTMLElement} */ (document.querySelector('header')).getBoundingClientRect().bottom;
        window.scrollBy(0, /** @type {HTMLElement} */ (f.querySelector('.wt')).getBoundingClientRect().top - header);
        const visao = /** @type {HTMLElement} */ (f.querySelector('.wt-visao')).getBoundingClientRect();
        const card = /** @type {HTMLElement} */ (f.querySelector('.wt-lado .wt-cartao')).getBoundingClientRect();
        return { cheio: visao.width >= /** @type {HTMLElement} */ (f.querySelector('.wt')).getBoundingClientRect().width - 1, top: card.top, bottom: card.bottom, h: innerHeight };
      });
      if (!r.cheio) problems.push(`${w.id} ${aba}: a visão não ocupa a largura da coluna`);
      if (r.bottom > r.h) problems.push(`${w.id} ${aba}: o cartão termina em ${Math.round(r.bottom)}, abaixo de ${r.h}`);
    }
    await expect(fig.locator('.wt-area > svg')).not.toHaveClass(/diagrama-camera/);
  }
  expect(problems).toEqual([]);
});
