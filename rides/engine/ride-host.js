/* A ride shown inside a page of the site. The page frames the ride and passes its wishes in the frame's name:
   { ride: 1, title, intro: the words before the ride starts, texts: { stop: [name, text] }, start: stop, still,
   show: [stops the page has a figure for], note: a sentence after the introduction }. All but ride can be left out: the ride's own words stay.
   The ride answers with messages: { ride: "ready" | "close" } and { ride: "show", stop }. On its own page this does nothing. */
const RideHost = (() => {
  let ask = null; try { const o = JSON.parse(window.name); if (o && o.ride === 1 && parent !== window) ask = o; } catch(e){}
  if (!ask) return null;
  const tell = m => parent.postMessage(m, "*");
  document.documentElement.classList.add("ride-hosted");
  /* the site's own letters */
  const font = document.createElement("link"); font.rel = "stylesheet"; font.href = "https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,300..600;1,7..72,400&family=Schibsted+Grotesk:wght@400;500;600&display=swap"; document.head.append(font);
  for (const [q, own] of [["h1", ask.title], ["h1 + p", ask.intro]]) if (own) document.querySelector(q).textContent = String(own);
  if (ask.note) document.querySelector("h1 + p").append(" " + ask.note);
  addEventListener("keydown", e => { if (e.key === "Escape") tell({ ride: "close" }); });
  return {
    still: !!ask.still,
    /* the page's own words, at the reader's level */
    texts(own){ for (const id in own) if (Array.isArray(ask.texts?.[id])) own[id] = ask.texts[id].map(String); return own; },
    close(){ tell({ ride: "close" }); },
    ready(ride, trip){
      const b = document.createElement("button"), at = () => trip.stops[ride.stop]?.id; b.type = "button"; b.className = "ride-show"; b.textContent = "Show in the figure"; b.onclick = () => tell({ ride: "show", stop: at() });
      const sync = () => { b.hidden = !(ask.show || []).includes(at()); };
      document.querySelector(".ride-card").append(b); new MutationObserver(sync).observe(document.querySelector(".ride-where"), { childList: true });
      const i = trip.stops.findIndex(s => s.id === ask.start); if (i > 0){ ride.go(i); ride.intro(true); } sync(); tell({ ride: "ready" });
    }
  };
})();
