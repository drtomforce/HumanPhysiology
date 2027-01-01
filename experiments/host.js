/* The bar of an experiment, and its talk with the page that shows it in a frame. The page passes its wishes in the frame's name:
   { experiment: 1, page: "skin", still, level }. The experiment answers with { experiment: "ready" | "close" } and
   { experiment: "goto", section }. Opened on its own, an experiment links back to its organ instead. Loaded before the models. */
(() => {
  let ask = null; try { const o = JSON.parse(window.name); if (o && o.experiment === 1 && parent !== window) ask = o; } catch(e){}
  const bar = document.querySelector(".exp-bar"), [organ, name] = { brain: ["brain", "Brain"], larynx: ["throat", "Throat"] }[location.pathname.split("/").at(-2)] || ["skin", "Skin"], tell = m => parent.postMessage(m, "*");
  if (!ask){ bar.insertAdjacentHTML("beforeend", `<a class="exp-close" href="../../organs/${organ}.html">← ${name}</a>`); return; }

  document.documentElement.classList.add("exp-hosted");
  /* the site's own letters */
  const font = document.createElement("link"); font.rel = "stylesheet"; font.href = "https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,300..600;1,7..72,400&family=Schibsted+Grotesk:wght@400;500;600&display=swap"; document.head.append(font);
  /* the site's own Reduce motion counts as the system's */
  if (ask.still){
    const media = window.matchMedia.bind(window);
    window.matchMedia = q => /prefers-reduced-motion/.test(q) ? { matches: true, media: q, addEventListener(){}, removeEventListener(){} } : media(q);
  }
  /* start from what the reader has set on the page: once each time an experiment opens. Its own Reset goes back to the usual start */
  if (ask.us) document.documentElement.dataset.units = "us";
  const match = () => {
    document.querySelector(".exp-set")?.remove();
    const set = ask.set?.[document.getElementById("experimentMenu").value]; if (!set) return;
    for (const [at, value] of set){
      const e = document.querySelector(at); if (!e) continue;
      if (value === undefined) e.click(); else { e.value = value; for (const type of ["input", "change"]) e.dispatchEvent(new Event(type, { bubbles: true })); }
    }
    document.querySelector("h1").insertAdjacentHTML("afterend", `<p class="exp-set">Starts with your settings from the ${organ} page.</p>`);
  };
  /* Go deeper is open from the start for a reader at College or PhD / MD, until they close it */
  let deep = /college|phd/.test(ask.level);
  const deepen = () => { for (const d of document.querySelectorAll(".deeper")) d.open = deep; }, start = () => { match(); deepen(); };
  addEventListener("toggle", e => { if (e.target.matches?.(".deeper")) deep = e.target.open; }, true);
  addEventListener("load", start); addEventListener("hashchange", () => setTimeout(start));
  addEventListener("click", e => { if (/reset$/i.test(e.target.id)){ document.querySelector(".exp-set")?.remove(); deepen(); } });
  const close = document.createElement("button"); close.type = "button"; close.className = "exp-close"; close.setAttribute("aria-label", "Close");
  close.innerHTML = `<svg width="14" height="14" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 1l8 8M9 1L1 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;
  close.onclick = () => tell({ experiment: "close" }); bar.append(close);
  addEventListener("keydown", e => { if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]")) tell({ experiment: "close" }); });
  /* never a page of the site inside the frame: a section of the page behind it, the whole window, or a new tab for other sites */
  addEventListener("click", e => {
    const a = e.target.closest?.("a[href]"); if (!a) return;
    const to = new URL(a.href), page = to.pathname.match(/\/(?:organs|explore)\/(\w+)\.html$/)?.[1];
    if (page && page === ask.page && !to.searchParams.has("scenario")){ e.preventDefault(); tell({ experiment: "goto", section: to.hash.slice(1) }); }
    else if (page) a.target = "_top";
    else if (to.origin !== location.origin){ a.target = "_blank"; a.rel = "noopener"; }
  }, true);
  addEventListener("load", () => tell({ experiment: "ready" }));
})();
