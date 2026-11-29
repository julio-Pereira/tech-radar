// @ts-check
// Fase 1.9, §6: the stepper and the layout with less than 480 px of height.
const { test, expect } = require('@playwright/test');
const { injectDiagramas, SLUG } = require('./helpers/diagramas');

async function abrirPix(page) {
  await page.goto('/#/learn/system-design');
  await page.locator('.timeline-node[data-id="caso-pix-ponta-a-ponta"] .node-toggle').click();
  const fig = page.locator('figure[data-diagrama="system-design/sd-pix-estados"]');
  await expect(fig.locator('.diagrama-player')).toBeVisible();
  return fig;
}

test('o stepper tem um botão por passo, com nome, aria-current e a natureza do atual', async ({ page }) => {
  const fig = await abrirPix(page);
  const dots = fig.locator('.diagrama-stepper .diagrama-passo');
  await expect(dots).toHaveCount(6);
  await expect(dots.nth(3)).toHaveAttribute('aria-label', 'Ir ao passo 4: O SPI não responde no prazo: o resultado é desconhecido, e não se reenvia');
  await expect(dots.nth(0)).toHaveAttribute('aria-current', 'step');
  await dots.nth(3).click();
  await expect(fig.locator('.diagrama-player-posicao')).toHaveText('passo 4 de 6');
  await expect(dots.nth(3)).toHaveAttribute('aria-current', 'step');
  await expect(dots.nth(0)).not.toHaveAttribute('aria-current', 'step');
  // Clicking pauses: nothing advances on its own.
  await page.waitForTimeout(3000);
  await expect(fig.locator('.diagrama-player-posicao')).toHaveText('passo 4 de 6');
  // By keyboard too.
  await dots.nth(1).focus();
  await page.keyboard.press('Enter');
  await expect(fig.locator('.diagrama-player-posicao')).toHaveText('passo 2 de 6');
});

test('a 360 px, com 10 passos, todo alvo do stepper tem pelo menos 24 x 24 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/#/learn/entrega-continua-e-devops');
  await page.locator('.timeline-node[data-id="release-e-rollback-por-slo"] .node-toggle').click();
  const fig = page.locator('figure[data-diagrama="entrega-continua-e-devops/ec-canary-vs-ab"]');
  const dots = fig.locator('.diagrama-stepper .diagrama-passo');
  await expect(dots).toHaveCount(10);
  const sizes = await dots.evaluateAll((bs) => bs.map((b) => [b.getBoundingClientRect().width, b.getBoundingClientRect().height]));
  for (const [w, h] of sizes) {
    expect(w).toBeGreaterThanOrEqual(24);
    expect(h).toBeGreaterThanOrEqual(24);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

for (const [w, h] of [[844, 390], [740, 360]]) {
  test(`no Ampliar a ${w}x${h}, o diagrama ocupa pelo menos 65% da altura e o cabeçalho cabe numa linha`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const fig = await abrirPix(page);
    await fig.locator('.diagrama-ampliar').click();
    const dialog = page.locator('dialog.diagrama-dialogo');
    await expect(dialog.locator('svg')).toBeVisible();
    const m = await dialog.evaluate((d) => ({
      area: /** @type {HTMLElement} */ (d.querySelector('.diagrama-dialogo-area')).getBoundingClientRect().height,
      dialogo: d.getBoundingClientRect().height,
      titulo: /** @type {HTMLElement} */ (d.querySelector('h2')).getBoundingClientRect().height,
    }));
    expect(m.area / m.dialogo).toBeGreaterThanOrEqual(0.65);
    expect(m.titulo).toBeLessThan(30); // one line
    // The full title stays the dialog's accessible name.
    await expect(dialog).toHaveAccessibleName(/mesmo sem resposta do SPI$/);
  });
}

test('com altura curta, os indicadores ficam no cabeçalho do Ampliar e saem ao fechar', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await injectDiagramas(page);
  await page.goto(`/#/learn/${SLUG}`);
  await page.locator('.timeline-node[data-id="log-distribuido"] .node-toggle').click();
  const fig = page.locator('figure[data-diagrama="kafka/exemplo-animado"]');
  await expect(fig.locator('.wt-metrica')).toHaveCount(2);
  await fig.locator('.diagrama-ampliar').click();
  const topo = page.locator('dialog.diagrama-dialogo .diagrama-dialogo-topo');
  await expect(topo.locator('.wt-metrica')).toHaveCount(2);
  await page.locator('dialog.diagrama-dialogo .diagrama-fechar').click();
  await expect(topo.locator('.wt-metrica')).toHaveCount(0);
});

test('no walkthrough, os pontos das etapas são botões que levam à etapa', async ({ page }) => {
  await page.goto('/#/learn/kubernetes/arquitetura/wt/k8s-do-apply-ao-pod-ready/1');
  const fig = page.locator('figure.walkthrough[data-walkthrough="kubernetes/k8s-do-apply-ao-pod-ready"]');
  const pts = fig.locator('.wt-pontos .wt-ponto');
  await expect(pts).toHaveCount(7);
  await expect(pts.nth(0)).toHaveAttribute('aria-current', 'step');
  await expect(pts.nth(2)).toHaveAttribute('aria-label', /^Ir à etapa 3: /);
  await pts.nth(2).click();
  await expect(fig.locator('.wt-etapa-pos')).toContainText('Etapa 3 de 7');
  await expect(pts.nth(2)).toHaveAttribute('aria-current', 'step');
});
