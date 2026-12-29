/* What only the skin experiments need besides host.js, written by hand. Loaded at the end of each of their pages. */
(() => {
  const hosted = document.documentElement.classList.contains("exp-hosted"), menu = document.getElementById("experimentMenu"), here = menu.selectedIndex;
  /* a page for each experiment */
  const go = i => location[hosted ? "replace" : "assign"](menu.options[(i + menu.length) % menu.length].value + ".html");
  menu.onchange = () => go(menu.selectedIndex);
  document.getElementById("prev").onclick = () => go(here - 1); document.getElementById("next").onclick = () => go(here + 1);
  if (location.hash) document.querySelector(`[data-care="${location.hash.slice(1)}"]`)?.click();   /* a link to one part of it */
  addEventListener("pageshow", () => { menu.selectedIndex = here; });   /* a browser can restore the reader's choice on Back */
  /* one menu in place of the row of view buttons, which it presses. The row ends with Spin; what follows it stays */
  const spin = [...document.querySelectorAll("button")].find(b => b.textContent === "Spin"), row = spin.parentElement, all = [...row.children], views = all.slice(0, all.indexOf(spin) + 1);
  const pick = document.createElement("select"); pick.className = "exp-view"; pick.setAttribute("aria-label", row.getAttribute("aria-label") || "View");
  pick.innerHTML = `<option value="">View</option>` + views.map((b, i) => `<option value="${i}">${b === spin ? "Turn slowly" : b.textContent}</option>`).join("");
  pick.onchange = () => { const b = views[pick.value]; if (b && !(b === spin && b.getAttribute("aria-pressed") === "true")) b.click(); pick.value = ""; };
  const still = () => { pick.lastElementChild.disabled = spin.disabled; }; still(); pick.onfocus = still;
  for (const b of views) b.hidden = true; row.prepend(pick);
})();
