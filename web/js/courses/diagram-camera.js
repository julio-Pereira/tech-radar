// The camera of the step players (Fase 1.9, plan §3), shared by the diagram
// player and the walkthrough. Interpolates the viewBox attribute with
// requestAnimationFrame: an attribute, never a style (CSP style-src 'self').
import { button, reduceMotion } from './diagram-core.js';

const PAD = 24; // room around the step's focus, in drawing units
const CAM_MS = 280;
// One criterion in every mode (fechamento 1.8/1.9): the drawing stays whole
// while its smallest label, as shown, reads at LEGIVEL_PX CSS px or more.
export const LEGIVEL_PX = 10;
/**
 * The camera (Fase 1.9, §3). Otherwise, or when the figure would scroll,
 * the svg fills its area and the viewBox frames the step's focus, never
 * past 1:1. A drag or "Ajustar à tela" hands it to the reader until
 * "Seguir o passo".
 */
export function camera(svg, box) {
  const area = svg.parentElement;
  const dialog = area.closest('dialog');
  const seguir = button('diagrama-seguir', 'Seguir o passo', 'Seguir o passo');
  seguir.hidden = true;
  box.insertBefore(seguir, box.lastChild);
  let full = null;
  let now = null;
  let raf = 0;
  let livre = false;
  let alvo = [];
  let fonte = 0; // smallest label font, drawing units
  const set = (v) => { now = v; svg.setAttribute('viewBox', v.map((x) => Math.round(x * 10) / 10).join(' ')); };
  const solta = () => { livre = true; seguir.hidden = false; };
  seguir.addEventListener('click', () => { livre = false; seguir.hidden = true; api.frame(alvo, true); });
  if (dialog) dialog.querySelector('.diagrama-ajustar').addEventListener('click', () => { solta(); if (full) set(full); });
  let drag = null;
  svg.addEventListener('pointerdown', (e) => { if (svg.classList.contains('diagrama-camera')) drag = [e.clientX, e.clientY, now]; });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const k = now[2] / svg.clientWidth;
    const dx = (drag[0] - e.clientX) * k;
    const dy = (drag[1] - e.clientY) * k;
    if (!livre && Math.hypot(dx, dy) < 4) return;
    solta();
    cancelAnimationFrame(raf);
    set([drag[2][0] + dx, drag[2][1] + dy, drag[2][2], drag[2][3]]);
  });
  addEventListener('pointerup', () => { drag = null; });
  const api = {
    seguir,
    frame(els, move, resize) {
      alvo = els;
      if (!full) {
        if (!svg.dataset.ajustado) return;
        full = svg.getAttribute('viewBox').split(' ').map(Number);
        now = full;
        fonte = Math.min(...[...svg.querySelectorAll('text')].map((t) => parseFloat(getComputedStyle(t).fontSize)));
      }
      const [x0, y0, vw, vh] = full;
      // Measured whole, in the figure's own layout (Ampliar: fitted), then
      // set back before paint. diagrama-camera: the camera is on.
      const prev = now;
      set(full);
      svg.classList.toggle('diagrama-camera', !!dialog);
      const caixa = svg.getBoundingClientRect();
      const fits = area.scrollWidth <= area.clientWidth + 1
        && fonte * Math.min(caixa.width / vw, caixa.height / vh) >= LEGIVEL_PX;
      svg.classList.toggle('diagrama-camera', !fits);
      svg.classList.toggle('diagrama-inteiro', !!dialog && fits);
      if (fits) return;
      set(prev);
      if (livre) return;
      const W = svg.clientWidth;
      const H = svg.clientHeight;
      let to = full;
      if (els.length && W && H) {
        const bb = els.map((g) => g.getBBox());
        const l = Math.min(...bb.map((b) => b.x)) - PAD;
        const t = Math.min(...bb.map((b) => b.y)) - PAD;
        const r = Math.max(...bb.map((b) => b.x + b.width)) + PAD;
        const b = Math.max(...bb.map((b) => b.y + b.height)) + PAD;
        const k = Math.min(1, W / (r - l), H / (b - t));
        if (k > Math.min(W / vw, H / vh)) {
          const w = W / k;
          const h = H / k;
          const clamp = (c, s, o, n) => (s >= n ? o + (n - s) / 2 : Math.min(Math.max(c - s / 2, o), o + n - s));
          to = [clamp((l + r) / 2, w, x0, vw), clamp((t + b) / 2, h, y0, vh), w, h];
        }
      }
      cancelAnimationFrame(raf);
      if (!move || resize || reduceMotion()) return set(to);
      const from = now;
      const t0 = performance.now();
      const step = (ts) => {
        const p = Math.min(1, (ts - t0) / CAM_MS);
        const e = 1 - (1 - p) ** 3;
        set(from.map((v, n) => v + (to[n] - v) * e));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    },
  };
  return api;
}
