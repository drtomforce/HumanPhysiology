/* =========================================================================
   CALM ORGAN PAGE (lab prototype, IMPROVEMENTS.md §10.3, parts 1–4)
   Added after lab/guide.js to the lab's organ pages by lab/build.mjs. In the
   Simple view (html.calm) the page shows a little at a time; Full is the page
   as it is. Nothing is removed: what Simple folds away is one click, Ctrl+F,
   a link or printing away.
   1. A one-row header: the section in view as a menu, the reading level,
      Guide, and View (part of the day and speed, the engine's own controls,
      moved there, not copied). On phones it hides on scroll down.
   2. "On this page" cards under the title; the related-page chips at the end.
   3. In each section the intro and the first figure; the rest behind
      "More about this" (open from the start at PhD / MD). The body-systems
      lens shows the organ's main partners first.
   4. Three starter scenarios, the rest grouped behind "Show all".
   It uses only the DOM, the public OrganPage API and window.HPGuide (the
   guide's state, so disclosures are remembered with the guide's). It gives
   lab/focus.js its folds as window.HPCalm, and asks window.HPFocus which
   sections a running scenario opens or folds.
   Per-page hints (start section, starter scenarios, groups) come from
   <script type="application/json" id="page-hints">.
   ========================================================================= */
(() => {
  "use strict";
  const O = window.OrganPage, G = window.HPGuide;
  if (!O || !G) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const html = document.documentElement;
  const PAGE = G.page;
  const HINTS = (() => { try { return JSON.parse($("#page-hints").textContent)[PAGE] || {}; } catch(e){ return {}; } })();
  const calm = () => html.classList.contains("calm");
  const PHONE = () => matchMedia("(max-width: 640px)").matches;
  const level = () => O.state().level;
  const smooth = () => O.reducedMotion ? "auto" : "smooth";
  const LIST = `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M1.5 3h9M1.5 6h9M1.5 9h6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;
  const CHEV = `<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5l3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  /* ---------- 3. More about this: built at once, so a link or the engine's first scroll finds it ---------- */
  const moreKey = id => `gx-more:${PAGE}:${id}`;
  const isOpen = id => G.has(moreKey(id)) ? G.open(moreKey(id)) : level() === "phd";
  const shortName = t => t.split(/:\s/)[0].trim();
  const bodies = [];
  for (const s of $$("[data-section]")){
    const head = $(":scope > .sec-head", s); if (!head) continue;
    const rest = [...s.children].filter(n => n !== head).slice(1);
    if (!rest.length) continue;
    const names = rest.map(n => { const h = $(".panel.fig > h3", n) || $("h3", n) || (n.matches("h3") ? n : null); return h ? shortName(h.textContent) : ""; }).filter(Boolean);
    const box = document.createElement("div"); box.className = "gx-more-body"; box.id = "gx-more-" + s.id;
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "gx-more-btn";
    btn.setAttribute("aria-controls", box.id);
    btn.innerHTML = `<b>More about this</b>${names.length ? `<span>${esc(names.slice(0, 4).join(" · "))}</span>` : ""}${CHEV}`;
    rest[0].before(btn); btn.after(box); box.append(...rest);
    btn.addEventListener("click", () => { G.setOpen(moreKey(s.id), !isOpen(s.id)); fold(); });
    box.addEventListener("beforematch", () => { G.setOpen(moreKey(s.id), true); setTimeout(fold); });  /* Ctrl+F found something inside */
    bodies.push({ id: s.id, box, btn });
  }
  function fold(){
    for (const { id, box, btn } of bodies){
      const base = !calm() || isOpen(id), f = window.HPFocus;
      const show = f ? f.more(id, base) : base;   /* focus mode (lab/focus.js) opens what a scenario reaches and folds the rest */
      if (show) box.removeAttribute("hidden"); else if (box.getAttribute("hidden") !== "until-found") box.setAttribute("hidden", "until-found");
      btn.setAttribute("aria-expanded", String(show));
      btn.querySelector("b").textContent = show ? "Less about this" : "More about this";
    }
  }
  /* anything the page scrolls to, or a link points into, opens its fold first */
  function reveal(n){
    const b = n && n.closest && n.closest(".gx-more-body");
    if (!b || !b.hasAttribute("hidden")) return;
    G.setOpen(moreKey(b.id.replace(/^gx-more-/, "")), true); fold();
  }
  const siv = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function(...a){ reveal(this); return siv.apply(this, a); };
  const byHash = h => { try { return h && h.length > 1 ? document.getElementById(decodeURIComponent(h.slice(1))) : null; } catch(e){ return null; } };
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) reveal(byHash(a.getAttribute("href"))); }, true);
  addEventListener("hashchange", () => { const t = byHash(location.hash); if (t){ reveal(t); t.scrollIntoView(); } });
  fold();
  window.HPCalm = { fold, reveal };   /* for lab/focus.js */

  /* ---------- everything else waits for the page's own scripts ---------- */
  function init(){
    header();
    onThisPage();
    related();
    intros();
    lens();
    scenarios();
    layout();
    addEventListener("gx-view", () => { layout(); fold(); });
    addEventListener("gx-open", fold);
    let lv = level();
    O.subscribe(s => { if (s.level !== lv){ lv = s.level; fold(); setTimeout(() => { cards(); clampBtns(); }, 0); } paintView(s); });
    const t = byHash(location.hash); if (t){ reveal(t); requestAnimationFrame(() => t.scrollIntoView()); }
  }

  /* ---------- 1. the one-row header ---------- */
  let ctrls, ctls, gbtn, back, secBtn, secMenu, viewBtn, viewPop;
  const home = new Map();   /* where each moved node came from, for Full */
  function header(){
    const bar = $(".op-bar"); ctrls = $(".op-ctrls"); if (!bar || !ctrls) return;
    ctls = $$(":scope > .op-ctl", ctrls); gbtn = $(".gx-btn", bar); back = $(".op-back", bar);
    /* the section in view, and a menu of them all (the nav row, folded) */
    const nav = $(".op-nav");
    secBtn = document.createElement("button"); secBtn.type = "button"; secBtn.className = "gx-hb gx-secbtn";
    secBtn.setAttribute("aria-haspopup", "menu"); secBtn.setAttribute("aria-expanded", "false");
    ($(".op-name", bar) || back).after(secBtn);
    secMenu = document.createElement("div"); secMenu.className = "gx-menu gx-secmenu"; secMenu.hidden = true; secMenu.setAttribute("role", "menu");
    document.body.append(secMenu);
    const paintSec = () => {
      const links = nav ? $$("a", nav) : [];
      const on = links.find(a => a.getAttribute("aria-current") === "true");
      secBtn.innerHTML = `${LIST}<span>${esc(on ? on.textContent : "Sections")}</span>${CHEV}`;
      secBtn.setAttribute("aria-label", `Sections${on ? ": " + on.textContent + " in view" : ""}. Jump to another`);
      secMenu.innerHTML = `<p class="gx-mh">On this page</p>` + links.map(a => `<button type="button" role="menuitemradio" aria-checked="${a === on}" data-gx-sec="${esc(a.getAttribute("href").slice(1))}"><span>${esc(a.textContent)}</span></button>`).join("");
    };
    paintSec();
    if (nav) new MutationObserver(paintSec).observe(nav, { attributes: true, subtree: true, childList: true, attributeFilter: ["aria-current"] });
    popover(secBtn, secMenu);
    secMenu.addEventListener("click", e => { const b = e.target.closest("[data-gx-sec]"); if (!b) return; close(secMenu); const t = document.getElementById(b.dataset.gxSec); t && t.scrollIntoView({ behavior: smooth() }); });
    /* View: the part of the day and the speed, in a popover */
    viewBtn = document.createElement("button"); viewBtn.type = "button"; viewBtn.className = "gx-hb gx-viewbtn";
    viewBtn.setAttribute("aria-haspopup", "dialog"); viewBtn.setAttribute("aria-expanded", "false");
    viewPop = document.createElement("div"); viewPop.className = "gx-menu gx-viewpop"; viewPop.hidden = true;
    viewPop.setAttribute("role", "dialog"); viewPop.setAttribute("aria-label", "View: part of the day and speed");
    viewPop.innerHTML = `<p class="gx-mh">View</p><div class="gx-vfoot"><button type="button" data-gx-full><span>Show everything (Full view)</span></button></div>`;
    document.body.append(viewPop);
    viewPop.querySelector("[data-gx-full]").addEventListener("click", () => { close(viewPop); G.setView("full"); });
    /* Full: a way back to Simple, as on the body */
    const toSimple = document.createElement("button"); toSimple.type = "button"; toSimple.className = "gx-btn gx-tosimple";
    toSimple.innerHTML = "<span>Simple view</span>"; toSimple.title = "Show the essentials, with more on request";
    toSimple.addEventListener("click", () => G.setView("simple"));
    ($(".op-name", bar) || back).before(toSimple);
    popover(viewBtn, viewPop);
    paintView(O.state());
    /* phones: the header slides away on scroll down and comes back on scroll up */
    let y = scrollY;
    addEventListener("scroll", () => {
      const dy = scrollY - y; if (Math.abs(dy) < 8) return; y = scrollY;
      const hide = calm() && PHONE() && dy > 0 && scrollY > 120;
      if (hide !== html.classList.contains("gx-hdr-hide")){ html.classList.toggle("gx-hdr-hide", hide); if (hide){ close(secMenu); close(viewPop); } }
    }, { passive: true });
  }
  function paintView(s){
    if (!viewBtn) return;
    const p = (O.PHASES || []).find(x => x.id === s.phase) || { label: s.phase, color: "currentColor" };
    viewBtn.innerHTML = `<i style="background:${esc(p.color)}"></i><span class="gx-vl">${esc(p.label)}</span><span class="gx-vp" aria-hidden="true">${s.paused ? "❚❚" : "▶"}</span>${CHEV}`;
    viewBtn.setAttribute("aria-label", `View: ${p.label}, ${s.paused ? "paused" : "playing"}. Change the part of the day or the speed`);
  }
  /* a button and its popover: one open at a time, closed by a click outside or Escape */
  const pops = [];
  function close(m){ if (!m || m.hidden) return; m.hidden = true; const p = pops.find(x => x.m === m); p && p.b.setAttribute("aria-expanded", "false"); }
  function popover(b, m){
    pops.push({ b, m });
    b.addEventListener("click", e => {
      e.stopPropagation();
      if (!m.hidden) return close(m);
      pops.forEach(p => close(p.m));
      m.hidden = false; b.setAttribute("aria-expanded", "true");
      const r = b.getBoundingClientRect();
      m.style.top = Math.round(r.bottom + 6) + "px";
      m.style.left = Math.round(Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8))) + "px";
      const f = $('[aria-checked="true"], button', m); f && f.focus();
    });
    document.addEventListener("click", e => { if (!m.hidden && !m.contains(e.target) && !b.contains(e.target)) close(m); });
    addEventListener("keydown", e => { if (e.key === "Escape" && !m.hidden){ close(m); b.focus(); } });
  }
  function remember(n){ if (n && !home.has(n)) home.set(n, { parent: n.parentNode, next: n.nextSibling }); }
  function putBack(n){ const h = n && home.get(n); if (!h) return; h.next && h.next.parentNode === h.parent ? h.parent.insertBefore(n, h.next) : h.parent.append(n); }
  /* Simple or Full: move the header's controls and the related chips; everything else is CSS */
  function layout(){
    const on = calm();
    const see = $("[data-see]"), rel = $(".gx-related");
    const moving = [...(ctls || []).slice(1), gbtn, see].filter(Boolean);
    moving.forEach(remember);
    if (on){
      if (ctrls){
        const lv = ctls[0], xp = $(":scope > .xp-btn", ctrls);
        const mine = [gbtn, viewBtn].filter(Boolean);
        lv ? lv.after(...mine) : ctrls.prepend(...mine);
        ctls.slice(1).forEach(c => $(".gx-vfoot", viewPop).before(c));
        if (xp) ctrls.append(xp);
      }
      if (see && rel) rel.append(see);
    } else {
      [...moving].reverse().forEach(putBack);
      viewBtn && viewBtn.remove();
      close(viewPop); close(secMenu);
      html.classList.remove("gx-hdr-hide");
    }
    if (rel) rel.hidden = !on || !see || see.hidden;
    clampBtns();
    dispatchEvent(new Event("resize"));   /* the engine re-measures its sticky header and changes bar */
  }

  /* ---------- 2. On this page, and Related pages at the end ---------- */
  let otp;
  function onThisPage(){
    const hero = $("[data-hero]"); if (!hero) return;
    otp = document.createElement("nav"); otp.className = "wrap gx-otp"; otp.setAttribute("aria-label", "On this page");
    hero.after(otp);
    cards();
    otp.addEventListener("click", e => { const a = e.target.closest("a[href^='#']"); if (!a) return; e.preventDefault(); const t = byHash(a.getAttribute("href")); t && t.scrollIntoView({ behavior: smooth() }); });
  }
  const firstSentence = t => { t = t.replace(/\s+/g, " ").trim(); const m = t.match(/^.{20,}?[.!?](?=\s+[A-Z“"(]|$)/); t = m ? m[0] : t; return t.length > 150 ? t.slice(0, 147).replace(/\s+\S*$/, "") + " …" : t; };
  function cards(){
    if (!otp) return;
    const secs = $$("[data-section]"), start = HINTS.start && document.getElementById(HINTS.start) ? HINTS.start : (secs[0] || {}).id;
    otp.innerHTML = `<p class="gx-otp-h">On this page</p><div class="gx-otp-list">${secs.map((s, i) => {
      const k = $("[data-kicker]", s), t = $("[data-title]", s), p = $(".sec-head > .prose", s);
      return `<a class="gx-card${s.id === start ? " start" : ""}" href="#${esc(s.id)}"><span class="gx-ck">${s.id === start ? "<em>Start here</em>" : esc(String(i + 1))}${k && k.textContent.trim() ? " · " + esc(k.textContent.trim()) : ""}</span><b>${esc(t ? t.textContent : s.id)}</b><span class="gx-ct">${esc(p ? firstSentence(p.textContent) : "")}</span></a>`;
    }).join("")}</div>`;
  }
  function related(){
    const see = $("[data-see]"); if (!see) return;
    const last = $$("[data-section]").pop(); if (!last) return;
    const sec = document.createElement("section"); sec.className = "wrap gx-related"; sec.setAttribute("aria-labelledby", "gxRelH");
    sec.innerHTML = `<h2 id="gxRelH">Related pages</h2>`;
    last.after(sec);
  }

  /* ---------- 3. the intros: three lines, then Read more ---------- */
  function intros(){
    for (const p of $$("[data-hero] .lede, [data-section] > .sec-head > .prose")){
      const b = document.createElement("button"); b.type = "button"; b.className = "gx-rm gx-irm";
      b.addEventListener("click", () => G.setOpen("gx-intro-open", !G.open("gx-intro-open")));
      p.after(b);
    }
    addEventListener("gx-open", clampBtns); addEventListener("resize", () => { clearTimeout(intros.t); intros.t = setTimeout(clampBtns, 120); });
    clampBtns();
  }
  function clampBtns(){
    const open = G.open("gx-intro-open");
    for (const b of $$(".gx-irm")){
      const p = b.previousElementSibling;
      b.textContent = open ? "Show less" : "Read more";
      b.hidden = !calm() || (!open && !(p && p.scrollHeight > p.clientHeight + 2));
    }
  }

  /* ---------- 3. the lens: the organ's main partners first ---------- */
  function lens(){
    const box = $("[data-lens]"); if (!box) return;
    const n = {};
    for (const p of Object.values((O.CONTENT && O.CONTENT.parts) || {})) for (const s of p.systems || []) n[s] = (n[s] || 0) + 1;
    const main = Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 3);
    const mark = () => $$(":scope > .lens-card", box).forEach(c => {
      const i = main.indexOf(c.id.replace(/^lens-/, ""));
      c.classList.toggle("gx-extra", i < 0); c.style.setProperty("--gx-o", i < 0 ? 0 : i - 10);
    });
    new MutationObserver(mark).observe(box, { childList: true }); mark();
    const total = $$(":scope > .lens-card", box).length;
    if (total <= main.length) return;
    const b = document.createElement("button"); b.type = "button"; b.className = "gx-chip gx-lmore"; b.innerHTML = "<span></span>";
    const paint = () => { const o = G.open("gx-lens-open"); b.querySelector("span").textContent = o ? "Only the main partners" : `All ${total} systems`; b.setAttribute("aria-expanded", String(o)); };
    b.addEventListener("click", () => G.setOpen("gx-lens-open", !G.open("gx-lens-open")));
    addEventListener("gx-open", paint); paint();
    box.after(b);
  }

  /* ---------- 4. scenarios: three to start with, the rest grouped behind Show all ---------- */
  function scenarios(){
    const bar = $(".op-alter"); if (!bar) return;
    const groups = Object.entries(HINTS.groups || {});
    const deco = () => {
      const list = $(".alt-scen-list", bar); if (!list || $(".gx-sall", list)) return;
      const btns = $$(":scope > [data-alt-scen]", list), ids = btns.map(b => b.dataset.altScen);
      const starter = (HINTS.starter || ids.slice(0, 3)).filter(id => ids.includes(id));
      const where = id => { const g = groups.findIndex(([, m]) => m.includes(id)); return g < 0 ? groups.length : g; };
      const heads = [...groups.map(([name]) => name), "Other"];
      btns.forEach((b, i) => {
        const s = starter.indexOf(b.dataset.altScen), g = where(b.dataset.altScen);
        b.classList.toggle("gx-starter", s >= 0);
        b.style.setProperty("--gx-o1", s >= 0 ? s : 50 + i);          /* Simple: the starters first */
        b.style.setProperty("--gx-o2", 100 + g * 100 + 1 + i);       /* Show all: under each group */
      });
      heads.forEach((h, g) => {
        if (!btns.some(b => where(b.dataset.altScen) === g)) return;
        const p = document.createElement("p"); p.className = "gx-sg"; p.textContent = h; p.style.setProperty("--gx-o2", 100 + g * 100);
        list.append(p);
      });
      const all = document.createElement("button"); all.type = "button"; all.className = "gx-sall";
      all.innerHTML = "<span></span>";
      all.addEventListener("click", e => { e.stopPropagation(); G.setOpen("gx-scen-all", !G.open("gx-scen-all")); paintAll(); });
      list.append(all);
      paintAll();
    };
    const paintAll = () => {
      const b = $(".gx-sall", bar); if (!b) return;
      const n = $$(".alt-scen-list > [data-alt-scen]", bar).length, o = G.open("gx-scen-all");
      b.querySelector("span").textContent = o ? "Only the three to start with" : `Show all ${n} ›`;
      b.setAttribute("aria-expanded", String(o));
    };
    new MutationObserver(deco).observe(bar, { childList: true, subtree: true });
    deco();
  }

  if (document.readyState === "complete") init(); else addEventListener("load", init);
})();
