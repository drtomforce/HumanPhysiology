/* What only the voice experiments need besides host.js, written by hand. Loaded at the end of both of their pages: the simulator, and
   the studio with its three activities, which follow the address. */
(() => {
  const hosted = document.documentElement.classList.contains("exp-hosted"), menu = document.getElementById("experimentMenu"), studio = /studio\.html$/.test(location.pathname);
  const show = () => { menu.value = studio ? location.hash.slice(1) || "airflow" : "voice"; document.getElementById("position").textContent = `${menu.selectedIndex + 1} / ${menu.length}`; };
  const go = i => {
    const to = menu.options[(i + menu.length) % menu.length].value;
    if (studio && to !== "voice") location.hash = to; else location[hosted ? "replace" : "assign"](to === "voice" ? "voice.html" : `studio.html#${to}`);
  };
  menu.onchange = () => go(menu.selectedIndex);
  document.getElementById("prev").onclick = () => go(menu.selectedIndex - 1); document.getElementById("next").onclick = () => go(menu.selectedIndex + 1);
  addEventListener("hashchange", show); addEventListener("pageshow", show); show();
})();
