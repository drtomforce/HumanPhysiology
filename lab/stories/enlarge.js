"use strict";
/* On a narrow screen, tapping a panel of a multi-panel SVG figure fills the figure's width with it.
   The page still does the selecting: this follows its .is-sel class, so the keyboard and the
   inspector's related chips move the view too. Only the viewBox changes, so the figure stays live.
     enlargePanels(svg) → { on(bool), open(part), close() }
   A panel is a <g data-part> whose first <rect> is its box. */
function enlargePanels(svg){
  const doc = svg.ownerDocument, win = doc.defaultView, PAD = 4, HEAD = 92;   /* HEAD: room for the page's sticky bar with a scenario on */
  const whole = svg.getAttribute("viewBox").split(/\s+/).map(Number);
  const parts = [...svg.querySelectorAll("[data-part]")].filter(g => g.querySelector("rect"));
  const narrow = win.matchMedia("(max-width: 640px)");
  const still = () => win.matchMedia("(prefers-reduced-motion: reduce)").matches || doc.documentElement.classList.contains("rm");
  let active = false, cur = null, view = whole, raf = 0, fit = 0;

  const css = doc.createElement("style");
  css.textContent = `
    .lab-zoom{display:flex;align-items:center;gap:6px;margin:8px 0 2px;font:500 13px/1.3 var(--sans);color:var(--muted)}
    .lab-zoom button{font:inherit;color:var(--ink);background:var(--bg);border:1px solid var(--line-strong);border-radius:999px;min-width:44px;min-height:44px;padding:0 14px;cursor:pointer}
    .lab-zoom button:last-child{margin-left:auto}
    .lab-zoom[hidden],.lab-zoom [hidden]{display:none}
    svg.lab-zoomed{max-height:none!important}
    svg.lab-zoomed [data-part]{filter:none!important}`;
  doc.head.append(css);
  const bar = doc.createElement("div");
  bar.className = "lab-zoom"; bar.hidden = true;
  bar.innerHTML = `<span>Tap a panel to enlarge it</span><button type="button" aria-label="Previous panel" hidden>‹</button><button type="button" aria-label="Next panel" hidden>›</button><button type="button" hidden>Whole figure</button>`;
  svg.after(bar);
  const [hint, prev, next, all] = bar.children;

  /* the panel's box, widened where a line of its text runs past it */
  function boxOf(g){
    const r = g.querySelector("rect").getBBox();
    let x0 = r.x, y0 = r.y, x1 = r.x + r.width, y1 = r.y + r.height;
    g.querySelectorAll("text").forEach(t => { if (!t.textContent) return; const b = t.getBBox(); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width + 4); y1 = Math.max(y1, b.y + b.height); });
    return [x0 - PAD, y0 - PAD, x1 - x0 + 2 * PAD, y1 - y0 + 2 * PAD];
  }
  function draw(v){ view = v; svg.setAttribute("viewBox", v.map(n => +n.toFixed(2)).join(" ")); }
  function go(to, done){
    win.cancelAnimationFrame(raf);
    if (still()){ draw(to); done && done(); return; }
    const from = view, t0 = win.performance.now();
    const step = t => {
      const k = Math.min(1, Math.max(0, (t - t0) / 260)), e = 1 - (1 - k) ** 3;
      draw(from.map((a, i) => a + (to[i] - a) * e));
      if (k < 1) raf = win.requestAnimationFrame(step); else done && done();
    };
    raf = win.requestAnimationFrame(step);
  }
  function show(){
    const big = !!cur;
    bar.hidden = !active || !narrow.matches;
    hint.hidden = big; prev.hidden = next.hidden = all.hidden = !big;
    svg.classList.toggle("lab-zoomed", big);
  }
  function open(id){
    const g = parts.find(p => p.dataset.part === id);
    if (!g || !active || !narrow.matches || cur === id) return;
    cur = id; show();
    go(boxOf(g), reveal);
    /* the text is live: a longer line later widens the view, never narrows it */
    win.clearInterval(fit);
    fit = win.setInterval(() => { const b = boxOf(g); if (b[0] + b[2] > view[0] + view[2] + 1) draw([view[0], view[1], b[0] + b[2] - view[0], view[3]]); }, 500);
  }
  /* keep the figure and the start of its text on screen: scroll only if one of them isn't */
  function reveal(){
    const sec = svg.closest("[data-section]"), box = sec && sec.querySelector("[data-inspector]"), top = svg.getBoundingClientRect().top;
    const text = box && (box.querySelector(".prose") || box).getBoundingClientRect().top;
    if (top < HEAD || text > win.innerHeight - 60) win.scrollBy({ top: top - HEAD, behavior: still() ? "auto" : "smooth" });
  }
  function close(){
    if (!cur) return;
    const inBar = bar.contains(doc.activeElement), g = parts.find(p => p.dataset.part === cur);
    cur = null; win.clearInterval(fit); show(); go(whole);
    if (inBar && g) g.focus({ preventScroll: true });
  }
  const step = d => {
    const i = parts.findIndex(p => p.dataset.part === cur), g = parts[(i + d + parts.length) % parts.length];
    g.dispatchEvent(new win.MouseEvent("click", { bubbles: true }));   /* the page selects it, and the observer follows */
    open(g.dataset.part);
  };
  parts.forEach(g => {
    g.addEventListener("click", () => open(g.dataset.part));
    g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") open(g.dataset.part); });
  });
  new win.MutationObserver(() => { if (!cur) return; const s = parts.find(p => p.classList.contains("is-sel")); if (s) open(s.dataset.part); })
    .observe(svg, { subtree: true, attributes: true, attributeFilter: ["class"] });
  prev.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  all.addEventListener("click", close);
  doc.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  narrow.addEventListener("change", () => { if (!narrow.matches) close(); show(); });
  return { on(v){ active = v; if (!v) close(); show(); }, open, close };
}
