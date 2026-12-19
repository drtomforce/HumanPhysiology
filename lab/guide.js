/* =========================================================================
   GUIDE (lab prototype, IMPROVEMENTS.md §10)
   A guide that leads a beginner through the site, and on the body a calm
   first view ("Simple") with today's layout one switch away ("Full").
   Added to lab copies of the pages by lab/build.mjs; it uses only the DOM,
   so it needs nothing from the page's own scripts.
   - Paths come from <script type="application/json" id="guide-paths">.
   - A step goes on when the reader does what it asks (do.type), not on Next.
   - ?guide=<path>&step=<n> starts or resumes a path on load (cross-page steps).
   - State is kept in localStorage under "hp.guide".
   ========================================================================= */
(() => {
  "use strict";
  const ME = document.currentScript;
  const PAGE = ME.dataset.page;          /* body, or an organ or explore page's id */
  const ROOT = ME.dataset.root || "";    /* from this page to the site's root */
  const DATA = JSON.parse(document.getElementById("guide-paths").textContent);
  /* the lab's own copies (lab/build.mjs writes the map): a link to one of these pages goes to its lab copy */
  const LAB = (() => { try { return JSON.parse(document.getElementById("lab-pages").textContent); } catch(e){ return { "index.html": "lab/index.html" }; } })();
  const pageFile = id => id === "body" ? "index.html" : Object.keys(LAB).find(k => k.replace(/^.*\/|\.html$/g, "") === id) || `organs/${id}.html`;
  const LEVELS = [["ms", "Middle school"], ["hs", "High school"], ["college", "College"], ["phd", "PhD / MD"]];
  const PHONE = () => innerWidth <= 700;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const html = document.documentElement;

  /* ---------- state ---------- */
  const K = "hp.guide";
  const load = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch(e){ return {}; } };
  let st = Object.assign({ seen: false, path: null, step: 0, done: {}, view: "simple", open: {}, last: null }, load());
  /* Saving never undoes a finish written by another page: a page left open in another tab, or brought back
     by the Back button, still holds the old state in memory, so the finished tours in storage are merged in.
     done[id] is the time a tour was finished, at the time a tour last started or moved on. */
  const save = () => {
    const f = load();
    for (const [k, v] of Object.entries(f.done || {})) st.done[k] = Math.max(+st.done[k] || 0, +v || 0);
    try { localStorage.setItem(K, JSON.stringify(st)); } catch(e){}
  };
  /* the tour the reader is part way through, if it moved on after it was last finished */
  const going = () => { const p = st.path && DATA.paths.find(x => x.id === st.path); return p && !((+st.done[p.id] || 0) >= (st.at || 0)) ? p : null; };
  /* a page brought back by the browser's Back button keeps its old state in memory: read it again */
  const reread = () => { st = Object.assign({ seen: false, path: null, step: 0, done: {}, view: "simple", open: {}, last: null }, load()); };
  addEventListener("pageshow", e => { if (e.persisted){ reread(); if (!cur) coach.hidden = ring.hidden = true; } });
  addEventListener("storage", e => { if (e.key === K && !cur) reread(); });

  const level = () => {
    const u = new URLSearchParams(location.search).get("level");
    if (LEVELS.some(l => l[0] === u)) return u;
    try { const o = window.OrganPage && OrganPage.get && OrganPage.get(); if (o && o.level) return o.level; } catch(e){}
    try { const s = localStorage.getItem("humanphysiology.level"); if (s) return s; } catch(e){}
    return "hs";
  };
  const pick = t => t == null ? "" : typeof t === "string" ? t : (t[level()] || t.hs || "");
  /* a body system by the name its switch shows now: Respiratory on a wide screen, Air on a phone */
  const sysName = id => {
    const b = document.querySelector(`#sysSwitch [data-sys="${CSS.escape(id)}"] .sw-name`); if (!b) return id;
    const shown = [...b.querySelectorAll(".long, .short")].find(n => getComputedStyle(n).display !== "none") || b.querySelector(".long");
    return (shown || b).textContent.trim();
  };
  const fill = s => esc(s).replace(/\{@([\w-]+)\}/g, (m, id) => { const n = document.getElementById(id); return n ? `<b>${esc(n.textContent.trim())}</b>` : "…"; })
    .replace(/\{sys:([\w-]+)\}/g, (m, id) => `<b>${esc(sysName(id))}</b>`);

  /* ---------- links: the site's root, and the lab's copies ---------- */
  const rootURL = new URL(ROOT || "./", document.baseURI).href;
  const href = rel => { const [p, q] = rel.split("?"); return rootURL + (LAB[p] || p) + (q ? "?" + q : ""); };
  const relOf = abs => abs.startsWith(rootURL) ? abs.slice(rootURL.length) : null;
  function labLink(a, extra){
    const rel = relOf(a.href); if (rel == null) return;
    const [p, q] = rel.split(/[?#]/); if (!LAB[p] && !extra) return;
    const u = new URL(href(p)); new URLSearchParams(rel.includes("?") ? rel.split("?")[1].split("#")[0] : "").forEach((v, k) => u.searchParams.set(k, v));
    if (extra) Object.entries(extra).forEach(([k, v]) => u.searchParams.set(k, v));
    if (!u.searchParams.has("level")) u.searchParams.set("level", level());
    a.href = u.href;
  }
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest("a[href]"); if (a && !a.closest(".gx-map")) labLink(a); }, true);

  /* remember where the reader was, for "Continue where you left off" */
  st.last = { href: location.href, title: document.title.replace(/\s*[·|–-].*$/, "") }; save();

  /* ---------- the Guide button and panel ---------- */
  const UP = `<svg width="12" height="12" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 6.5 5 3.5l3 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const DOWN = `<svg width="14" height="14" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5l3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const ICON = `<svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="5.6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="m9.4 4.6-1.5 3.3-3.3 1.5 1.5-3.3Z" fill="currentColor"/></svg>`;
  const gbtn = document.createElement("button");
  gbtn.type = "button"; gbtn.className = "gx-btn"; gbtn.innerHTML = `${ICON}<span>Guide</span>`;
  gbtn.setAttribute("aria-haspopup", "dialog");
  gbtn.addEventListener("click", () => openPanel());
  if (PAGE === "body"){ const q = $("#questionsBtn"); q ? q.before(gbtn) : $(".levels").append(gbtn); }
  else { const b = $(".op-back"); b ? b.after(gbtn) : $(".op-top").prepend(gbtn); }

  const panel = document.createElement("aside");
  panel.className = "gx-panel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Guide"); panel.hidden = true;
  document.body.append(panel);
  const scrim = document.createElement("div"); scrim.className = "gx-scrim"; scrim.hidden = true; document.body.append(scrim);
  scrim.addEventListener("click", closePanel);
  addEventListener("keydown", e => { if (e.key === "Escape"){ if (!panel.hidden) closePanel(); else if (!menu.hidden) closeMenu(); } });

  function pathById(id){ return DATA.paths.find(p => p.id === id); }
  function renderPanel(){
    const cur = going();
    const paths = DATA.paths.map(p => {
      const done = st.done[p.id], going = cur === p;
      return `<li class="gx-path${done ? " done" : ""}"><div><b>${esc(p.title)}</b><span>${esc(p.blurb)}</span><em>${done ? "Done ✓" : going ? `Step ${st.step + 1} of ${p.steps.length}` : `About ${p.minutes} min`}</em></div>
        <button type="button" class="gx-b${done ? "" : " primary"}" data-gx-start="${esc(p.id)}">${going ? "Continue" : done ? "Again" : "Start"}</button></li>`;
    }).join("");
    const view = `<p class="gx-h">How much to show</p><div class="gx-seg" role="radiogroup" aria-label="How much to show">
        <button type="button" role="radio" aria-checked="${st.view === "simple"}" data-gx-view="simple"><b>Simple</b><span>The essentials, more on request</span></button>
        <button type="button" role="radio" aria-checked="${st.view === "full"}" data-gx-view="full"><b>Full</b><span>Everything at once</span></button></div>`;
    panel.innerHTML = `<div class="gx-ph"><h2>Guide</h2><button type="button" class="gx-x" data-gx-close aria-label="Close">×</button></div>
      ${cur ? `<div class="gx-cont"><p>You were on <b>${esc(cur.title)}</b>, step ${st.step + 1} of ${cur.steps.length}.</p><button type="button" class="gx-b primary" data-gx-start="${esc(cur.id)}">Continue the tour</button></div>` : ""}
      <p class="gx-h">Guided tours</p><ul class="gx-paths">${paths}</ul>
      ${view}
      <p class="gx-h">Start over</p><p class="gx-fine">Forget the tours you have done and what you opened, and show the welcome again. Your reading level and Predict answers are kept.</p>
      <button type="button" class="gx-b" data-gx-reset>Start over</button>`;
  }
  function openPanel(){ closeMenu(); if (!cur){ coach.hidden = true; reread(); } renderPanel(); panel.hidden = scrim.hidden = false; gbtn.setAttribute("aria-expanded", "true"); const f = $("[data-gx-start], [data-gx-close]", panel); f && f.focus(); }
  function closePanel(){ panel.hidden = scrim.hidden = true; gbtn.setAttribute("aria-expanded", "false"); }
  panel.addEventListener("click", e => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.gxClose != null) closePanel();
    else if (t.dataset.gxStart){ closePanel(); start(t.dataset.gxStart, going() && st.path === t.dataset.gxStart ? st.step : 0); }
    else if (t.dataset.gxView){ setView(t.dataset.gxView); renderPanel(); }
    else if (t.dataset.gxReset != null){
      try { localStorage.removeItem(K); } catch(e){}
      location.href = href("index.html?level=" + level()); /* the welcome lives on the body */
    }
  });

  /* ---------- the coach: a ring round the target and a card beside it ---------- */
  const ring = document.createElement("div"); ring.className = "gx-ring"; ring.hidden = true;
  const coach = document.createElement("div"); coach.className = "gx-coach"; coach.hidden = true;
  coach.setAttribute("role", "dialog"); coach.setAttribute("aria-live", "polite"); coach.setAttribute("aria-label", "Guided tour");
  document.body.append(ring, coach);
  let cur = null, curIdx = 0, doneFlag = false, lastHTML = "", target = null;
  /* phones, for the step on screen only: the sheet folded to a pill (mini), opened again by the reader (opened),
     and its extra note shown (info) */
  let mini = false, opened = false, info = false;

  function start(id, i = 0){
    const p = pathById(id); if (!p) return;
    if (p.page !== PAGE){ location.href = href(pageFile(p.page) + `?level=${level()}&guide=${id}&step=${i}`); return; }
    st.path = id; st.step = Math.max(0, Math.min(i, p.steps.length - 1)); st.seen = true; st.toured = true; st.at = Date.now(); save();
    const hero = $(".gx-hero"); if (hero) hero.hidden = true;   /* the phones' Start the tour has done its job */
    cur = p; show(st.step);
  }
  function stop(){ cur = null; st.path = null; save(); ring.hidden = coach.hidden = true; html.classList.remove("gx-touring"); }
  function finish(){
    const p = cur; st.done[p.id] = Date.now(); st.path = null; save();
    const nx = p.next && pathById(p.next);
    cur = null; ring.hidden = true; target = null;
    coach.className = "gx-coach gx-end";
    coach.innerHTML = `<p class="gx-badge">${ICON}<span>Guide</span></p><p class="gx-k">${esc(p.title)} · done</p><p class="gx-t">Well done. What next?</p>
      <div class="gx-acts">${nx && !st.done[nx.id] ? `<button type="button" class="gx-b primary" data-gx-go="${esc(nx.id)}">${esc(nx.title)} ›</button>` : ""}
      <a class="gx-b" href="${esc(href("explore/questions.html?level=" + level()))}">Try a question</a>
      <button type="button" class="gx-b" data-gx-panel>All tours</button>
      <button type="button" class="gx-b ghost" data-gx-leave>Close</button></div>`;
    coach.hidden = false; place();
  }
  function show(i){
    curIdx = i; st.step = i; st.at = Date.now(); save(); doneFlag = false; lastHTML = "";
    mini = opened = info = false;
    const s = cur.steps[i];
    html.classList.add("gx-touring");
    if (s.open) setOpen(s.open, true);
    if (s.live) makeLive(s.live);
    if (s.do.type === "more"){ s.do._from = $$(s.do.sel).length; s.do._was = [s.do.sel, s.do.also].filter(Boolean).map(q => new Set($$(q))); }
    if (s.scroll === "top") scrollTo({ top: 0, behavior: "smooth" });
    else if (s.scroll){ const n = $(s.scroll); if (n){ if (PHONE()) toTop(n); else n.scrollIntoView({ behavior: "smooth", block: "start" }); } }
    if (s.do.type === "nav") armNav(s);
    render(true);
  }
  /* make a body system live (its switch's name), so a step's button and text match */
  function makeLive(name){
    const sw = $$("#sysSwitch .sw").find(x => (x.querySelector(".sw-name .long") || x).textContent.trim().startsWith(name));
    if (!sw || sw.classList.contains("live")) return;
    const b = sw.querySelector(".sw-name"); b && b.click();
  }
  function findTarget(sel){ for (const n of $$(sel)){ const r = n.getBoundingClientRect(); if (r.width || r.height) return n; } return null; }

  /* ---------- phones: what the sheet must leave free ---------- */
  /* the bottom of the bars stuck to the top of the screen (the clock bar, the vitals, an organ page's header) */
  function topInset(){
    let y = 0;
    for (let i = 0; i < 4; i++){
      let hit = y;
      for (const el of document.elementsFromPoint(innerWidth / 2, y + 1)){
        if (coach.contains(el)) continue;
        for (let a = el; a && a !== document.body && a !== html; a = a.parentElement){
          const p = getComputedStyle(a).position;
          if (p === "fixed" || p === "sticky"){ const r = a.getBoundingClientRect(); if (r.top <= y + 1 && r.bottom > y + 1) hit = Math.max(hit, r.bottom); }
        }
      }
      if (hit <= y) break;
      y = hit;
    }
    return Math.min(y, innerHeight * .5);
  }
  const pinned = n => { for (let a = n; a && a !== document.body; a = a.parentElement){ const p = getComputedStyle(a).position; if (p === "fixed" || p === "sticky") return true; } return false; };
  /* scroll a node to just below the stuck bars */
  function toTop(n){ scrollTo({ top: Math.max(0, scrollY + n.getBoundingClientRect().top - topInset() - 12), behavior: O_SMOOTH() }); }
  const O_SMOOTH = () => matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  /* what the reader must see or tap in this step: the target if it fits in half the screen, else the
     control the step asks them to use */
  function keyEl(s){
    const half = innerHeight * .5;
    if (target && target.getBoundingClientRect().height < half) return target;
    if ((s.do.type === "click" || s.do.type === "nav") && s.do.sel){ const k = findTarget(s.do.sel); if (k && k.getBoundingClientRect().height < half) return k; }
    return null;
  }
  /* the sheet's height: measured once it is on screen, else about what a step takes */
  const sheetH = () => !coach.hidden && coach.classList.contains("gx-sheet") && !coach.classList.contains("gx-mini") ? coach.offsetHeight : 170;
  function phoneScroll(s){
    if (s.scroll) return;                              /* the step has scrolled already */
    const k = keyEl(s); if (!k || pinned(k)) return;
    const r = k.getBoundingClientRect();
    /* phoneAbove: the target just above the sheet, with what lies above it in view */
    if (s.phoneAbove){ scrollTo({ top: Math.max(0, scrollY + r.bottom - (innerHeight - 8 - sheetH() - 12)), behavior: O_SMOOTH() }); return; }
    if (r.top < topInset() + 4 || r.bottom > innerHeight - sheetH() - 20) toTop(k);
  }

  function render(scroll){
    if (!cur) return;
    const s = cur.steps[curIdx], n = cur.steps.length, phone = PHONE();
    target = findTarget(s.target);
    if (!phone && scroll && target && !s.scroll){ const r = target.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight * .95) target.scrollIntoView({ behavior: "smooth", block: "center" }); }
    const act = s.do.type === "next" ? `<button type="button" class="gx-b primary" data-gx-next>${esc(s.do.label || "Next")}</button>` : `<span class="gx-wait">Your turn</span>`;
    const h = phone ? phoneHTML(s, n, act) : `<p class="gx-badge">${ICON}<span>Guide</span></p><p class="gx-k">${esc(cur.title)} · step ${curIdx + 1} of ${n}</p>
      <p class="gx-t">${fill(pick(s.text))}</p>
      ${s.notice ? `<p class="gx-n">${fill(pick(s.notice))}</p>` : ""}
      ${s.touch && matchMedia("(hover: none)").matches ? `<p class="gx-n">${esc(s.touch)}</p>` : ""}
      ${!target && s.fallback ? `<p class="gx-n">${esc(s.fallback)}</p>` : ""}
      <div class="gx-bar" aria-hidden="true"><i style="width:${Math.round((curIdx + 1) / n * 100)}%"></i></div>
      <div class="gx-acts">${act}<span class="gx-sp"></span>
        ${curIdx ? `<button type="button" class="gx-b ghost" data-gx-back>Back</button>` : ""}
        ${s.do.type !== "next" ? `<button type="button" class="gx-b ghost" data-gx-skip>Skip</button>` : ""}
        <button type="button" class="gx-b ghost" data-gx-leave>Leave tour</button></div>`;
    if (h !== lastHTML){ coach.innerHTML = h; lastHTML = h; }
    coach.className = "gx-coach" + (s.solo ? " gx-solo" : "") + (phone ? " gx-sheet" : "") + (phone && mini ? " gx-mini" : "") + (phone && !mini && coach.dataset.dock === "top" ? " gx-top" : "");
    coach.setAttribute("aria-label", phone && mini ? "Guided tour, folded" : "Guided tour");
    coach.hidden = false;
    if (scroll && phone) phoneScroll(s);   /* after the sheet is drawn, so its height is this step's */
    place();
  }
  /* phones: a compact sheet (the step in one header row, the extra note behind ⓘ), or folded to a pill */
  function phoneHTML(s, n, act){
    const turn = s.do.type !== "next";
    if (mini) return `<button type="button" class="gx-pill" data-gx-restore aria-expanded="false">${ICON}<span><b>Guide</b> · ${curIdx + 1} of ${n}${turn ? " · Your turn" : ""}</span>${UP}</button>`;
    const note = s.notice ? fill(pick(s.notice)) : "";
    return `<div class="gx-head"><span class="gx-badge">${ICON}<span>Guide</span></span><span class="gx-k">${esc(cur.title)} · ${curIdx + 1} of ${n}</span>
        <button type="button" class="gx-min" data-gx-mini aria-label="Fold the guide away" aria-expanded="true">${DOWN}</button></div>
      <div class="gx-bar" aria-hidden="true"><i style="width:${Math.round((curIdx + 1) / n * 100)}%"></i></div>
      <p class="gx-t">${fill(pick(s.text))}</p>
      ${s.touch && matchMedia("(hover: none)").matches ? `<p class="gx-n">${esc(s.touch)}</p>` : ""}
      ${!target && s.fallback ? `<p class="gx-n">${esc(s.fallback)}</p>` : ""}
      ${note && info ? `<p class="gx-n">${note}</p>` : ""}
      <div class="gx-acts">${act}<span class="gx-sp"></span>
        ${note ? `<button type="button" class="gx-b ghost gx-info" data-gx-info aria-expanded="${info}" aria-label="${info ? "Hide the note" : "A note on this step"}">ⓘ</button>` : ""}
        ${curIdx ? `<button type="button" class="gx-b ghost" data-gx-back>Back</button>` : ""}
        ${turn ? `<button type="button" class="gx-b ghost" data-gx-skip>Skip</button>` : ""}
        <button type="button" class="gx-b ghost" data-gx-leave>Leave</button></div>`;
  }
  /* phones: dock the sheet at the bottom, or at the top (below the stuck bars) when the bottom would cover
     what the step is about; if both would, fold it to a pill until the reader opens it */
  function dock(){
    coach.style.left = coach.style.top = "";
    const top = topInset() + 8;
    coach.style.setProperty("--gx-top", top + "px");
    let at = "bottom";
    if (!cur || mini){ coach.dataset.dock = at; coach.classList.remove("gx-top"); return; }
    const k = keyEl(cur.steps[curIdx]);
    if (k){
      const r = k.getBoundingClientRect(), H = coach.offsetHeight;
      const covers = (y0, y1) => r.bottom > y0 + 4 && r.top < y1 - 4;
      if (covers(innerHeight - 8 - H, innerHeight - 8)){
        if (!covers(top, top + H)) at = "top";
        else if (!opened){ mini = true; lastHTML = ""; render(false); return; }
      }
    }
    coach.dataset.dock = at;
    coach.classList.toggle("gx-top", at === "top");
  }
  function place(){
    if (coach.hidden) return;
    const phone = PHONE();
    coach.classList.toggle("gx-sheet", phone);
    if (!phone) coach.classList.remove("gx-top", "gx-mini");
    if (!target || !cur){ ring.hidden = true; if (!phone){ coach.style.left = Math.max(16, (innerWidth - coach.offsetWidth) / 2) + "px"; coach.style.top = Math.max(16, (innerHeight - coach.offsetHeight) / 2) + "px"; } else dock(); return; }
    const r = target.getBoundingClientRect(), pad = 6;
    ring.hidden = false;
    Object.assign(ring.style, { left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + pad * 2 + "px", height: r.height + pad * 2 + "px" });
    if (phone){ dock(); return; }
    const w = coach.offsetWidth, h = coach.offsetHeight, gap = 14, M = 12;
    /* beside the target if there is room (right, then left), else below, else above */
    let x, y;
    if (r.right + gap + w < innerWidth - M){ x = r.right + gap; y = r.top + r.height / 2 - h / 2; }
    else if (r.left - gap - w > M){ x = r.left - gap - w; y = r.top + r.height / 2 - h / 2; }
    else if (r.bottom + gap + h < innerHeight - M){ x = r.left + r.width / 2 - w / 2; y = r.bottom + gap; }
    else { x = r.left + r.width / 2 - w / 2; y = r.top - gap - h; }
    coach.style.left = Math.round(Math.max(M, Math.min(x, innerWidth - w - M))) + "px";
    coach.style.top = Math.round(Math.max(M, Math.min(y, innerHeight - h - M))) + "px";
  }
  coach.addEventListener("click", e => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.gxNext != null) advance();
    else if (t.dataset.gxSkip != null) advance();
    else if (t.dataset.gxBack != null) show(Math.max(0, curIdx - 1));
    else if (t.dataset.gxLeave != null){ stop(); }
    else if (t.dataset.gxMini != null){ mini = true; lastHTML = ""; render(false); }
    else if (t.dataset.gxRestore != null){ mini = false; opened = true; lastHTML = ""; render(false); const f = $("[data-gx-mini]", coach); f && f.focus(); }
    else if (t.dataset.gxInfo != null){ info = !info; lastHTML = ""; render(false); }
    else if (t.dataset.gxGo){ coach.hidden = true; start(t.dataset.gxGo, 0); }
    else if (t.dataset.gxPanel != null){ coach.hidden = true; openPanel(); }
  });
  /* phones: on a step that asks the reader to do something, the sheet folds away as soon as they touch the page */
  document.addEventListener("pointerdown", e => {
    if (!cur || mini || !PHONE() || coach.contains(e.target) || cur.steps[curIdx].do.type === "next") return;
    mini = true; lastHTML = ""; render(false);
  }, true);
  function advance(){ if (!cur) return; if (curIdx + 1 < cur.steps.length) show(curIdx + 1); else finish(); }

  /* did the reader do what the step asks? */
  document.addEventListener("click", e => {
    if (!cur || doneFlag || coach.contains(e.target)) return;
    const s = cur.steps[curIdx];
    if (s.do.type === "click" && e.target.closest && e.target.closest(s.do.sel)){ doneFlag = true; setTimeout(advance, 600); }
    else if (s.doneOn && e.target.closest && e.target.closest(s.doneOn) && curIdx === cur.steps.length - 1){ st.done[cur.id] = Date.now(); st.path = null; save(); }
  }, true);
  function armNav(s){
    /* the link the step asks for carries the next path along */
    const h = e => {
      const a = e.target.closest && e.target.closest(s.do.sel); if (!a || !cur || cur.steps[curIdx] !== s) return;
      st.done[cur.id] = Date.now(); st.path = s.do.to; st.step = 0; st.at = Date.now() + 1; save();
      labLink(a, { guide: s.do.to, step: 0 });
    };
    document.addEventListener("click", h, true);
  }
  function check(){
    if (!cur || doneFlag) return;
    const d = cur.steps[curIdx].do; let ok = false;
    if (d.type === "hour"){
      const r = $("#hourRange"), v = r ? parseFloat(r.value) : NaN, pb = $("#playBtn");
      ok = v >= d.from && v <= d.to && !(d.paused && pb && pb.getAttribute("aria-label") === "Pause");
    }
    else if (d.type === "count") ok = $$(d.sel).length >= d.min;
    else if (d.type === "more"){
      /* one more than at the start, or one that newly matches since the last look: a system switched off and
         on again, or (do.also) one already on made live */
      ok = $$(d.sel).length > (d._from || 0);
      d._was = [d.sel, d.also].filter(Boolean).map((q, i) => {
        const now = new Set($$(q)), was = (d._was || [])[i] || now;
        if ([...now].some(n => !was.has(n))) ok = true;
        return now;
      });
    }
    else if (d.type === "has") ok = !!$(d.sel);
    else if (d.type === "gone") ok = !$(d.sel);
    if (ok){ doneFlag = true; setTimeout(advance, 700); }
  }
  setInterval(() => { if (cur){ check(); render(false); } }, 300);
  addEventListener("resize", place); addEventListener("scroll", place, { passive: true });

  /* ---------- the calm body view (Simple / Full) ---------- */
  const menu = document.createElement("div"); menu.className = "gx-menu"; menu.hidden = true; menu.setAttribute("role", "menu");
  let moreBtn = null;
  function closeMenu(){ menu.hidden = true; moreBtn && moreBtn.setAttribute("aria-expanded", "false"); }
  function setOpen(k, on){ st.open[k] = on; save(); html.classList.toggle(k, on); labels(); }
  function setView(v){ st.view = v; save(); html.classList.toggle("calm", v === "simple"); closeMenu(); dispatchEvent(new Event("gx-view")); }
  function labels(){
    const t = (sel, open, a, b) => { const n = $(sel); if (n){ n.querySelector("span").textContent = open ? b : a; n.setAttribute("aria-expanded", String(open)); } };
    t("button.gx-vmore", st.open["gx-vitals-open"], "More vitals", "Fewer vitals");
    t("button.gx-smore", st.open["gx-sys-open"], "All 10 systems", "Only the ones on");
    t("button.gx-pins", st.open["gx-pins"], "Show numbered facts", "Hide numbered facts");
  }
  function calm(){
    Object.keys(st.open).forEach(k => html.classList.toggle(k, !!st.open[k]));
    html.classList.toggle("calm", st.view === "simple");
    /* the header: four buttons move into a More menu */
    const tuck = [["#factCheckBtn", "Fact check"], ["#videosBtn", "Videos"], [".levels [data-report], .levels button.hpr-open", "Report a problem"], [".levels .xp-btn", "Export"]]
      .map(([s, l]) => [$(s), l]).filter(([n]) => n);
    tuck.forEach(([n]) => n.classList.add("gx-tucked"));
    moreBtn = document.createElement("button"); moreBtn.type = "button"; moreBtn.className = "gx-btn gx-more";
    moreBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true"><circle cx="3" cy="7" r="1.3" fill="currentColor"/><circle cx="7" cy="7" r="1.3" fill="currentColor"/><circle cx="11" cy="7" r="1.3" fill="currentColor"/></svg><span>More</span>`;
    moreBtn.setAttribute("aria-haspopup", "menu"); moreBtn.setAttribute("aria-expanded", "false");
    (($("#questionsBtn") || gbtn)).after(moreBtn);
    const back = document.createElement("button"); back.type = "button"; back.className = "gx-btn gx-tosimple";
    back.innerHTML = `<span>Simple view</span>`; back.title = "Show the essentials, with more on request";
    back.addEventListener("click", () => setView("simple"));
    moreBtn.after(back);
    menu.innerHTML = tuck.map(([n, l], i) => `<button type="button" role="menuitem" data-gx-proxy="${i}">${n.querySelector("svg") ? n.querySelector("svg").outerHTML : ""}<span>${esc(l)}</span></button>`).join("")
      + `<hr><button type="button" role="menuitem" data-gx-full><span>Show everything (Full view)</span></button>`;
    document.body.append(menu);
    moreBtn.addEventListener("click", e => {
      e.stopPropagation();
      if (!menu.hidden) return closeMenu();
      const r = moreBtn.getBoundingClientRect(); menu.hidden = false; moreBtn.setAttribute("aria-expanded", "true");
      menu.style.top = r.bottom + 6 + "px"; menu.style.left = Math.max(8, Math.min(r.right - menu.offsetWidth, innerWidth - menu.offsetWidth - 8)) + "px";
      const f = $("button", menu); f && f.focus();
    });
    document.addEventListener("click", e => { if (!menu.hidden && !menu.contains(e.target)) closeMenu(); });
    menu.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return; closeMenu();
      if (b.dataset.gxFull != null) setView("full");
      else { const n = tuck[+b.dataset.gxProxy][0]; n.click(); }
    });
    /* vitals: heart, breathing and glucose first */
    const vit = $("#vitals");
    if (vit){
      $$(".vt", vit).forEach((v, i) => { if (i >= 3) v.classList.add("gx-extra"); });
      const b = document.createElement("button"); b.type = "button"; b.className = "gx-chip gx-vmore"; b.innerHTML = "<span></span>";
      b.addEventListener("click", () => setOpen("gx-vitals-open", !st.open["gx-vitals-open"]));
      vit.append(b);
    }
    /* systems: the ones switched on, then all ten on request; the numbered fact pins on request */
    const sw = $("#sysSwitch");
    if (sw){
      const b = document.createElement("button"); b.type = "button"; b.className = "gx-chip gx-smore"; b.innerHTML = "<span></span>";
      b.addEventListener("click", e => { e.stopPropagation(); setOpen("gx-sys-open", !st.open["gx-sys-open"]); });
      const p = document.createElement("button"); p.type = "button"; p.className = "gx-chip gx-pins"; p.innerHTML = "<span></span>";
      p.addEventListener("click", e => { e.stopPropagation(); setOpen("gx-pins", !st.open["gx-pins"]); });
      sw.append(b, p);
    }
    /* the side panel: long text folds to a few lines with Read more */
    const inner = $("#panelInner");
    if (inner){
      let t = 0;
      const deco = () => {
        for (const p of $$(".lede, .reading .text", inner)){
          if (p.nextElementSibling && p.nextElementSibling.classList.contains("gx-rm")) continue;
          const b = document.createElement("button"); b.type = "button"; b.className = "gx-rm";
          b.addEventListener("click", () => setOpen("gx-read-open", !st.open["gx-read-open"]));
          p.after(b);
        }
        for (const b of $$(".gx-rm", inner)){
          const p = b.previousElementSibling, open = !!st.open["gx-read-open"];
          b.textContent = open ? "Show less" : "Read more";
          b.hidden = !open && !(p && p.scrollHeight > p.clientHeight + 2);
        }
      };
      new MutationObserver(() => { clearTimeout(t); t = setTimeout(deco, 30); }).observe(inner, { childList: true, subtree: true });
      deco();
      addEventListener("gx-open", deco); /* refresh Read more when the state changes */
    }
    /* phones: a short intro and the tour above the body, not 1,500 px below it, only until the welcome
       card is closed or a tour has started (the Guide button still starts one) */
    const top = $("header.top");
    if (top && !st.seen && !st.toured && !st.path && !Object.keys(st.done).length){
      const h = document.createElement("div"); h.className = "gx-hero";
      h.innerHTML = `<p><b>One person's day, hour by hour.</b> Press play, tap an organ, or let the guide show you round.</p><button type="button" class="gx-b primary" data-gx-tour>Start the tour</button>`;
      h.querySelector("button").addEventListener("click", () => start(DATA.paths[0].id, 0));
      top.after(h);
    }
    labels();
  }
  const _setOpen = setOpen;
  setOpen = function(k, on){ _setOpen(k, on); dispatchEvent(new Event("gx-open")); };
  /* both views, on every page: Simple and its disclosures; printing shows everything */
  Object.keys(st.open).forEach(k => html.classList.toggle(k, !!st.open[k]));
  html.classList.toggle("calm", st.view === "simple");
  addEventListener("beforeprint", () => html.classList.remove("calm"));
  addEventListener("afterprint", () => html.classList.toggle("calm", st.view === "simple"));
  /* for lab/organ.js, the calm organ page: the same state and switches.
     has(k) says whether the reader ever opened or closed k, so a default can apply until then */
  window.HPGuide = { page: PAGE, level, view: () => st.view, setView: v => setView(v),
    has: k => Object.prototype.hasOwnProperty.call(st.open, k), open: k => !!st.open[k], setOpen: (k, on) => setOpen(k, on) };

  /* ---------- the reading level: the current one, the others on click ---------- */
  function levelPicker(){
    const seg = $$("[role=radiogroup]").find(g => g.querySelector('[data-level="phd"], [data-v="phd"]') && g.querySelector('[data-level="ms"], [data-v="ms"]'));
    if (!seg) return;
    seg.classList.add("gx-lvseg");
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "gx-lvbtn";
    btn.setAttribute("aria-haspopup", "menu"); btn.setAttribute("aria-expanded", "false"); btn.title = "Change the reading level";
    seg.after(btn);
    const m = document.createElement("div"); m.className = "gx-menu gx-lvmenu"; m.hidden = true; m.setAttribute("role", "menu");
    document.body.append(m);
    const opts = () => $$("[role=radio]", seg);
    const name = b => (b.querySelector(".long, .f") || b).textContent.trim();
    const paint = () => {
      const on = opts().find(b => b.getAttribute("aria-checked") === "true") || opts()[1];
      const short = (on.querySelector(".s") || on).textContent.trim();
      btn.innerHTML = `<span class="gx-lvl">${esc(name(on))}</span><span class="gx-lvs">${esc(short)}</span><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5l3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      btn.setAttribute("aria-label", "Reading level: " + name(on) + ". Change it");
      m.innerHTML = `<p class="gx-mh">Reading level</p>` + opts().map((b, i) => `<button type="button" role="menuitemradio" aria-checked="${b === on}" data-i="${i}"><span>${esc(name(b))}</span></button>`).join("");
    };
    paint();
    new MutationObserver(paint).observe(seg, { attributes: true, subtree: true, attributeFilter: ["aria-checked"] });
    btn.addEventListener("click", e => {
      e.stopPropagation();
      if (!m.hidden){ m.hidden = true; btn.setAttribute("aria-expanded", "false"); return; }
      closeMenu();
      const r = btn.getBoundingClientRect(); m.hidden = false; btn.setAttribute("aria-expanded", "true");
      m.style.top = r.bottom + 6 + "px"; m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + "px";
      const f = $('[aria-checked="true"]', m); f && f.focus();
    });
    m.addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (!b) return; opts()[+b.dataset.i].click(); m.hidden = true; btn.setAttribute("aria-expanded", "false"); });
    document.addEventListener("click", e => { if (!m.hidden && !m.contains(e.target) && e.target !== btn){ m.hidden = true; btn.setAttribute("aria-expanded", "false"); } });
    addEventListener("keydown", e => { if (e.key === "Escape" && !m.hidden){ m.hidden = true; btn.focus(); } });
  }

  /* ---------- the welcome card, on the first visit ---------- */
  function welcome(){
    const w = document.createElement("div"); w.className = "gx-welcome"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-labelledby", "gxWT");
    const cur = level();
    w.innerHTML = `<div class="gx-wcard"><p class="gx-k">Welcome</p><h2 id="gxWT">A day in the life of the human body</h2>
      <p>Watch one person's body through 24 hours: sleep, meals and an evening run. Every organ has a page of its own you can change and test.</p>
      <p class="gx-h">How should we explain things?</p>
      <div class="gx-lv">${LEVELS.map(([id, l], i) => `<button type="button" data-gx-lv="${i}" aria-pressed="${id === cur}">${esc(l)}</button>`).join("")}</div>
      <div class="gx-acts"><button type="button" class="gx-b primary" data-gx-tour>Take the tour <span>· about 4 min</span></button><button type="button" class="gx-b" data-gx-own>Explore on my own</button></div>
      <p class="gx-fine">The Guide button at the top brings the tours back at any time.</p></div>`;
    document.body.append(w);
    w.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.gxLv != null){
        const lb = $$("#levelSeg button")[+b.dataset.gxLv]; lb && lb.click();
        $$("[data-gx-lv]", w).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
        return;
      }
      st.seen = true; save(); w.remove();
      const hero = $(".gx-hero"); if (hero) hero.remove();   /* the welcome card has offered the tour */
      if (b.dataset.gxTour != null) start(DATA.paths[0].id, 0);
    });
    setTimeout(() => { const f = $("[data-gx-tour]", w); f && f.focus(); }, 50);
  }

  /* ---------- phones: a ride runs alone ----------
     While a journey is followed on a phone, the day stops playing and every body system but the ride's own
     (the live one) is switched off, so the figure the camera moves every frame is lighter to redraw. When the
     ride ends they come back as they were: the day plays again, the systems are on again and the same one is live. */
  function rideAlone(){
    let saved = null;
    const rows = () => $$("#sysSwitch [data-sys]");
    const row = id => $(`#sysSwitch [data-sys="${id}"]`);
    const sync = () => {
      const on = document.body.classList.contains("riding");
      if (on && !saved && html.classList.contains("phone")){
        const pb = $("#playBtn"), live = rows().find(r => r.classList.contains("live"));
        saved = { play: !!pb && pb.getAttribute("aria-label") === "Pause", live: live && live.dataset.sys, off: [] };
        if (saved.play) pb.click();
        for (const r of rows()) if (r.classList.contains("on") && !r.classList.contains("live")){ saved.off.push(r.dataset.sys); r.querySelector(".sw-tog").click(); }
      }
      else if (!on && saved){
        const s = saved; saved = null;
        /* a system switched on becomes live, so the one that was live is made live again afterwards */
        for (const id of s.off){ const r = row(id); if (r && !r.classList.contains("on")) r.querySelector(".sw-tog").click(); }
        const l = s.live && row(s.live); if (l && !l.classList.contains("live")) l.querySelector(".sw-name").click();
        const pb = $("#playBtn"); if (s.play && pb && pb.getAttribute("aria-label") !== "Pause") pb.click();
      }
    };
    new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    sync();
  }

  /* ---------- start ---------- */
  function init(){
    if (PAGE === "body"){ calm(); rideAlone(); }
    levelPicker();
    const u = new URLSearchParams(location.search), g = u.get("guide");
    if (g && pathById(g)){
      const i = parseInt(u.get("step"), 10) || 0;
      u.delete("guide"); u.delete("step");
      history.replaceState(history.state, "", location.pathname + (u.toString() ? "?" + u : "") + location.hash);
      setTimeout(() => start(g, i), 400);
    }
    else if (going() && going().page === PAGE) setTimeout(() => start(st.path, st.step), 400);
    else if (PAGE === "body" && !st.seen) welcome();
  }
  if (document.readyState === "complete") init(); else addEventListener("load", init);
})();
