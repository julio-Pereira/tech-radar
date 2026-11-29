// @ts-check
// The site's header in a short viewport (a phone on its side): sticky, it
// wrapped to three lines and covered half the screen, and the walkthrough's
// buttons under it could not be clicked. Below 480 px of height it scrolls
// away with the page; above, it stays sticky.
const { test, expect } = require('@playwright/test');

const abrirPix = async (page) => {
  await page.goto('/#/learn/system-design');
  await page.locator('.timeline-node[data-id="caso-pix-ponta-a-ponta"] .node-toggle').click();
  const fig = page.locator('figure[data-walkthrough="system-design/sd-pix-resultado-desconhecido"]');
  await expect(fig.locator('.wt-area svg')).toBeVisible();
  return fig;
};

for (const [w, h] of [[740, 360], [844, 390]]) {
  test(`a ${w}x${h} o cabeçalho rola com a página e não cobre os botões do walkthrough`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    const fig = await abrirPix(page);
    // A plain click, no keyboard detour: nothing intercepts it.
    await fig.locator('.wt-lado .wt-prox').click({ timeout: 5000 });
    await expect(fig.locator('.wt-lado .wt-num')).toHaveText(/^Evento 2 /);
    await page.evaluate(() => window.scrollTo(0, 800));
    const bottom = await page.locator('header').evaluate((e) => e.getBoundingClientRect().bottom);
    expect(bottom).toBeLessThanOrEqual(0);
  });
}

for (const [w, h] of [[360, 740], [1280, 800]]) {
  test(`a ${w}x${h} o cabeçalho continua fixo no topo`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await abrirPix(page);
    await page.evaluate(() => window.scrollTo(0, 800));
    expect(await page.locator('header').evaluate((e) => e.getBoundingClientRect().top)).toBe(0);
  });
}
