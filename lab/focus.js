/* =========================================================================
   FOCUS MODE (lab prototype, IMPROVEMENTS.md §10.3 and §7.2 items 1–5)
   Added after lab/organ.js to the lab's organ pages by lab/build.mjs. In the
   Simple view, while a ready-made scenario is on, the page shows what it does:
   1. Live copies (mirror): a small live copy of a readout or figure, by its
      watch key or its node. Canvases are copied every frame, SVG figures and
      readouts a few times a second, and the source keeps drawing off screen.
   2. Predict results with pictures: live copies of a question's watched
      figures above its number tiles.
   3. An effects dock: what changed, as live copies, in a column on the right
      (at least 1280 px wide) or a tray at the bottom that opens.
   4. A scenario tour: "Step 1 of 4" in the changes bar goes to each section
      the scenario reaches and flashes its "Because of …" note.
   5. Sections it doesn't reach fold to their title (hidden until found, so
      Ctrl+F, a link or the tour still opens them); the ones it reaches open
      their "More about this". On Run it, the page goes to the first watched
      figure and the question stays pinned in the dock, one click from it.
   Focus starts when a scenario is picked (the menu, ?scenario= or a question)
   and ends on Reset, on a change that leaves it, or with Leave focus.
   It uses only the DOM, the public OrganPage API, window.HPGuide and
   window.HPCalm (lab/organ.js's folds). Per-page hints: watch, by scenario,
   in <script type="application/json" id="page-hints">.
   ========================================================================= */
(() => {
  "use strict";
  const O = window.OrganPage, G = window.HPGuide, C = window.HPCalm;
  if (!O || !G || !C) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const html = document.documentElement;
  const HINTS = (() => { try { return JSON.parse($("#page-hints").textContent)[G.page] || {}; } catch(e){ return {}; } })();
  const calm = () => html.classList.contains("calm");
  const WIDE = matchMedia("(min-width: 1280px)");
  const smooth = () => O.reducedMotion ? "auto" : "smooth";
  const scenarios = () => O.get("alter.scenarios") || [];
  const flash = n => { if (!n) return; n.classList.remove("q-flash"); void n.getBoundingClientRect(); n.classList.add("q-flash"); setTimeout(() => n.classList.remove("q-flash"), 1900); };
  const secName = id => { const a = $(`.op-nav a[href="#${CSS.escape(id)}"]`), s = document.getElementById(id), t = s && $("[data-title]", s); return ((a && a.textContent) || (t && t.textContent) || id).trim(); };
  const guiding = () => !!$(".gx-coach:not([hidden])");

  /* ---------- 1. live copies ---------- */
  const live = new Set();          /* {node, src, kind, paint} */
  const sources = new Set();       /* canvases and SVGs that must keep drawing */
  const vis0 = O.visible;
  O.visible = n => (sources.has(n) && !document.hidden) || vis0(n);
  /* what a key or a node stands for: a readout tile, a canvas or an SVG figure */
  function resolve(src){
    let w = typeof src === "string" ? O.predict.find(src) : null, n = w ? w.node : src;
    if (!n) return null;
    const tile = n.closest(".ro, .stat");
    if (tile) return { kind: "tile", el: tile, box: tile, label: (($(".l", tile) || {}).textContent || "").trim() };
    const el = n.matches("canvas, svg") ? n : $("canvas, svg", n);
    if (!el) return null;
    const box = el.closest(".panel") || el;
    const label = (n.dataset.exportName || el.dataset.exportName || n.getAttribute("aria-label") || el.getAttribute("aria-label") || (w && w.label) || "").trim();
    return { kind: el.tagName.toLowerCase() === "canvas" ? "canvas" : "svg", el, box, label };
  }
  const keyOf = src => typeof src === "string" ? src : (src.id || (src.dataset && (src.dataset.ro || src.dataset.stat)) || "");
  /* mirror(src, {go}) → {node, r} | null: go is the data-q-go key for a copy inside a question card
     (the engine then handles its click); otherwise a click scrolls to the source and flashes it */
  function mirror(src, opt = {}){
    const r = resolve(src); if (!r) return null;
    const b = document.createElement("button"); b.type = "button"; b.className = `gx-mc gx-mc-${r.kind}`;
    if (opt.go) b.dataset.qGo = opt.go;
    b.title = `Show it on the page${r.label ? ": " + r.label : ""}`;
    if (r.kind === "tile") b.innerHTML = `<span class="l">${esc(r.label)}</span><span class="v"></span>`;
    else b.innerHTML = `<span class="gx-mc-pic"></span><span class="gx-mc-cap">${esc(r.label)} ›</span>`;
    const pic = $(".gx-mc-pic", b), v = $(".v", b);
    let cv, x, last = "";
    if (r.kind === "canvas"){ cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); pic.append(cv); x = cv.getContext("2d"); }
    if (r.kind === "svg") pic.setAttribute("aria-label", r.label), pic.setAttribute("role", "img");
    const m = { node: b, r, t: 0, paint(now){
      const s = r.el;
      if (r.kind === "canvas"){
        if (!s.width || !s.height) return;
        const w = Math.max(1, Math.round(pic.clientWidth * (devicePixelRatio || 1))), h = Math.max(1, Math.round(w * s.height / s.width));
        if (cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; }
        x.clearRect(0, 0, w, h); x.drawImage(s, 0, 0, w, h);
        return;
      }
      if (now - m.t < 250) return; m.t = now;
      if (r.kind === "tile"){ const sv = $(".v", r.el); const h = sv ? sv.innerHTML : ""; if (h !== last){ v.innerHTML = h; last = h; } return; }
      const c = s.cloneNode(true);
      for (const n of [c, ...c.querySelectorAll("[id], [data-part], [tabindex], [role]")]){ n.removeAttribute("id"); n.removeAttribute("data-part"); n.removeAttribute("tabindex"); if (n !== c) n.removeAttribute("role"); }
      c.removeAttribute("width"); c.removeAttribute("height"); c.setAttribute("aria-hidden", "true"); c.setAttribute("focusable", "false");
      pic.replaceChildren(c);
    } };
    if (!opt.go) b.addEventListener("click", () => { C.reveal(r.box); unfoldAt(r.box); r.box.scrollIntoView({ behavior: smooth(), block: "center" }); flash(r.box); });
    live.add(m); if (r.kind !== "tile") sources.add(r.el);
    m.paint(performance.now()); run();
    return m;
  }
  let raf = 0;
  function run(){ if (!raf) raf = requestAnimationFrame(tick); }
  function tick(now){
    raf = 0;
    for (const m of live){ if (!m.node.isConnected){ live.delete(m); continue; } try { m.paint(now); } catch(e){} }
    sources.clear(); for (const m of live) if (m.r.kind !== "tile") sources.add(m.r.el);
    if (live.size) run();
  }

  /* ---------- state: the scenario on, the sections it reaches ---------- */
  let cur = null, left = null, reached = new Set(), opened = new Set(), pin = null, step = 0;
  const activeId = () => { const b = $('.op-alter [data-alt-scen][aria-pressed="true"]'); return b ? b.dataset.altScen : null; };
  const focusOn = () => !!cur;
  const qOf = id => O.predict.questions().find(q => q.id === id);
  const hintWatch = id => ((HINTS.watch || {})[id] || []).filter(k => O.predict.find(k));
  function computeReached(id){
    const s = new Set();
    for (const b of $$("[data-section] [data-because]")) if (b.children.length) s.add(b.closest("[data-section]").id);
    for (const a of $$(".op-alter [data-alt-go]")) s.add(a.dataset.altGo);
    for (const k of hintWatch(id)){ const w = O.predict.find(k); if (w && w.section) s.add(w.section); }
    if (O.predict.questions().some(q => q.scenario === id)) s.add("predict");
    if (pin){ const q = qOf(pin); for (const k of (q && q.watch) || []){ const w = O.predict.find(k); if (w && w.section) s.add(w.section); } }
    return s;
  }
  const folded = id => focusOn() && !reached.has(id) && !opened.has(id);
  /* lab/organ.js asks this whether a section's More about this shows */
  window.HPFocus = { more: (id, base) => !focusOn() ? base : folded(id) ? false : reached.has(id) ? true : base, mirror, on: focusOn };

  function sync(){
    const id = calm() ? activeId() : null;
    if (id !== cur){
      if (id && id === left) return;
      left = null; opened.clear(); step = 0;
      if (pin && (!id || !qOf(pin) || qOf(pin).scenario !== id)) pin = null;
      cur = id;
    }
    if (!cur){ exit(); return; }
    const r = computeReached(cur);
    const same = r.size === reached.size && [...r].every(x => reached.has(x));
    reached = r;
    html.classList.add("gx-focus");
    if (!same) applyFolds();
    dock(); tour();
  }
  function exit(){
    if (!html.classList.contains("gx-focus") && !$(".gx-dock")) return;
    cur = null; reached = new Set(); opened.clear(); pin = null;
    html.classList.remove("gx-focus", "gx-docked", "gx-trayed");
    applyFolds();
    const d = $(".gx-dock"); if (d) d.remove();
    const t = $(".gx-tour"); if (t) t.remove();
    dockKeys = ""; dispatchEvent(new Event("resize"));
  }
  let timer = 0;
  const later = () => { clearTimeout(timer); timer = setTimeout(sync, 150); };

  /* ---------- 5. folds: a section it doesn't reach shows its title only ---------- */
  function applyFolds(){
    for (const s of $$("[data-section]")){
      const f = folded(s.id), head = $(":scope > .sec-head", s);
      const parts = [...[...s.children].filter(n => n !== head && !n.classList.contains("gx-more-body")), ...(head ? $$(":scope > .prose", head) : [])];
      let btn = head && $(":scope > .gx-ffbtn", head);
      if (f){
        for (const n of parts){
          if (n.hasAttribute("data-gx-ff")) continue;
          n.setAttribute("data-gx-ff", n.getAttribute("hidden") ?? "\u0000");
          n.setAttribute("hidden", "until-found");
          n.addEventListener("beforematch", onMatch);
        }
        if (head && !btn){
          btn = document.createElement("button"); btn.type = "button"; btn.className = "gx-ffbtn";
          btn.addEventListener("click", () => unfold(s.id));
          ($("[data-title]", head) || head.lastChild).after(btn);
        }
        if (btn){ const sc = scenarios().find(x => x.id === cur); btn.innerHTML = `<span>Not changed by ${esc(sc ? sc.name : "this scenario")}</span><b>Show</b>`; }
        s.classList.add("gx-ff");
      } else {
        for (const n of $$("[data-gx-ff]", s)){
          const was = n.getAttribute("data-gx-ff");
          n.removeAttribute("data-gx-ff"); n.removeEventListener("beforematch", onMatch);
          if (was === "\u0000") n.removeAttribute("hidden"); else n.setAttribute("hidden", was);
        }
        if (btn) btn.remove();
        s.classList.remove("gx-ff");
      }
    }
    C.fold();
  }
  function onMatch(e){ const s = e.target.closest("[data-section]"); if (s) setTimeout(() => unfold(s.id)); }
  function unfold(id){ if (!folded(id)) return; opened.add(id); applyFolds(); }
  function unfoldAt(n){ const s = n && n.closest && n.closest("[data-section]"); if (s) unfold(s.id); }
  /* anything the page scrolls to, or a link points into, unfolds its section first (organ.js then opens its More about this) */
  const siv = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function(...a){ if (focusOn()) unfoldAt(this); return siv.apply(this, a); };
  document.addEventListener("click", e => {
    const a = focusOn() && e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    let t = null; try { t = document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1))); } catch(err){}
    if (t){ unfoldAt(t); C.reveal(t); }
  }, true);

  /* ---------- 3. the effects dock ---------- */
  let dockKeys = "";
  function picks(){
    const out = [], seen = new Set(), add = (src, k) => { k = k || keyOf(src); if (!k || seen.has(k)) return; const r = resolve(src); if (!r || seen.has(r.el)) return; seen.add(k); seen.add(r.el); out.push({ src, k }); };
    const q = pin && qOf(pin);
    for (const k of (q && q.watch) || []) add(k, k);
    const hw = hintWatch(cur);
    if (hw.length) hw.forEach(k => add(k, k));
    else {
      $$(".stat, .ro").filter(t => { const d = $(".delta", t); return d && d.textContent.trim() && t.getBoundingClientRect().width; }).slice(0, 6).forEach(t => add(t, "t:" + ((($(".l", t) || {}).textContent) || "").trim()));
      for (const s of $$("[data-section]")){
        if (!reached.has(s.id) || s.id === "predict" || s.id === "systems") continue;
        const f = $$("[data-export-name]", s).find(n => n.id && resolve(n) && resolve(n).kind !== "tile");
        if (f) add(f.id, f.id);
      }
    }
    return out;
  }
  function dock(){
    let d = $(".gx-dock");
    if (!d){
      d = document.createElement("aside"); d.className = "gx-dock"; d.setAttribute("role", "complementary"); d.setAttribute("aria-label", "What changed");
      d.innerHTML = `<div class="gx-dk-head"><button type="button" class="gx-dk-tog" aria-expanded="false"><span class="gx-dk-t"></span><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 6.5 5 3.5l3 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="gx-dk-leave">Leave focus</button></div><div class="gx-dk-pin" hidden></div><div class="gx-dk-list"></div>`;
      document.body.append(d);
      $(".gx-dk-tog", d).addEventListener("click", () => { const o = !d.classList.contains("open"); d.classList.toggle("open", o); $(".gx-dk-tog", d).setAttribute("aria-expanded", String(o)); pad(); });
      $(".gx-dk-leave", d).addEventListener("click", () => { left = cur; exit(); });
      $(".gx-dk-pin", d).addEventListener("click", e => { if (e.target.closest("[data-gx-back]")){ const id = pin; pin = null; paintPin(); const c = document.getElementById("q-" + id); if (c){ C.reveal(c); c.scrollIntoView({ behavior: smooth(), block: "start" }); flash(c); } } });
    }
    const sc = scenarios().find(x => x.id === cur), list = picks();
    const keys = list.map(p => p.k).join("|");
    $(".gx-dk-t", d).innerHTML = `What changed <span>· ${esc(sc ? sc.name : "")}</span><em>${list.length}</em>`;
    if (keys !== dockKeys){
      dockKeys = keys;
      const box = $(".gx-dk-list", d); box.replaceChildren();
      for (const p of list){ const m = mirror(p.src); if (m) box.append(m.node); }
      if (!list.length) box.innerHTML = `<p class="gx-dk-none">Nothing measurable has moved yet.</p>`;
    }
    paintPin(); pad();
  }
  /* the page makes room for the column, or for the folded tray */
  function pad(){
    const d = $(".gx-dock"), wide = WIDE.matches;
    const was = html.classList.contains("gx-docked") + "," + html.classList.contains("gx-trayed");
    html.classList.toggle("gx-docked", !!d && wide);
    html.classList.toggle("gx-trayed", !!d && !wide);
    if (d && !wide) html.style.setProperty("--gx-tray-h", $(".gx-dk-head", d).offsetHeight + ($(".gx-dk-pin", d).hidden ? 0 : $(".gx-dk-pin", d).offsetHeight) + "px");
    if (was !== html.classList.contains("gx-docked") + "," + html.classList.contains("gx-trayed")) dispatchEvent(new Event("resize"));
  }
  WIDE.addEventListener("change", () => { if (focusOn()) pad(); });
  function paintPin(){
    const p = $(".gx-dock .gx-dk-pin"); if (!p) return;
    const q = pin && qOf(pin), card = q && document.getElementById("q-" + q.id);
    if (!q || !card){ p.hidden = true; p.replaceChildren(); return; }
    const qs = O.predict.questions(), i = qs.indexOf(q);
    const ch = $("[data-q-pick][aria-checked='true'] span", card), v = $(".q-verdict", card);
    const h = `<p class="gx-pk">Question ${i + 1} of ${qs.length}</p><p class="gx-pt">${$(".q-title", card) ? $(".q-title", card).innerHTML : ""}</p>${ch ? `<p class="gx-pc"><span>You predicted</span> ${ch.innerHTML}</p>` : ""}${v ? `<p class="gx-pv ${v.classList.contains("ok") ? "ok" : "no"}">${esc(v.textContent)}</p>` : ""}<button type="button" class="gx-pb" data-gx-back>‹ Back to the question</button>`;
    if (p.dataset.h !== h){ p.innerHTML = h; p.dataset.h = h; }
    p.hidden = false;
  }

  /* ---------- 4. the scenario tour ---------- */
  function steps(){ return $$("[data-section]").map(s => s.id).filter(id => reached.has(id) && id !== "systems"); }
  function tour(){
    const bar = $(".op-alter"); if (!bar) return;
    let t = $(".gx-tour", bar);
    const ss = steps();
    if (!ss.length){ if (t) t.remove(); return; }
    if (!t){
      t = document.createElement("div"); t.className = "wrap gx-tour"; t.setAttribute("role", "group"); t.setAttribute("aria-label", "Where it acts");
      const scen = $(".alt-scen", bar); scen ? scen.before(t) : bar.append(t);
      t.addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        const n = steps().length;
        if (b.dataset.gxStep === "prev") go(Math.max(0, step - 1));
        else if (b.dataset.gxStep === "next") go(Math.min(n - 1, step + 1));
        else go(step);
      });
    }
    step = Math.min(step, ss.length - 1);
    const h = `<span class="gx-tk">Where it acts</span><button type="button" data-gx-step="prev" aria-label="Previous step"${step ? "" : " disabled"}>‹</button><button type="button" class="gx-tgo" data-gx-step="go" data-gx-sec="${esc(ss[step])}"><b>Step ${step + 1} of ${ss.length}</b><span>${esc(secName(ss[step]))}</span></button><button type="button" data-gx-step="next" aria-label="Next step"${step < ss.length - 1 ? "" : " disabled"}>›</button>`;
    if (t.dataset.h !== h){ const f = document.activeElement && t.contains(document.activeElement) ? document.activeElement.dataset.gxStep : null; t.innerHTML = h; t.dataset.h = h; if (f){ const b = $(`[data-gx-step="${f}"]`, t); (b && !b.disabled ? b : $(".gx-tgo", t)).focus(); } }
  }
  function go(i){
    const ss = steps(); if (!ss[i]) return;
    step = i; tour();
    const s = document.getElementById(ss[i]); unfold(s.id);
    const b = $("[data-because]", s), t = b && b.children.length ? b : ($(":scope > .sec-head", s) || s);
    t.scrollIntoView({ behavior: smooth(), block: "start" });
    flash(t);
  }

  /* ---------- 2. Predict results with pictures, and the pinned question ---------- */
  function qFigs(){
    if (!calm()) return;
    for (const box of $$("#predict [data-q-mirror]")){
      const card = box.closest("[data-q]"), q = card && qOf(card.dataset.q); if (!q) continue;
      const keys = (q.watch || []).filter(k => { const r = O.predict.find(k) && resolve(k); return r && r.kind !== "tile"; });
      let row = box.previousElementSibling && box.previousElementSibling.classList.contains("gx-q-figs") ? box.previousElementSibling : null;
      if (row && row.dataset.k === keys.join("|")) continue;
      if (row) row.remove();
      if (!keys.length) continue;
      row = document.createElement("div"); row.className = "gx-q-figs"; row.dataset.k = keys.join("|");
      for (const k of keys){ const m = mirror(k, { go: k }); if (m) row.append(m.node); }
      box.before(row);
    }
  }
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("#predict [data-q-run], #predict [data-q-again]"); if (!b || b.disabled) return;
    const card = b.closest("[data-q]"), q = card && qOf(card.dataset.q); if (!q) return;
    setTimeout(() => {
      if (!calm()) return;
      pin = q.id; left = null; sync();
      /* the answer sits right below the question, with live copies of its figures: go there, not to the figures */
      const c = document.getElementById("q-" + q.id), res = c && $(".q-res", c);
      if (res && !guiding()){ C.reveal(res); unfoldAt(res); res.scrollIntoView({ behavior: smooth(), block: "start" }); }
    }, 60);
  }, true);

  /* ---------- wiring ---------- */
  function init(){
    const bar = $(".op-alter");
    if (bar) new MutationObserver(later).observe(bar, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-pressed"] });
    for (const b of $$("[data-because]")) new MutationObserver(later).observe(b, { childList: true });
    const pr = $("#predict [data-predict]");
    if (pr) new MutationObserver(() => requestAnimationFrame(() => { qFigs(); paintPin(); })).observe(pr, { childList: true, subtree: true });
    addEventListener("gx-view", () => { sync(); qFigs(); });
    O.subscribe(later);
    setInterval(() => { if (focusOn() && !document.hidden) dock(); }, 1000);
    sync(); qFigs();
  }
  if (document.readyState === "complete") setTimeout(init); else addEventListener("load", () => setTimeout(init));
})();
