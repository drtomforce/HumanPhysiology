/* Checks the tap-to-enlarge prototype on a phone and a desktop: node lab/stories/check.mjs [folder for screenshots] */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join, extname, normalize } from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url);
const { chromium } = require(require.resolve("playwright", { paths: [homedir() + "/GitHubRepos", ...require.resolve.paths("playwright"), join(execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim(), "..")] }));
const ROOT = fileURLToPath(new URL("../../", import.meta.url)), shots = process.argv[2];
const TYPE = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json" };
const server = createServer(async (q, r) => {
  try { let p = normalize(decodeURIComponent(new URL(q.url, "http://x").pathname)); if (p.endsWith("/")) p += "index.html";
    const b = await readFile(join(ROOT, p)); r.writeHead(200, { "content-type": TYPE[extname(p)] || "application/octet-stream" }); r.end(b); }
  catch { r.writeHead(404); r.end(); }
});
await new Promise(ok => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}/lab/stories/`, browser = await chromium.launch();
const fails = [];
async function run(fig, id, phone, reduced){
  const name = `${fig} ${phone ? "phone" : "desktop"}${reduced ? " reduced motion" : ""}`, ok = (c, m) => { if (!c) fails.push(`${name}: ${m}`); };
  const ctx = await browser.newContext({ locale: "en-GB", reducedMotion: reduced ? "reduce" : "no-preference", ...(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 800 } }) });
  const page = await ctx.newPage(), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto(`${base}?fig=${fig}`);
  const f = page.frameLocator("#page"), svg = f.locator("#" + id), bar = f.locator(".lab-zoom");
  await bar.waitFor({ state: "attached" });
  await svg.scrollIntoViewIfNeeded(); await page.waitForTimeout(600);
  const vb = () => svg.getAttribute("viewBox"), whole = await vb();
  const tap = async part => { const l = svg.locator(`[data-part="${part}"]`).first(); phone ? await l.tap() : await l.click(); await page.waitForTimeout(900); };
  const parts = await svg.locator("[data-part]").evaluateAll(a => a.map(g => g.dataset.part));
  if (!phone){
    await tap(parts[1]); ok(await vb() === whole, "a desktop click must not enlarge"); ok(!await bar.isVisible(), "no bar on a desktop");
  } else {
    let min = 99, hidden = [];
    for (const [i, p] of parts.entries()){
      if (i === 0) await tap(p); else { await bar.getByLabel("Next panel").tap(); await page.waitForTimeout(900); }
      const m = await svg.evaluate((s, p) => {
        const g = s.querySelector(`[data-part="${p}"]`), S = s.getBoundingClientRect(), insp = s.closest("[data-section]").querySelector("[data-inspector] .prose");
        const t = [...g.querySelectorAll("text")].filter(x => x.textContent), r = t.map(x => x.getBoundingClientRect());
        return { sel: g.classList.contains("is-sel"), font: Math.min(...t.map(x => parseFloat(getComputedStyle(x).fontSize) * x.getScreenCTM().a)), cut: r.some(b => b.left < S.left - 1 || b.right > S.right + 1 || b.top < S.top - 1 || b.bottom > S.bottom + 1), insp: insp ? insp.getBoundingClientRect().top : 1e9, vh: innerHeight, covered: !s.contains(document.elementFromPoint(S.left + S.width / 2, S.top + 8)) };
      }, p);
      min = Math.min(min, m.font);
      ok(m.sel, `${p} is not the selected part`); ok(!m.cut, `${p}: text cut off`); ok(!m.covered, `${p}: the top is covered`); if (!(m.insp < m.vh)) hidden.push(p);
      ok(await vb() !== whole, `${p} not enlarged`);
      if (shots && !reduced && i < 3) await page.screenshot({ path: join(shots, `${fig}-${p}.png`) });
    }
    ok(min >= 11, `smallest label ${min.toFixed(1)} px`); ok(!hidden.length, `text starts below the screen: ${hidden}`);
    await bar.getByText("Whole figure").tap(); await page.waitForTimeout(500);
    ok(await vb() === whole, "Whole figure does not restore the view");
    await tap(parts[1]); await page.keyboard.press("Escape"); await page.waitForTimeout(500);
    await page.getByText("As it is").tap(); await tap(parts[2]);
    ok(await vb() === whole, "As it is must not enlarge"); ok(!await bar.isVisible(), "no bar in As it is");
    console.log(`${name}: ${parts.length} panels, smallest label ${min.toFixed(1)} px`);
  }
  ok(!errors.length, errors.join("; "));
  await ctx.close();
}
await Promise.all([["obesity", "obFig"], ["exercise", "mapFig"]].flatMap(([a, b]) => [run(a, b, true), run(a, b, true, true), run(a, b, false)]));
await browser.close(); server.close();
console.log(fails.length ? "FAILED\n  " + fails.join("\n  ") : "All passed"); process.exitCode = fails.length ? 1 : 0;
