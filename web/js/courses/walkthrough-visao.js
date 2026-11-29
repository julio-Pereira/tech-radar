// The walkthrough's drawing (Fase 1.9, item 7): lights an event and frames
// it with the step players' camera. Out of walkthrough-player.js, which had
// no room left under its 6 KB budget.
import { nodesOf, setState, still, packet } from './diagram-core.js';
import { label } from './diagram-svg.js';
import { camera } from './diagram-camera.js';
import { fitViewBox } from './diagram.js';

// Inline, the drawing shrinks to its column instead of scrolling, and it is
// always under 80% of its natural size, the desktop's two columns included
// (AUDITORIA-player-camera.md, §7). The camera starts below half of it,
// where a label stops being read; Ampliar keeps the player's rule.
const ENCOLHE = 0.5;
const cams = new WeakMap();
const vistas = new WeakMap(); // area → [svg, focus]

/**
 * Lights event e on svg: cumulative states, the edge (or the messages so
 * far, in a sequence) and, when move, the packet. A timeout lights its
 * request's edge dashed, never moves, and says "sem resposta". Then the
 * camera of box frames the edge and both its ends.
 */
export function light(svg, e, move, speed, box) {
  still(svg);
  const t = e.tipo === 'timeout';
  svg.querySelectorAll('.wt-marca-timeout').forEach((x) => x.remove());
  for (const node of nodesOf(svg)) setState(node, (e.estados || {})[node.g.dataset.id] || '', node.base);
  let path = null;
  for (const g of svg.querySelectorAll('[data-aresta]')) {
    const on = g.dataset.aresta === `${e.de}>${e.para}`;
    g.classList.toggle('diagrama-percorrida', on);
    g.classList.toggle('wt-sem-resposta', on && t);
    if (on) path = g;
  }
  if (t && path && !svg.querySelector('[data-msg]')) {
    path.appendChild(label(0, 0, '✕ sem resposta', 'wt-marca-timeout'));
    marca(svg);
  }
  for (const g of svg.querySelectorAll('[data-msg]')) {
    const m = Number(g.dataset.msg);
    g.classList.toggle('diagrama-oculto', m > e.j);
    g.classList.toggle('diagrama-percorrida', m === e.j);
    if (m === e.j) path = g;
  }
  if (move && path && !t) packet(svg, path.querySelector('.diagrama-aresta'), speed);

  // One camera per drawing, and only the shown drawing's "Seguir o passo"
  // in the box: each layer and view keeps its own.
  let c = cams.get(svg);
  if (!c) cams.set(svg, (c = camera(svg, box, ENCOLHE)));
  box.querySelectorAll('.diagrama-seguir').forEach((b) => b !== c.seguir && b.remove());
  if (!c.seguir.isConnected) box.insertBefore(c.seguir, box.lastChild);
  const ends = [e.de, e.para].map((id) => `[data-id="${id}"], [data-part="${id}"]`).join(', ');
  const foco = [path, ...svg.querySelectorAll(ends)].filter(Boolean);
  const area = svg.parentElement;
  if (!vistas.has(area)) {
    new ResizeObserver(() => {
      // The first fit may have run before the figure had layout.
      const [s, f] = vistas.get(area);
      if (!s.isConnected) return;
      fitViewBox(s);
      marca(s);
      cams.get(s).frame(f, false, true);
    }).observe(area);
  }
  vistas.set(area, [svg, foco]);
  c.frame(foco, move);
}

// A text mark, not only a dash, on the first spot that covers no label and
// no box: near the end that never answered first, then along the edge; on
// it, beside it (a vertical edge), or past the labels of both directions (a
// short edge, narrower than the mark). None free, the first. In drawing units (getBBox),
// and again once the area has layout: before it, every box can be empty.
function marca(svg) {
  const m = svg.querySelector('.wt-marca-timeout');
  if (!m) return;
  const geo = m.parentNode.querySelector('.diagrama-aresta');
  const len = geo.getTotalLength();
  const outros = [...svg.querySelectorAll('text:not(.wt-marca-timeout), .diagrama-no-caixa')].map((x) => x.getBBox());
  const half = m.getBBox().width / 2 + 8;
  const at = ([f, dx, dy]) => {
    const p = geo.getPointAtLength(len * f);
    m.setAttribute('x', p.x + dx * half);
    m.setAttribute('y', p.y + dy);
    const r = m.getBBox();
    return !outros.some((o) => r.x < o.x + o.width + 1 && o.x < r.x + r.width + 1 && r.y < o.y + o.height + 1 && o.y < r.y + r.height + 1);
  };
  const spots = [0.75, 0.5, 0.25].flatMap((f) => [[0, -10], [0, 18], [-1, 4], [1, 4], [0, -24], [0, 32], [0, -38], [0, 46]].map(([dx, dy]) => [f, dx, dy]));
  if (!spots.some(at)) at(spots[0]);
}
