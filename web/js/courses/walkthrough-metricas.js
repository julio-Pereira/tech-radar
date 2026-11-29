// Cards of accumulated values, downloaded only when a figure has them: the
// metrics of a walkthrough (Fase 1.8, §4.3) and the indicators of an
// animated diagram (Fase 1.9, §5.2). The compiler already computed every
// value, as text: here there is no arithmetic and no animation. A card the
// step changed gets a class and a text mark, never color alone; an
// indicator also carries its nature's color.
import { el, icon } from './diagram-svg.js';

const span = (cls, text) => {
  const s = document.createElement('span');
  s.className = cls;
  s.textContent = text;
  return s;
};

/**
 * Builds the cards for defs ({id, rotulo, icone?}); set(vals, mudou) shows
 * the values (text, or {valor, natureza}) and returns what changed, for
 * aria-live. marca is the change mark: "▲" for metrics, "mudou" for
 * indicators.
 */
export function cartoes(defs, marca = '▲') {
  const box = document.createElement('div');
  box.className = 'wt-metricas';
  const cards = defs.map((m) => {
    const c = document.createElement('div');
    c.className = 'wt-metrica';
    if (m.icone) {
      const s = el('svg', { class: 'wt-metrica-icone', viewBox: '0 0 16 16', 'aria-hidden': 'true' });
      s.append(icon(m.icone, 0, 0));
      c.append(s);
    }
    const v = span('wt-metrica-valor', '—');
    const k = span('wt-metrica-marca', marca);
    k.setAttribute('aria-hidden', 'true');
    c.append(span('wt-metrica-rotulo', m.rotulo), v, k);
    box.append(c);
    return { m, c, v };
  });
  return {
    el: box,
    set(vals = {}, mudou = []) {
      let fala = '';
      for (const { m, c, v } of cards) {
        const x = vals[m.id];
        const val = x && (x.valor || x);
        const mud = mudou.includes(m.id);
        v.textContent = val || '—';
        c.className = `wt-metrica${mud ? ' wt-metrica-mudou' : ''}${x && x.natureza ? ` diagrama-no--nat-${x.natureza}` : ''}`;
        if (mud) fala += ` ${m.rotulo}: ${val}.`;
      }
      return fala;
    },
  };
}
