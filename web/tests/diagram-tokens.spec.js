// @ts-check
// The tokens of a state's nature (Fase 1.9, §4.3). The contrast is computed
// from the stylesheets themselves (style.css for the colors, course.css for
// the tint and the receded opacity), so a token edited without checking
// fails here: label >= 4.5:1 on the node's tinted fill, border >= 3:1 on the
// figure's surface, and both still pass when the state recedes. The site has
// one theme (AUDITORIA-icones-e-metricas.md, §1).
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const { injectDiagramas, SLUG } = require('./helpers/diagramas');

const style = fs.readFileSync(path.join(__dirname, '..', 'style.css'), 'utf8');
const course = fs.readFileSync(path.join(__dirname, '..', 'course.css'), 'utf8');
const NATUREZAS = ['neutro', 'externo', 'indeterminado', 'sucesso', 'falha'];

const token = (name) => {
  const m = style.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`));
  if (!m) throw new Error(`token --${name} not found in style.css`);
  return m[1];
};
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lum = (c) => {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
// color-mix(in srgb, a p%, b) and an opacity over a backdrop: the same
// per-channel average in sRGB.
const mix = (a, b, p) => a.map((v, i) => v * p + b[i] * (1 - p));

test('the tokens of every nature pass WCAG, also receded', () => {
  const tint = Number((course.match(/--sem-fundo: color-mix\(in srgb, var\(--sem-neutro\) (\d+)%, var\(--surface2\)\)/) || [])[1]) / 100;
  const recuo = Number((course.match(/stroke-opacity: ([\d.]+); fill-opacity: ([\d.]+);/) || [])[1]);
  expect(tint).toBeGreaterThan(0);
  expect(recuo).toBeGreaterThan(0);
  const surface = rgb(token('surface'));
  const surface2 = rgb(token('surface2'));
  const report = [];
  for (const n of NATUREZAS) {
    const c = rgb(token(`sem-${n}`));
    const fundo = mix(c, surface2, tint);
    const fundoRecuado = mix(fundo, surface, recuo);
    const bordaRecuada = mix(c, surface, recuo);
    for (const [what, value, min] of [
      ['rótulo sobre o fundo', ratio(c, fundo), 4.5],
      ['rótulo sobre o fundo recuado', ratio(c, fundoRecuado), 4.5],
      ['borda sobre a figura', ratio(c, surface), 3],
      ['borda recuada sobre a figura', ratio(bordaRecuada, surface), 3],
    ]) {
      if (value < min) report.push(`${n}: ${what} ${value.toFixed(2)}:1 (mínimo ${min}:1)`);
    }
  }
  expect(report).toEqual([]);
});

test('a state with a nature draws its glyph and its color; neutro has no glyph', async ({ page }) => {
  await injectDiagramas(page);
  await page.goto(`/#/learn/${SLUG}`);
  await page.locator('.timeline-node').first().locator('.node-toggle').click();
  const fig = page.locator('figure[data-diagrama="kafka/exemplo-estados"]');
  await expect(fig.locator('svg')).toBeVisible();
  const resolved = fig.locator('[data-id="resolved"]');
  await expect(resolved).toHaveClass(/diagrama-no--nat-sucesso/);
  await expect(resolved.locator('use.diagrama-no-icone')).toHaveAttribute('href', 'assets/icones.svg#i-est-confirmado');
  await expect(fig.locator('[data-id="firing"] use.diagrama-no-icone')).toHaveAttribute('href', 'assets/icones.svg#i-est-enviar');
  await expect(fig.locator('[data-id="inactive"] use')).toHaveCount(0);
  await expect(fig.locator('[data-id="pending"]')).not.toHaveClass(/diagrama-no--nat-/);
  // Border and label in the nature's color, resolved by the engine.
  const cores = await resolved.evaluate((g) => {
    const probe = document.createElement('span');
    probe.style.color = 'var(--sem-sucesso)';
    document.body.append(probe);
    const want = getComputedStyle(probe).color;
    probe.remove();
    return {
      want,
      borda: getComputedStyle(/** @type {Element} */ (g.querySelector('.diagrama-no-caixa'))).stroke,
      rotulo: getComputedStyle(/** @type {Element} */ (g.querySelector('.diagrama-no-rotulo'))).fill,
    };
  });
  expect(cores.borda).toBe(cores.want);
  expect(cores.rotulo).toBe(cores.want);
});
