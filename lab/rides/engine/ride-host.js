/* A ride shown inside a page of the site. The page frames the ride and passes its wishes in the frame's name:
   { ride: 1, texts: { stop: [name, text] }, start: stop, still, show: [stops the page has a figure for],
   room: the height in pixels to leave for the controls and the card }.
   The ride answers with messages: { ride: "ready" | "close" }, { ride: "show", stop } and { ride: "intro", on }, which
   shows or hides the words below the page's title. The page answers that one with { more: the height in pixels this
   frees }, and the picture takes it, so the controls stay where they are. On its own page this does nothing. */
const RideHost = (() => {
  let ask = null; try { const o = JSON.parse(window.name); if (o && o.ride === 1 && parent !== window) ask = o; } catch(e){}
  if (!ask) return null;
  const tell = m => parent.postMessage(m, "*");
  document.documentElement.classList.add("ride-hosted");
  /* the site's own letters */
  const font = document.createElement("link"); font.rel = "stylesheet"; font.href = "https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,300..600;1,7..72,400&family=Schibsted+Grotesk:wght@400;500;600&display=swap"; document.head.append(font);
  /* the picture leaves room for the controls and the card */
  for (const id of ["inside", "outside"]) document.getElementById(id).setAttribute("height", Math.round(Math.max(300, Math.min(560, innerHeight - (ask.room || 312)))));
  addEventListener("keydown", e => { if (e.key === "Escape") tell({ ride: "close" }); });
  addEventListener("message", e => {
    if (e.source !== parent || !Number.isFinite(e.data?.more)) return;
    for (const id of ["inside", "outside"]){ const n = document.getElementById(id); n.dataset.more = e.data.more; if (!n.hidden && !n.dataset.fill /* the phone view has all the room */) n.__fit?.(); }
  });
  return {
    still: !!ask.still,
    /* the page's own words, at the reader's level */
    texts(own){ for (const id in own) if (Array.isArray(ask.texts?.[id])) own[id] = ask.texts[id].map(String); return own; },
    close(){ tell({ ride: "close" }); },
    intro(on){ tell({ ride: "intro", on }); },
    ready(ride, trip){
      const b = document.createElement("button"), at = () => trip.stops[ride.stop]?.id; b.type = "button"; b.className = "ride-show"; b.textContent = "Show in the figure"; b.onclick = () => tell({ ride: "show", stop: at() });
      const sync = () => { b.hidden = !(ask.show || []).includes(at()); };
      document.querySelector(".ride-card").append(b); new MutationObserver(sync).observe(document.querySelector(".ride-where"), { childList: true });
      const i = trip.stops.findIndex(s => s.id === ask.start); if (i > 0){ ride.go(i); ride.intro(true); } sync(); tell({ ride: "ready" });
    }
  };
})();
