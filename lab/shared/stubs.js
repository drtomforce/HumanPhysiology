const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const gauss = (x, mu, s) => Math.exp(-((x - mu) * (x - mu)) / (2 * s * s));
const OWN = { lm: [], ladProx: [1, 2], ladMid: [7, 8, 13], ladDist: [14, 17], d1: [12], lcx: [6], om: [5, 11, 12, 16],
  rcaProx: [], rcaDist: [], pl: [4, 10, 15], pda: [3, 9] };
const OCCL_LABEL = { lm: "left main", ladProx: "proximal LAD", ladMid: "mid LAD", d1: "first diagonal", lcx: "circumflex", om: "obtuse marginal",
  rcaProx: "proximal RCA", rcaDist: "distal RCA", pda: "posterior descending artery" };
function children(seg, dom){
  return ({ lm: ["ladProx", "lcx"], ladProx: ["ladMid", "d1"], ladMid: ["ladDist"],
    lcx: ["om", ...(dom === "left" ? ["pl", "pda"] : dom === "co" ? ["pl"] : [])],
    rcaProx: ["rcaDist"], rcaDist: dom === "right" ? ["pl", "pda"] : dom === "co" ? ["pda"] : [] })[seg] || [];
}
function downstream(seg, dom){ const out = [seg]; for (const c of children(seg, dom)) out.push(...downstream(c, dom)); return out; }
function owner(seg, dom){ /* which main artery a segment's blood comes from */
  if (["lm"].includes(seg)) return "lm";
  if (["ladProx", "ladMid", "ladDist", "d1"].includes(seg)) return "lad";
  if (["lcx", "om"].includes(seg)) return "lcx";
  if (["rcaProx", "rcaDist"].includes(seg)) return "rca";
  if (seg === "pda") return dom === "left" ? "lcx" : "rca";
  if (seg === "pl") return dom === "right" ? "rca" : "lcx";
  return "lad";
}
function makeCanvas(node){
  const baseH = +node.getAttribute("height") || 300, c = { node, ctx: node.getContext("2d"), w: 0, h: 0 };
  const fit = () => {
    const w = node.parentElement.clientWidth - (node.offsetLeft - node.parentElement.offsetLeft > 0 ? 0 : 0);
    const cw = Math.max(240, node.getBoundingClientRect().width || w), h = Math.round(Math.min(baseH, Math.max(baseH * .62, cw * .9)));
    const dpr = window.__exportDpr || Math.min(2, window.devicePixelRatio || 1);
    node.style.height = h + "px"; node.width = Math.round(cw * dpr); node.height = Math.round(h * dpr);
    c.w = cw; c.h = h; c.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  new ResizeObserver(fit).observe(node); fit();
  node.__fit = fit; /* the Export menu refits at its own resolution */
  return c;
}

const $ = selector => document.querySelector(selector);
const S = { rhythm: "sinus", dom: "right", occl: null, sten: 100 };
const beat = { edv: 120, esv: 50 };
// Synthetic display inputs. Phase 0 and .4 are the two fixed volume extremes.
function sampleBeat(phase) {
  const el = Math.sin(Math.PI * Math.min(1, phase / .6)) ** 2;
  const squeeze = smooth(.06, .4, phase) - smooth(.48, 1, phase);
  Object.assign(S, { el, Vlv: lerp(beat.edv, beat.esv, squeeze),
    Plv: 8 + 112 * el, Pa: 80 + 40 * el, Pla: 6 + 6 * squeeze });
}
sampleBeat(0);
const affected = () => new Set(S.occl && S.sten ? downstream(S.occl, S.dom) : []);
const Heart = {
  S, beat, affected,
  affectedSegs: () => new Set([...affected()].flatMap(id => OWN[id])),
  transmural: () => !!S.occl && S.sten === 100,
  supply: () => ({ ratio: S.occl ? 1 - S.sten / 100 : 1 }),
  effects: () => ({ level: S.occl ? S.sten / 100 : 0 })
};

const motion = matchMedia("(prefers-reduced-motion: reduce)");
function pageStub() {
  const state = { sel: {} }, listeners = [];
  const styles = getComputedStyle(document.documentElement);
  const parts = {};
  return {
    CONTENT: { parts },
    color: key => styles.getPropertyValue(key).trim(),
    get reducedMotion() { return motion.matches; },
    visible(node) {
      const r = node.getBoundingClientRect();
      return !document.hidden && r.width && r.bottom > 0 && r.top < innerHeight;
    },
    tip(node, html) { node.title = html.replace(/<[^>]+>/g, ""); },
    untip(node) { node.removeAttribute("title"); },
    state: () => state,
    subscribe(fn) { listeners.push(fn); },
    altered() { listeners.forEach(fn => fn(state)); },
    set(values) { Object.assign(state, values); this.altered(); },
    select(group, id) { state.sel[group] = id; this.altered(); },
    bindParts(list) {
      for (const button of list.children) {
        const id = button.dataset.part;
        parts[id] = { name: button.textContent };
        button.onclick = () => this.select("coronary", id);
        this.subscribe(s => button.setAttribute("aria-pressed", String(s.sel.coronary === id)));
      }
    }
  };
}
function mulb(n){ let a = n * 2654435761 | 0; a ^= a >>> 15; a = Math.imul(a, 2246822519); a ^= a >>> 13; return ((a >>> 0) % 1000) / 1000; }
