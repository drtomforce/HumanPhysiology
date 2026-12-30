/* SEARCH, and a list of all pages. One file for the whole site: the body, every organ and explore page, the questions
   page and the fact-check page load it with <script src="…static/search.js" defer>. It uses only the DOM.
   - It adds a Search button beside Guide (or in the header, where there is no guide). "/" opens it too.
   - What it searches is in static/search-index.js, written by node tools/build-agent-files.mjs from the pages' own
     content, and loaded the first time search is opened. A script rather than JSON, so it works from a folder.
   - With nothing typed, it lists every page.
   - ?q=<words> on any page opens it with the results; from a script, await HPSearch.find("words", 10) gives them as
     [{ title, type, page, text, url }]. For AI agents that only fetch files, search/<letter>.txt has the same entries by word.
   - It also answers two links of its own on an organ page: ?part=<id> opens a part's text, and ?hands=<file> opens one of
     the Hands-on experiments. */
(() => {
  "use strict";
  const me = document.currentScript, ROOT = new URL("../", me.src).href;
  const here = location.href.split(/[?#]/)[0].replace(/\/$/, "/index.html").replace(ROOT, "").replace(/^((?:organs|explore)\/[^./]+)$/, "$1.html");
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  const css = document.createElement("style");
  css.textContent = `
.hs-btn{ display:inline-flex; align-items:center; gap:6px; padding:6px 12px; border:1px solid var(--line-strong); border-radius:999px; background:var(--surface); color:var(--ink); font:500 13px var(--sans); line-height:20px; cursor:pointer; white-space:nowrap; }
.hs-btn svg{ flex:none; }
.hs-btn:hover{ background:var(--surface-2); border-color:var(--ink); }
.hs-btn:focus-visible{ outline:2px solid var(--ink); outline-offset:2px; }
.hs-dlg{ width:min(720px, calc(100vw - 32px)); max-width:none; height:auto; max-height:min(760px, calc(100dvh - 96px)); margin:56px auto auto; padding:0; border:1px solid var(--line-strong); border-radius:18px; background:var(--bg); color:var(--ink); font-family:var(--sans); box-shadow:0 20px 60px rgba(0,0,0,.28); overflow:hidden; }
.hs-dlg[open]{ display:flex; flex-direction:column; }
.hs-dlg::backdrop{ background:rgba(20,14,10,.4); }
.hs-head{ flex:none; display:flex; align-items:center; gap:8px; padding:12px; border-bottom:1px solid var(--line); }
.hs-head input{ flex:1; min-width:0; height:44px; padding:0 14px; border:1px solid var(--line-strong); border-radius:12px; background:var(--surface); color:var(--ink); font:400 16px var(--sans); }
.hs-head input:focus{ outline:2px solid var(--ink); outline-offset:0; }
.hs-x{ flex:none; width:44px; height:44px; border:0; border-radius:12px; background:none; color:var(--ink); font-size:22px; line-height:1; cursor:pointer; }
.hs-x:hover{ background:var(--surface-2); }
.hs-x:focus-visible, .hs-more:focus-visible{ outline:2px solid var(--ink); outline-offset:-2px; }
.hs-body{ flex:1; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:8px 12px 16px; }
.hs-say{ margin:6px 8px; font-size:13px; color:var(--muted); }
.hs-body h2{ margin:14px 8px 4px; font:600 12px var(--sans); letter-spacing:.06em; text-transform:uppercase; color:var(--muted); }
.hs-body ul{ list-style:none; margin:0; padding:0; }
.hs-body li a{ display:block; padding:9px 10px; border-radius:10px; color:var(--ink); text-decoration:none; }
.hs-body li a:hover{ background:var(--surface-2); }
.hs-body li a:focus-visible{ background:var(--surface-2); outline:2px solid var(--ink); outline-offset:-2px; }
.hs-body b{ font-weight:600; font-size:15px; }
.hs-body mark{ background:none; color:inherit; text-decoration:underline; text-decoration-thickness:2px; text-decoration-color:var(--sel, #d9a21b); text-underline-offset:3px; }
.hs-where{ font-size:12.5px; color:var(--muted); margin-left:8px; }
.hs-sub{ display:block; margin-top:2px; font-size:13.5px; line-height:1.4; color:var(--muted); }
.hs-pages{ display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); }
.hs-pages .hs-sub{ white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.hs-more{ margin:8px; min-height:44px; padding:0 16px; border:1px solid var(--line-strong); border-radius:999px; background:var(--surface); color:var(--ink); font:500 13.5px var(--sans); cursor:pointer; }
@media (max-width: 700px){
  .levels .hs-btn, .op-bar .hs-btn, .bar .hs-btn{ padding:6px 9px; }
  .hs-btn span{ position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); }
  .hs-dlg{ width:100vw; height:100dvh; max-height:none; margin:0; border:0; border-radius:0; }
  .hs-pages{ grid-template-columns:minmax(0, 1fr); }
}
/* the one-row header of an organ page on a phone: room for one more button */
@media (max-width: 640px){
  html.calm .op-bar, html.calm .op-ctrls{ gap:5px; }
  html.calm .gx-viewbtn .gx-vp{ display:none; }
}
/* a tablet: the icons alone */
@media (min-width: 641px) and (max-width: 900px){
  html.calm .op-ctrls .hs-btn span, html.calm .op-ctrls .gx-btn span, html.calm .op-ctrls .xp-btn > :not(svg){ position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); }
  html.calm .op-ctrls .hs-btn, html.calm .op-ctrls .gx-btn, html.calm .op-ctrls .xp-btn{ padding:6px 9px; gap:0; }
}
@media (min-width: 641px) and (max-width: 760px){
  html.calm .op-back{ font-size:0; gap:4px; }
  html.calm .op-back::after{ content:"Body"; font-size:13px; }
}
@media (max-width: 380px){ html.calm .op-back::after{ content:none; } html.calm .op-back{ padding:6px 10px; } }
/* the fact-check page's header on a phone: the logo stands for the name */
@media (max-width: 480px){ header.top:has(#back) .brand-title{ display:none; } }
@media print{ .hs-btn{ display:none !important; } }`;
  document.head.append(css);

  /* ---------- the button ---------- */
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "hs-btn"; btn.title = "Search, and a list of all pages ( / )";
  btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-label", "Search, and all pages");
  btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 14 14" aria-hidden="true"><circle cx="6" cy="6" r="4.3" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="m9.3 9.3 3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><span>Search</span>`;
  btn.addEventListener("click", () => open());
  function place(){
    const g = $(".gx-btn:not(.gx-more):not(.gx-tosimple)"), bar = $("header .bar") || $("header .wrap") || $("header");
    if (g) g.after(btn); else if (bar){ const c = $(":scope > .ctl", bar); c ? c.before(btn) : bar.append(btn); }
  }
  /* the calm page moves Guide about when the header is built and when Simple or Full is picked: stay beside it */
  place();
  addEventListener("gx-view", () => setTimeout(place, 0));
  addEventListener("load", place);
  addEventListener("keydown", e => {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    const t = e.target; if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || $("dialog[open]")) return;
    e.preventDefault(); open();
  });

  /* ---------- the index: { pages: [[path, name, blurb, group]], items: [[type, page, title, text, link, more words]] } ---------- */
  let IX = null, loading = null;
  function load(){
    return loading = loading || new Promise((yes, no) => {
      const s = document.createElement("script"); s.src = ROOT + "static/search-index.js";
      s.onload = () => window.HPSearchIndex ? yes(IX = prepare(window.HPSearchIndex)) : no();
      s.onerror = () => { loading = null; s.remove(); no(new Error("static/search-index.js did not load")); };
      document.head.append(s);
    });
  }
  /* one spelling for British and American, no accents, words only */
  const plain = s => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "").replace(/ß/g, "ss").replace(/β/g, "beta ").replace(/α/g, "alpha ")
    .replace(/ae|oe|æ|œ/g, "e").replace(/our\b/g, "or").replace(/([a-z]{3})is(e|es|ed|ing|ation)\b/g, "$1iz$2").replace(/[^a-z0-9]+/g, " ").trim();
  const words = s => { const p = plain(s); return p ? p.split(" ") : []; };
  const STOP = new Set("a an and are as at be by can do does for from how i if in is it my of on or our s that the their to what when where which who why with you your".split(" "));
  /* everyday words the pages say differently */
  const ALIAS = { poo: ["stool", "colon"], poop: ["stool", "colon"], pee: ["urine"], wee: ["urine"], tummy: ["stomach", "gut"], belly: ["stomach", "gut"], womb: ["uterus"], windpipe: ["trachea"],
    period: ["menstrual", "period"], periods: ["menstrual", "periods"], painkiller: ["paracetamol", "painkiller"], tylenol: ["paracetamol"], acetaminophen: ["paracetamol"], epinephrine: ["adrenaline"], norepinephrine: ["noradrenaline"],
    adh: ["vasopressin", "adh"], sugar: ["glucose", "sugar"], ozempic: ["semaglutide"], wegovy: ["semaglutide"], mounjaro: ["tirzepatide"], spots: ["acne"], pimples: ["acne"], zits: ["acne"], wrinkles: ["ageing", "lines"], wrinkle: ["ageing", "lines"], aging: ["ageing"], snoring: ["apnoea"], pregnant: ["pregnancy"], bp: ["pressure"], hiv: ["hiv"] };
  for (const k of Object.keys(ALIAS)) ALIAS[k] = ALIAS[k].map(plain);
  const TYPE = { page: ["Page", 16], section: ["Section", 9], ask: ["Question", 10], scenario: ["Scenario", 7], hands: ["Hands-on", 8], journey: ["Journey", 6], system: ["Body system", 8], tour: ["Tour", 5], predict: ["Predict", 3], part: ["Part", 4], term: ["Meaning", 5] };
  function prepare(raw){
    const items = [...raw.pages.map((p, i) => ["page", i, p[1], p[2], ""]), ...raw.items]
      .map(([type, page, title, text, link, more]) => ({ type, page: raw.pages[page], title, text, link, t: words(title), x: words(text), m: more ? words(more) : [], n: page >= 0 ? words(raw.pages[page][1]) : [] }));
    return { pages: raw.pages, items };
  }
  /* how well a word of the index answers a word of the query: 1 the same, less for a start or an ending, 0 for neither */
  function fit(q, w){
    if (q === w) return 1;
    if (q + "s" === w || q === w + "s") return .97;
    if (q.length > 1 && w.startsWith(q)) return .85 - Math.min(.35, (w.length - q.length) * .04);
    if (w.length > 3 && q.startsWith(w) && q.length - w.length <= 3) return .7;      /* shivering → shiver */
    if (q.length > 5 && w.length > 5 && q.length - w.length < 4 && q.slice(0, -1) === w.slice(0, q.length - 1)) return .6;
    if (q.length > 3 && w.includes(q)) return .4;
    return 0;
  }
  /* one letter wrong, missing, extra or swapped */
  function near(a, b){
    if (a.length < 5 || Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    const x = a.slice(i), y = b.slice(i);
    return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  }
  const best = (alts, list, loose) => { let m = 0; for (const w of list) for (const q of alts){ const f = fit(q, w) || (loose && near(q, w) ? .5 : 0); if (f > m){ m = f; if (m === 1) return 1; } } return m; };
  function search(text){
    let q = words(text); const kept = q.filter(w => !STOP.has(w)); if (kept.length) q = kept;
    if (!q.length) return [];
    const whole = q.join(" "), alts = q.map(w => ALIAS[w] ? [...new Set([w, ...ALIAS[w]])] : [w]);
    const run = (loose, all) => {
      const out = [];
      for (const it of IX.items){
        let score = 0, hit = 0;
        for (const a of alts){
          const t = best(a, it.t, loose), x = t === 1 ? 0 : best(a, it.x, loose), n = t || x ? 0 : Math.max(best(a, it.n, false), best(a, it.m, false) * .9);
          const s = Math.max(t * 10, x * 4, n * 2); if (s) hit++; score += s;
        }
        if (!hit || (all && hit < q.length)) continue;
        const title = it.t.filter(w => !STOP.has(w)).join(" "), one = s => s.replace(/s\b/g, "");
        score = score / q.length * (hit / q.length) ** 2 * 3 + TYPE[it.type][1] * .6;
        if (one(title) === one(whole) || it.t.join(" ") === whole) score += 14; else if (title.startsWith(whole)) score += 5; else if (title.includes(whole)) score += 3;
        if (it.page && it.page[0] === here) score += 1;
        out.push([score, it]);
      }
      return out.sort((a, b) => b[0] - a[0]).map(o => o[1]);
    };
    let r = run(false, true); if (!r.length) r = run(true, true); if (!r.length && q.length > 1) r = run(true, false);
    return r;
  }

  /* ---------- links: at the reader's level, and to a section of this page without reloading it ---------- */
  function level(){
    const u = new URLSearchParams(location.search).get("level"); if (u) return u;
    try { const o = window.OrganPage && OrganPage.get("level"); if (typeof o === "string") return o; } catch(e){}
    try { return localStorage.getItem("humanphysiology.level"); } catch(e){ return null; }
  }
  function href(page, link){
    if (page[0] === here && link[0] === "#") return link;
    const u = new URL(page[0] + (link || ""), ROOT), l = level();
    if (l && /\.html$/.test(u.pathname) && !/fact-check/.test(u.pathname)) u.searchParams.set("level", l);
    return u.href;
  }

  /* ---------- the window ---------- */
  let dlg, input, body, shown = 30;
  function build(){
    dlg = document.createElement("dialog"); dlg.className = "hs-dlg"; dlg.setAttribute("aria-label", "Search, and all pages");
    dlg.innerHTML = `<div class="hs-head" role="search"><input type="search" placeholder="Try jaundice, or why do I shiver?" aria-label="Search the site" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><button type="button" class="hs-x" aria-label="Close">×</button></div><div class="hs-body"></div>`;
    document.body.append(dlg);
    input = $("input", dlg); body = $(".hs-body", dlg);
    $(".hs-x", dlg).addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", e => {
      if (e.target === dlg){ dlg.close(); return; }   /* the backdrop */
      if (e.target.closest(".hs-more")){ const n = shown; shown = Infinity; paint(); const a = $$("li a", body)[n]; a && a.focus(); return; }
      if (e.target.closest(".hs-again")){ paint(); return; }
      if (e.target.closest("li a") && !e.ctrlKey && !e.metaKey && !e.shiftKey) dlg.close();
    });
    let t = 0;
    input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { shown = 30; body.scrollTop = 0; paint(); }, 60); });
    dlg.addEventListener("keydown", e => {
      e.stopPropagation();   /* the page's own keys rest while this is open */
      const links = $$("li a", body), i = links.indexOf(document.activeElement);
      if (e.key === "Enter" && document.activeElement === input){ e.preventDefault(); clearTimeout(t); paint(); const a = input.value.trim() && $("li a", body); a && a.click(); }
      else if (e.key === "ArrowDown" && links.length){ e.preventDefault(); links[Math.min(i + 1, links.length - 1)].focus(); }
      else if (e.key === "ArrowUp" && i >= 0){ e.preventDefault(); i ? links[i - 1].focus() : input.focus(); }
    });
  }
  function open(q = ""){
    if ($("dialog[open]") && !(dlg && dlg.open)) return;
    if (!dlg) build();
    input.value = q; shown = 30; if (!dlg.open) dlg.showModal(); input.focus(); paint(); body.scrollTop = 0;
  }
  const mark = (title, q) => {
    const ws = words(q).filter(w => w.length > 1 && !STOP.has(w));
    return title.split(/(\s+)/).map(w => { const p = plain(w); return p && ws.some(x => p.split(" ").some(y => y.startsWith(x))) ? `<mark>${esc(w)}</mark>` : esc(w); }).join("");
  };
  function paint(){
    if (!IX){
      body.innerHTML = `<p class="hs-say" role="status">Loading…</p>`;
      load().then(paint, () => { body.innerHTML = `<p class="hs-say" role="alert">The search list didn't load. Check your connection.</p><button type="button" class="hs-more hs-again">Try again</button>`; });
      return;
    }
    const q = input.value.trim();
    if (!q){
      const groups = [...new Set(IX.pages.map(p => p[3]))];
      body.innerHTML = `<p class="hs-say">All pages</p>` + groups.map(g => `<h2>${esc(g)}</h2><ul class="hs-pages">${IX.pages.filter(p => p[3] === g).map(p =>
        `<li><a href="${esc(href(p, ""))}"${p[0] === here ? ' aria-current="page"' : ""}><b>${esc(p[1])}</b>${p[0] === here ? '<span class="hs-where">You are here</span>' : ""}<span class="hs-sub">${esc(p[2])}</span></a></li>`).join("")}</ul>`).join("");
      return;
    }
    const r = search(q), n = r.length;
    body.innerHTML = `<p class="hs-say" role="status">${n ? `${n} result${n === 1 ? "" : "s"}` : `Nothing found for “${esc(q)}”. Try one word, such as an organ, a symptom or an illness.`}</p>
      <ul>${r.slice(0, shown).map(it => `<li><a href="${esc(href(it.page, it.link))}"><b>${mark(it.title, q)}</b><span class="hs-where">${TYPE[it.type][0]}${it.type === "page" ? "" : ` · ${esc(it.page[1])}`}</span>${it.text ? `<span class="hs-sub">${esc(it.text)}</span>` : ""}</a></li>`).join("")}</ul>
      ${n > shown ? `<button type="button" class="hs-more">Show all ${n}</button>` : ""}`;
  }

  /* ---------- for AI agents: ?q=<words>, and a function ---------- */
  window.HPSearch = {
    open: q => open(String(q || "")),
    find: (q, n = 10) => load().then(() => search(String(q)).slice(0, n).map(it => ({ title: it.title, type: TYPE[it.type][0], page: it.page[1], text: it.text, url: new URL(href(it.page, it.link), location.href).href })))
  };
  const asked = new URLSearchParams(location.search).get("q");
  if (asked) open(asked.slice(0, 200));

  /* ---------- ?part=<id> and ?hands=<file>, once the page is drawn ---------- */
  function arrive(){
    const u = new URLSearchParams(location.search), part = u.get("part"), hands = u.get("hands"), O = window.OrganPage;
    if (hands && /^(skin|brain)\/[a-z]+\.html(#[a-z]+)?$/.test(hands)){
      const b = $("#expOpen button"); if (!b) return;
      b.click(); const f = $("dialog.exp-dlg iframe"); if (f) f.src = `${ROOT}experiments/${hands}`;
    } else if (part && O && O.select){
      const n = $$("[data-section] [data-part]").find(x => x.dataset.part === part), sec = n ? n.closest("[data-section]") : $("[data-section]"); if (!sec) return;
      O.select(sec.id, part);
      const box = $("[data-inspector]", sec) || sec;
      if (window.HPCalm) HPCalm.reveal(box);
      requestAnimationFrame(() => box.scrollIntoView({ block: "center" }));
    }
  }
  const later = () => setTimeout(arrive, 300);
  document.readyState === "complete" ? later() : addEventListener("load", later);
})();
