#!/usr/bin/env node
/* Headless check of the shock page (Playwright + Chromium):
     node tests/shock-check.mjs
   In light and dark mode it checks that:
     - the healthy reference is the textbook circulation: cardiac output 5 L/min at a right atrial
       pressure of 2 mmHg, mean pressure 93 mmHg, heart rate 70, oxygen delivery about 1000 mL/min
       (consumption 250), lactate 1 mmol/L, and nothing moves over six hours;
     - bleeding: a loss of 1.5 L (30%) leaves the pressure held by compensation (above 65 mmHg) with the
       output down by a third or more, a fast pulse and a low central venous pressure; 2.5 L drives the
       lactate past 4 mmol/L; with the baroreflex cut the same bleed is far worse, and with 10% the pulse
       barely rises; the haemoglobin does not fall at the start and falls once the vessels refill; red cells
       restore the pressure and the haemoglobin, saline restores the pressure and dilutes the haemoglobin;
     - a failing pump: the central venous pressure rises and the output falls; a litre of saline raises the
       venous pressure further and does not raise the output; dobutamine raises the output;
     - sepsis: the resistance falls, the output holds early, and the pressure and lactate worsen over hours
       without treatment; fluid and noradrenaline hold the pressure;
     - anaphylaxis: the pressure falls within minutes, the haemoglobin rises (plasma leaks), the venous
       pressure falls, and adrenaline given early does better than adrenaline given late;
     - the four kinds side by side differ in the way the textbooks say (central venous pressure high only
       in the failing pump; resistance low only in sepsis and anaphylaxis);
     - the figure's parts open the inspector; each control registers exactly one change; every scenario applies,
       and "Reset all" returns to healthy; the reading levels and parts of the day switch without errors;
   and that the page raises no console errors. It serves the repository on a local port itself. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const b = await chromium.launch();
let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
const near = (a, x, tol) => Math.abs(a - x) <= tol;
const f = x => Math.round(x * 10) / 10;

for (const scheme of ["light", "dark"]){
  console.log(`— ${scheme} mode`);
  const pg = await b.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  const errs = []; pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (m.type() === "error" && !/fonts\.g|ERR_|net::/.test(m.text())) errs.push(m.text()); });
  await pg.goto(`${base}explore/shock.html?level=college`);
  await pg.waitForTimeout(1000);
  /* run the model on any settings, in the page */
  const sim = (o, t = null) => pg.evaluate(([o, t]) => { const r = __shock.run({ ...__shock.DEFAULTS, ...o }); return t == null ? r : r[t]; }, [o, t]);
  const max = (r, k) => Math.max(...r.map(x => x[k])), min = (r, k) => Math.min(...r.map(x => x[k]));
  const items = () => pg.$$eval(".alt-go", n => n.length);

  /* the healthy reference */
  const h = await sim({});
  ok(near(h[0].co, 5, .1) && near(h[0].rap, 2, .1) && near(h[0].map, 93, 1) && near(h[0].hr, 70, 1), `healthy: CO ${f(h[0].co)} L/min, RAP ${f(h[0].rap)}, MAP ${f(h[0].map)}, HR ${f(h[0].hr)}`);
  ok(near(h[0].DO2, 1000, 60) && near(h[0].L, 1, .05) && near(h[0].Hb, 150, 1), `healthy: DO₂ ${Math.round(h[0].DO2)} mL/min, lactate ${f(h[0].L)}, Hb ${Math.round(h[0].Hb)}`);
  ok(near(h[360].map, h[0].map, .5) && near(h[360].L, 1, .05), "healthy: nothing moves over six hours");

  /* bleeding */
  const b15 = await sim({ type: "bleed", sev: 60, tstart: 999 });
  ok(b15[30].map > 65 && b15[30].co < 3.8 && b15[30].hr > 90 && b15[30].rap < 1, `1.5 L bleed: MAP ${f(b15[30].map)} held, CO ${f(b15[30].co)} down, HR ${Math.round(b15[30].hr)}, CVP ${f(b15[30].rap)} low`);
  ok(near(b15[16].Hb, 150, 3) && b15[360].Hb < 125, `haemoglobin at 16 min ${Math.round(b15[16].Hb)} (unchanged), at 6 h ${Math.round(b15[360].Hb)} (refilled and diluted)`);
  const b25 = await sim({ type: "bleed", sev: 100, tstart: 999 });
  ok(max(b25, "L") > 4 && min(b25, "map") < 70, `2.5 L bleed: lactate to ${f(max(b25, "L"))}, MAP down to ${Math.round(min(b25, "map"))}`);
  const nb = await sim({ type: "bleed", sev: 60, reflex: 0, tstart: 999 }), bb = await sim({ type: "bleed", sev: 60, reflex: 10, tstart: 999 });
  ok(nb[60].map < b15[60].map - 20 && max(nb, "L") > 3, `no baroreflex: MAP ${Math.round(nb[60].map)} against ${Math.round(b15[60].map)}, lactate ${f(max(nb, "L"))}`);
  ok(bb[30].hr < 85 && bb[30].map < b15[30].map && bb[30].co < b15[30].co, `10% reflex: pulse only ${Math.round(bb[30].hr)}, MAP ${Math.round(bb[30].map)} below ${Math.round(b15[30].map)}`);
  const bs = await sim({ type: "bleed", sev: 80, fluid: 1000 }), bk = await sim({ type: "bleed", sev: 80, blood: 3, tstart: 30 }), b0 = await sim({ type: "bleed", sev: 80, tstart: 999 });
  ok(bs[90].map > b0[90].map + 8 && bs[90].Hb < b0[90].Hb - 15, `saline: MAP ${Math.round(bs[90].map)} against ${Math.round(b0[90].map)} but Hb ${Math.round(bs[90].Hb)} against ${Math.round(b0[90].Hb)}`);
  ok(bk[90].map > b0[90].map + 8 && bk[90].Hb > bs[90].Hb + 15, `red cells: MAP ${Math.round(bk[90].map)}, Hb ${Math.round(bk[90].Hb)} (above saline's ${Math.round(bs[90].Hb)})`);
  const b4 = await sim({ type: "bleed", sev: 80, fluid: 4000 });
  ok(b4[120].map < 125 && b4[120].rap > 3, `4 L of saline overshoots the venous pressure (${f(b4[120].rap)}) without a runaway pressure (${Math.round(b4[120].map)})`);

  /* a failing pump */
  const c0 = await sim({ type: "cardio", sev: 80, tstart: 999 }), cf = await sim({ type: "cardio", sev: 80, fluid: 1000 }), cd = await sim({ type: "cardio", sev: 80, ino: 5 });
  ok(c0[30].rap > 4 && c0[30].co < 3.6 && c0[30].svr > 20, `failing pump: CVP ${f(c0[30].rap)} up, CO ${f(c0[30].co)} down, resistance ${f(c0[30].svr)} up`);
  ok(max(cf, "rap") > max(c0, "rap") + 1 && cf[360].co < c0[360].co + .3 && cf[360].L > 2, `a litre of saline: CVP ${f(max(cf, "rap"))} (from ${f(max(c0, "rap"))}), CO at 6 h ${f(cf[360].co)}, lactate ${f(cf[360].L)}`);
  ok(cd[120].co > c0[120].co + .3, `dobutamine raises the output (${f(cd[120].co)} against ${f(c0[120].co)})`);

  /* sepsis */
  const s0 = await sim({ type: "septic", sev: 70, tstart: 999 }), st = await sim({ type: "septic", sev: 70, fluid: 1500, nora: .1 });
  ok(s0[120].svr < 16 && s0[30].co > 4.5 && s0[360].map < 65 && s0[360].L > 2, `sepsis: resistance ${f(s0[120].svr)} at 2 h, output held ${f(s0[30].co)}, then MAP ${Math.round(s0[360].map)} and lactate ${f(s0[360].L)} by 6 h`);
  ok(st[360].map > s0[360].map + 10, `fluid and noradrenaline hold the pressure (${Math.round(st[360].map)} against ${Math.round(s0[360].map)})`);

  /* anaphylaxis */
  const a0 = await sim({ type: "ana", sev: 70, tstart: 999 }), a1 = await sim({ type: "ana", sev: 70, adr: 2, tstart: 5 }), a2 = await sim({ type: "ana", sev: 70, adr: 2, tstart: 60 });
  ok(a0[5].map < 65 && a0[30].Hb > 165 && a0[30].rap < 1, `anaphylaxis: MAP ${Math.round(a0[5].map)} at 5 min, Hb ${Math.round(a0[30].Hb)} up, CVP ${f(a0[30].rap)} low`);
  ok(a1[30].map > a0[30].map + 5 && a1[30].map > a2[30].map, `early adrenaline: MAP ${Math.round(a1[30].map)} at 30 min against ${Math.round(a0[30].map)} untreated and ${Math.round(a2[30].map)} when late`);

  /* the four side by side */
  const E = await pg.evaluate(() => Object.fromEntries(Object.entries(__shock.Sim.four).map(([k, r]) => [k, __extremes(r)])));
  ok(E.cardio.rapHi > 3 && E.bleed.rapHi < 2.1 && E.septic.rapHi < 2.1 && E.ana.rapHi < 2.1, `central venous pressure is raised only in the failing pump (${f(E.cardio.rapHi)} against ${f(E.bleed.rapHi)}, ${f(E.septic.rapHi)}, ${f(E.ana.rapHi)})`);
  ok(E.septic.svrLo < E.bleed.svrLo - 2 && E.ana.svrLo < E.bleed.svrLo - 2 && E.septic.svrLo < E.cardio.svrLo - 2, `resistance falls lowest in sepsis (${f(E.septic.svrLo)}) and anaphylaxis (${f(E.ana.svrLo)}), not in a bleed (${f(E.bleed.svrLo)}) or a failing pump (${f(E.cardio.svrLo)})`);
  ok(E.bleed.skin === "cold, pale" && E.ana.skin === "warm, flushed" && E.ana.hbHi > E.bleed.hbHi + 15 && E.bleed.hbLo < 135, `skin and haemoglobin: bleed ${E.bleed.skin}, Hb ${Math.round(E.bleed.hbLo)}; anaphylaxis ${E.ana.skin}, Hb up to ${Math.round(E.ana.hbHi)}`);

  /* the figure and the controls */
  const parts = await pg.$$eval("#shockFig [data-part]", ns => [...new Set(ns.map(n => n.dataset.part))]);
  ok(["heart", "arterioles", "tissues", "veins", "blood"].every(p => parts.includes(p)), `the figure draws ${parts.join(", ")}`);
  for (const p of parts){ await pg.evaluate(p => OrganPage.select("fail", p), p); await pg.waitForTimeout(40); const t = await pg.$eval("#fail [data-inspector]", n => n.innerText); if (t.length < 40) ok(false, `inspector empty for ${p}`); }
  const setRange = (sel, v) => pg.$eval(sel, (n, v) => { n.value = v; n.dispatchEvent(new Event("input", { bubbles: true })); }, v);
  ok(await items() === 0, "starts healthy with no changes");
  await pg.click('#sType [data-v="bleed"]'); await pg.waitForTimeout(150);
  ok(await items() === 1, `choosing a shock is one change (${await items()})`);
  const n0 = await items();
  for (const [id, v] of [["sl-sev", 80], ["sl-reflex", 50], ["sl-tstart", 30], ["sl-fluid", 1000], ["sl-blood", 2], ["sl-nora", .1], ["sl-ino", 5], ["sl-adr", 2]]){ await setRange("#" + id, v); await pg.waitForTimeout(80); }
  ok(await items() === 9, `each control is one change (${await items()})`);
  const txt30 = await pg.evaluate(() => document.querySelector('[data-ro="map30"]').innerText);
  ok(/\d/.test(txt30), `readouts fill (${txt30.replace(/\n/g, " ")})`);
  await pg.click("[data-alt-reset]"); await pg.waitForTimeout(300);
  ok(await items() === 0 && await pg.evaluate(() => __shock.P.type === "none" && __shock.P.fluid === 0), "Reset all returns to healthy");

  /* every scenario applies and resets */
  const scen = await pg.evaluate(() => OrganPage.get("alter.scenarios").map(s => s.id));
  for (const id of scen){
    await pg.goto(`${base}explore/shock.html?scenario=${id}`); await pg.waitForTimeout(600);
    const n = await items(); const kind = await pg.evaluate(() => __shock.P.type);
    ok(n >= 2 && kind !== "none", `scenario ${id} applies (${n} changes, ${kind})`);
    await pg.click("[data-alt-reset]"); await pg.waitForTimeout(150);
    ok(await items() === 0, `scenario ${id} resets`);
  }

  /* levels and phases */
  await pg.goto(`${base}explore/shock.html?type=septic&sev=70`); await pg.waitForTimeout(600);
  for (const l of ["ms", "hs", "college", "phd"]) { await pg.evaluate(l => OrganPage.set({ level: l }), l); await pg.waitForTimeout(80); }
  for (const p of ["sleep", "meal", "exercise", "rest"]) { await pg.click(`[data-controls] [data-v="${p}"]`); await pg.waitForTimeout(120); }
  const txt = await pg.evaluate(() => document.querySelector("main").innerText);
  ok(!/undefined|\[object|\{\w+\}/.test(txt.replace(/\?live=<system>/g, "")), "no unfilled text at any level");
  ok(!errs.length, `no console errors${errs.length ? ": " + errs.join(" | ") : ""}`);
  await pg.close();
}
await b.close(); server.close();
console.log(fails ? `\n${fails} check(s) failed` : "\nAll shock checks pass.");
process.exit(fails ? 1 : 0);
