// @ts-check
// The camera's one criterion (fechamento 1.8/1.9): with the camera off, the
// whole drawing is shown, and its smallest label, at its effective font size
// times the scale it renders at, reads at LEGIVEL_PX CSS px or more.
const LEGIVEL_PX = 10;

/**
 * The smallest label of the drawing as rendered, in CSS px, or null while
 * the camera is on (it then frames the step, and the whole is not shown).
 * @param {import('@playwright/test').Locator} svg
 * @returns {Promise<number | null>}
 */
function menorRotuloSemCamera(svg) {
  return svg.evaluate((s) => {
    const el = /** @type {SVGSVGElement} */ (s);
    if (el.classList.contains('diagrama-camera')) return null;
    const k = /** @type {DOMMatrix} */ (el.getScreenCTM()).a;
    return Math.min(...[...el.querySelectorAll('text')].map((t) => parseFloat(getComputedStyle(t).fontSize) * k));
  });
}

/** A problem line when the label reads under LEGIVEL_PX, else none. */
async function legivel(svg, onde) {
  const px = await menorRotuloSemCamera(svg);
  // 0.01 px: float noise between the camera's box and the screen CTM.
  return px !== null && px < LEGIVEL_PX - 0.01 ? [`${onde}: câmera desligada com rótulo de ${px.toFixed(2)} px`] : [];
}

module.exports = { LEGIVEL_PX, menorRotuloSemCamera, legivel };
