// @ts-check
// Diagnóstico da Fase 1.9 (item 1): para cada diagrama com animação, em cada
// viewport do plano (§3.4), mede a figura inline e o "Ampliar". Registra o
// tamanho natural, a escala, se há corte (conteúdo além da área visível), a
// escala de "Ajustar à tela", o menor rótulo nela e a fração da altura do
// diálogo que sobra para o diagrama. Grava medidas.json para a auditoria.
const { test } = require('../../web/node_modules/@playwright/test');
const fs = require('fs');
const path = require('path');

const DIAGRAMAS = fs.readFileSync(path.join(__dirname, 'animados.txt'), 'utf8').trim().split('\n').map((l) => l.split(' '));
const VIEWPORTS = [[360, 740], [740, 360], [844, 390], [1280, 800]];
const OUT = path.join(__dirname, 'medidas.json');
const medidas = [];

for (const [w, h] of VIEWPORTS) {
  for (const [slug, id, marco, tipo] of DIAGRAMAS) {
    test(`${w}x${h} ${slug}/${id}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto(`/#/learn/${slug}`);
      await page.locator(`.timeline-node[data-id="${marco}"] .node-toggle`).click({ timeout: 5000 });
      const fig = page.locator(`figure[data-diagrama="${slug}/${id}"]`);
      await fig.locator('.diagrama-player').waitFor({ timeout: 5000 });
      const inline = await fig.evaluate((f) => {
        const svg = /** @type {SVGSVGElement} */ (f.querySelector('svg'));
        const area = /** @type {HTMLElement} */ (f.querySelector('.diagrama-area'));
        const vw = Number((svg.getAttribute('viewBox') || '').split(' ')[2]);
        return { escala: svg.getBoundingClientRect().width / vw, rola: area.scrollWidth > area.clientWidth + 1 };
      });
      await fig.locator('.diagrama-ampliar').click();
      const d = page.locator('dialog.diagrama-dialogo');
      await d.locator('svg').waitFor({ timeout: 5000 });
      const zoom = await d.evaluate((dlg) => {
        const area = /** @type {HTMLElement} */ (dlg.querySelector('.diagrama-dialogo-area'));
        const svg = /** @type {SVGSVGElement} */ (area.querySelector('svg'));
        const [, , vw, vh] = (svg.getAttribute('viewBox') || '').split(' ').map(Number);
        const aw = area.clientWidth - 32; // the area's 1rem padding
        const ah = area.clientHeight - 32;
        return {
          natural: [vw, vh],
          area: [aw, ah],
          corta: area.scrollWidth > area.clientWidth + 1 || area.scrollHeight > area.clientHeight + 1,
          ajuste: Math.min(aw / vw, ah / vh),
          alturaDiagrama: area.clientHeight / dlg.clientHeight,
        };
      });
      medidas.push({
        viewport: `${w}x${h}`, diagrama: `${slug}/${id}`, tipo,
        inline: { escala: +inline.escala.toFixed(2), rola: inline.rola },
        ampliar: {
          ...zoom,
          ajuste: +zoom.ajuste.toFixed(2),
          // 12px edge labels, 13px node labels: the smaller one, at "Ajustar à tela".
          menorRotuloAjustado: +(12 * Math.min(1, zoom.ajuste)).toFixed(1),
          alturaDiagrama: +zoom.alturaDiagrama.toFixed(2),
        },
      });
    });
  }
}

test.afterAll(() => fs.writeFileSync(OUT, `${JSON.stringify(medidas, null, 1)}\n`));
