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
       without treatment; fluid and noradrenaline hold the pressure; antibiotics treat the cause (the
       infection's drive falls, the pressure recovers) and do better early than late; a leak from the
       bowel that is not drained stalls, and draining it as well does better; vasopressin raises the pressure at
       once and slows the pulse, doing more than raising noradrenaline to 0.5, hydrocortisone works over hours,
       both together do best, and neither acts before treatment starts or outside sepsis;
     - noradrenaline titrated to a target: none is given while the pressure is above it or before treatment starts;
       in severe sepsis the pressure is held near the target while the dose climbs to the ceiling, and vasopressin
       or hydrocortisone spares a good part of it; in a bleed the target is met but the output and lactate are
       hardly better than with nothing, and the pulse slows; the choice and the target are one change each;
     - anaphylaxis: the pressure falls within minutes, the haemoglobin rises (plasma leaks), the venous
       pressure falls, and adrenaline given early does better than adrenaline given late;
     - obstruction: tamponade and a tension pneumothorax raise the central venous pressure and lower the output
       with a healthy heart muscle, fluid buys time and relieving the pressure restores the circulation within
       minutes; a pulmonary embolism lowers the oxygen saturation too, and a clot-dissolving drug helps over hours;
     - a bleed that goes on: it bleeds faster at a higher pressure, a slow one decompensates over hours,
       stopping it lets refill recover, and saline before it is stopped adds to the loss and dilutes the blood;
     - a passive leg raise (300 mL into the stressed volume) raises a healthy output by about 10%, a bled
       person's by far more (fluid responsive) and a failing pump's by less than 10% while its venous pressure
       rises more; it does not change the run; its toggle and minute are one change each, in their own section;
     - the five kinds side by side differ in the way the textbooks say (central venous pressure high only
       in the failing pump and the obstruction; resistance low only in sepsis and anaphylaxis);
     - the figure's parts open the inspector; each control registers exactly one change; every scenario applies,
       and "Reset all" returns to healthy; the reading levels and parts of the day switch without errors;
   and that the page raises no console errors. It serves the repository on a local port itself. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { fullView } from "./full-view.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
process.env.LANG = "en_GB.UTF-8";   /* the browser in the site's own setting: an en-US one would show US units (UNITS JS) */
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { const body = await readFile(join(root, path || "index.html")); res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;
const b = fullView(await chromium.launch());   /* the whole page: Full, welcome seen */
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
  const B = { type: "septic", sev: 90, fluid: 1500, nora: .1 };
  const sa = await sim({ ...B, abx: 60 }), sl = await sim({ ...B, abx: 180 }), sn = await sim(B);
  ok(sn[360].K === 1 && sa[59].K === 1 && sa[360].K < .5 && sa[360].map > sn[360].map + 10 && sa[360].L < sn[360].L, `antibiotics at 1 h: drive ${f(sa[360].K)} at 6 h, MAP ${Math.round(sa[360].map)} against ${Math.round(sn[360].map)} without, lactate ${f(sa[360].L)} against ${f(sn[360].L)}`);
  ok(min(sa, "map") > min(sl, "map") + 3 && sa[360].L < sl[360].L && sa[360].map > sl[360].map, `early beats late: lowest MAP ${Math.round(min(sa, "map"))} at 1 h against ${Math.round(min(sl, "map"))} at 3 h`);
  const su = await sim({ ...B, src: "abdo", abx: 60 }), sd = await sim({ ...B, src: "abdo", abx: 60, drain: 120 }), sp = await sim({ ...B, src: "abdo", abx: 60, tstart: 999, fluid: 0, nora: 0 });
  ok(su[360].K > .7 && sd[360].K < .55 && sd[360].map > su[360].map + 5 && su[360].map < sa[360].map - 5, `a bowel leak not drained stalls (drive ${f(su[360].K)}, MAP ${Math.round(su[360].map)}); drained at 2 h, drive ${f(sd[360].K)}, MAP ${Math.round(sd[360].map)}`);
  ok(sp[360].K > .7 && (await sim({ type: "septic", sev: 90, src: "abdo", drain: 60 }))[360].K > .7, "antibiotics or draining alone each leave a bowel leak's drive high");
  const sx = await sim({ type: "bleed", sev: 60, abx: 0, tstart: 999 }), sy = await sim({ type: "bleed", sev: 60, tstart: 999 });
  ok(sx[360].map === sy[360].map, "antibiotics change nothing outside sepsis");
  /* vasopressin and hydrocortisone on top of noradrenaline */
  const R = { type: "septic", sev: 100, fluid: 2000, nora: .3 };
  const r0 = await sim(R), rv = await sim({ ...R, avp: 1 }), rh = await sim({ ...R, hc: 1 }), rb = await sim({ ...R, avp: 1, hc: 1 }), rm = await sim({ ...R, nora: .5 });
  ok(min(rv, "map") > min(r0, "map") + 8 && rv[120].hr < r0[120].hr - 5 && rv[59].map === r0[59].map, `vasopressin raises the lowest MAP (${Math.round(min(rv, "map"))} against ${Math.round(min(r0, "map"))}) and slows the pulse at 2 h (${Math.round(rv[120].hr)} against ${Math.round(r0[120].hr)}), from the start of treatment`);
  ok(rv[360].map > rm[360].map + 5, `vasopressin does more than raising noradrenaline to 0.5 (${Math.round(rv[360].map)} against ${Math.round(rm[360].map)} mmHg at 6 h)`);
  ok(rh[70].map - r0[70].map < 2 && rh[360].map > r0[360].map + 8 && rh[360].hcE > .9, `hydrocortisone works over hours: +${f(rh[70].map - r0[70].map)} mmHg at 10 min, +${f(rh[360].map - r0[360].map)} at 6 h`);
  ok(min(rb, "map") > Math.max(min(rv, "map"), min(rh, "map")), `both together do best (lowest MAP ${Math.round(min(rb, "map"))})`);
  const ra = await sim({ ...R, avp: 1, hc: 1, tstart: 999 });
  ok(ra[360].map === (await sim({ ...R, tstart: 999 }))[360].map && (await sim({ type: "bleed", sev: 60, avp: 1, hc: 1 }))[360].map === (await sim({ type: "bleed", sev: 60 }))[360].map, "vasopressin and hydrocortisone wait for the treatment's start and change nothing outside sepsis");

  /* noradrenaline titrated to a target pressure */
  const nh = await sim({ titr: 1 }), NT = { type: "septic", sev: 100, fluid: 2000, titr: 1 };
  ok(max(nh, "nset") === 0 && nh[360].map === h[360].map, "titrated in health: no noradrenaline is needed");
  const nr = await sim(NT), nv = await sim({ ...NT, avp: 1 }), nhc = await sim({ ...NT, hc: 1 }), n80 = await sim({ ...NT, target: 80 });
  ok(max(nr.slice(0, 60), "nset") === 0 && nr.slice(120, 241).every(x => x.map > 60 && x.map < 72), `severe sepsis, titrated to 65: none before treatment starts, MAP ${Math.round(min(nr.slice(120, 241), "map"))}–${Math.round(max(nr.slice(120, 241), "map"))} from 2 to 4 h`);
  ok(nr[180].nset < nr[300].nset && max(nr, "nset") >= .99 && nr[360].map < 60, `the dose climbs (${nr[180].nset.toFixed(2)} at 3 h, ${nr[300].nset.toFixed(2)} at 5 h) to the ceiling, and the pressure sags at 6 h (${Math.round(nr[360].map)}): refractory`);
  ok(nv[360].nset < nr[360].nset - .3 && nhc[360].nset < nr[360].nset - .3, `vasopressin (${nv[360].nset.toFixed(2)}) and hydrocortisone (${nhc[360].nset.toFixed(2)}) spare noradrenaline at 6 h (against ${nr[360].nset.toFixed(2)})`);
  ok(n80[120].nset > nr[120].nset && n80[90].map > nr[90].map + 3, `a target of 80 takes more noradrenaline (${n80[120].nset.toFixed(2)} against ${nr[120].nset.toFixed(2)} at 2 h)`);
  const pb = await sim({ type: "bleed", sev: 100, tstart: 30, titr: 1 }), pu = await sim({ type: "bleed", sev: 100, tstart: 999 }), pk = await sim({ type: "bleed", sev: 100, tstart: 30, blood: 4 });
  ok(min(pb.slice(60), "map") > min(pu.slice(60), "map") + 8 && max(pb, "nset") > .1 && pb[360].hr < pu[360].hr, `a bleed on noradrenaline alone: lowest MAP ${Math.round(min(pb.slice(60), "map"))} against ${Math.round(min(pu.slice(60), "map"))}, and a slower pulse (${Math.round(pb[360].hr)} against ${Math.round(pu[360].hr)})`);
  ok(pb[360].co < pu[360].co + .4 && pb[360].L > pu[360].L - 3 && pk[360].L < 2 && pk[360].co > 4, `…but output ${f(pb[360].co)} against ${f(pu[360].co)} and lactate ${f(pb[360].L)} against ${f(pu[360].L)}; red cells instead: ${f(pk[360].co)} L/min, lactate ${f(pk[360].L)}`);

  /* anaphylaxis */
  const a0 = await sim({ type: "ana", sev: 70, tstart: 999 }), a1 = await sim({ type: "ana", sev: 70, adr: 2, tstart: 5 }), a2 = await sim({ type: "ana", sev: 70, adr: 2, tstart: 60 });
  ok(a0[5].map < 65 && a0[30].Hb > 165 && a0[30].rap < 1, `anaphylaxis: MAP ${Math.round(a0[5].map)} at 5 min, Hb ${Math.round(a0[30].Hb)} up, CVP ${f(a0[30].rap)} low`);
  ok(a1[30].map > a0[30].map + 5 && a1[30].map > a2[30].map, `early adrenaline: MAP ${Math.round(a1[30].map)} at 30 min against ${Math.round(a0[30].map)} untreated and ${Math.round(a2[30].map)} when late`);

  /* obstruction */
  const t0 = await sim({ type: "obstr", cause: "tamp", sev: 70, tstart: 999 }), tf = await sim({ type: "obstr", cause: "tamp", sev: 70, fluid: 1000, tstart: 30 }), tr = await sim({ type: "obstr", cause: "tamp", sev: 70, relieve: 1, tstart: 30 });
  ok(t0[30].rap > 4 && t0[30].co < 3.5 && t0[30].map < 80 && t0[30].c > .99 && near(t0[30].sat, .98, .001), `tamponade: CVP ${f(t0[30].rap)} up, CO ${f(t0[30].co)} down, MAP ${Math.round(t0[30].map)}, heart muscle and saturation untouched`);
  ok(tf[60].co > t0[60].co + .5 && tf[60].rap > t0[60].rap && tf[360].L > 1.5, `fluid buys time in tamponade (CO ${f(tf[60].co)} against ${f(t0[60].co)} at 1 h), but the lactate is still ${f(tf[360].L)} at 6 h`);
  ok(near(tr[50].co, 5, .2) && near(tr[50].rap, 2, .3) && tr[360].L < 1.2, `draining the pericardium at 30 min: CO ${f(tr[50].co)}, CVP ${f(tr[50].rap)} by 50 min, lactate ${f(tr[360].L)} at 6 h`);
  const p0 = await sim({ type: "obstr", cause: "ptx", sev: 70, tstart: 999 }), pr = await sim({ type: "obstr", cause: "ptx", sev: 70, relieve: 1, tstart: 20 });
  ok(p0[30].rap > 4 && p0[30].co < 3.5 && p0[30].sat < .92, `tension pneumothorax: CVP ${f(p0[30].rap)} up, CO ${f(p0[30].co)} down, saturation ${Math.round(p0[30].sat * 100)}%`);
  ok(pr[40].co > 4.8 && pr[40].sat > .97, `decompression at 20 min: CO ${f(pr[40].co)}, saturation ${Math.round(pr[40].sat * 100)}% by 40 min`);
  const e0 = await sim({ type: "obstr", cause: "pe", sev: 90, tstart: 999 }), el = await sim({ type: "obstr", cause: "pe", sev: 90, relieve: 1, tstart: 60 });
  ok(e0[30].rap > 4 && e0[30].co < 3.5 && e0[30].c < .5 && e0[30].sat < .9, `pulmonary embolism: CVP ${f(e0[30].rap)} up, CO ${f(e0[30].co)} down, pump ${f(e0[30].c)}, saturation ${Math.round(e0[30].sat * 100)}%`);
  ok(el[90].co < el[240].co && el[240].co > e0[240].co + .8 && el[240].sat > e0[240].sat + .03 && el[70].co < e0[70].co + .5, `a clot-dissolving drug at 1 h helps over hours, not minutes (CO ${f(el[70].co)} at 70 min, ${f(el[240].co)} at 4 h against ${f(e0[240].co)})`);

  /* a bleed that goes on */
  const g0 = await sim({ type: "bleed", sev: 40, ongo: 5, tstart: 999 }), gs = await sim({ type: "bleed", sev: 40, ongo: 15, stop: 120, tstart: 999 }), gn = await sim({ type: "bleed", sev: 40, ongo: 15, tstart: 999 });
  const gf = await sim({ type: "bleed", sev: 40, ongo: 15, stop: 120, tstart: 30, fluid: 2000 }), gb = await sim({ type: "bleed", sev: 40, ongo: 15, stop: 120, tstart: 30, blood: 4 });
  ok(g0[30].map > 75 && g0[360].map < g0[30].map - 5 && g0[360].L > 3 && g0[360].lost > 2200, `a slow bleed that goes on: MAP ${Math.round(g0[30].map)} at 30 min, ${Math.round(g0[360].map)} at 6 h, lactate ${f(g0[360].L)}, ${f(g0[360].lost / 1000)} L lost`);
  ok(near(g0[100].q / g0[100].map, 5 / 93, 1e-3) && g0[1].q > 30, `it bleeds in proportion to the pressure (${f(g0[100].q)} mL/min at ${Math.round(g0[100].map)} mmHg)`);
  ok(gs[121].q === 0 && gs[360].lost === gs[121].lost && gs[360].map > gn[360].map + 15 && gs[360].L < gn[360].L, `stopped at 2 h: no more loss after it (${f(gs[360].lost / 1000)} L), MAP ${Math.round(gs[360].map)} against ${Math.round(gn[360].map)} never stopped`);
  ok(gf[360].lost > gs[360].lost + 100 && gf[360].Hb < gs[360].Hb - 5 && gf[60].map > gs[60].map, `saline before control: MAP ${Math.round(gf[60].map)} against ${Math.round(gs[60].map)}, but ${f(gf[360].lost / 1000)} L lost against ${f(gs[360].lost / 1000)} and Hb ${Math.round(gf[360].Hb)} against ${Math.round(gs[360].Hb)}`);
  ok(gb[360].Hb > gf[360].Hb + 20 && gb[360].DO2 > gf[360].DO2 + 150, `red cells instead: Hb ${Math.round(gb[360].Hb)} and DO₂ ${Math.round(gb[360].DO2)} against ${Math.round(gf[360].Hb)} and ${Math.round(gf[360].DO2)}`);
  const ge = await sim({ type: "bleed", sev: 60, tstart: 999 });
  ok(ge[360].lost === 1500 && ge[16].q === 0, "with no bleed that goes on, a bleed still stops at 15 min");

  /* the passive leg raise */
  const leg = (o, t) => pg.evaluate(([o, t]) => __shock.legTest(__shock.run({ ...__shock.DEFAULTS, ...o })[t]), [o, t]);
  const lh = await leg({}, 30), lb = await leg({ type: "bleed", sev: 60, tstart: 999 }, 30), lc = await leg({ type: "cardio", sev: 80, tstart: 999 }, 30);
  ok(near(lh.pct, 11, 2) && near(lh.msfp1 - lh.msfp0, 1.4, .05), `leg raise, healthy: output +${f(lh.pct)}% (filling pressure +${f(lh.msfp1 - lh.msfp0)} mmHg)`);
  ok(lb.pct > 15 && lb.pct > lh.pct + 5, `leg raise after a 1.5 L bleed: +${f(lb.pct)}%, fluid responsive`);
  ok(lc.pct < 10 && lc.pct > 0 && lc.drap > lh.drap, `leg raise in a failing pump: +${f(lc.pct)}%, under 10%, venous pressure +${f(lc.drap)} against +${f(lh.drap)}`);
  const lr = await sim({ type: "bleed", sev: 60, plr: 1, plrt: 30 }), ln = await sim({ type: "bleed", sev: 60 });
  ok(lr[360].map === ln[360].map && lr[360].co === ln[360].co, "the leg raise does not change the run");

  /* the five side by side */
  const E = await pg.evaluate(() => Object.fromEntries(Object.entries(__shock.Sim.four).map(([k, r]) => [k, __extremes(r)])));
  ok(Object.keys(E).length === 5 && E.obstr.rapHi > 3 && E.obstr.svrHi > E.obstr.svrLo, `the obstruction joins the comparison with a raised venous pressure (${f(E.obstr.rapHi)})`);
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
  ok(await pg.$eval("#sCauseLine", n => n.hidden) && await pg.$eval("#sReliefLine", n => n.hidden), "the cause and its relief are hidden unless the shock is an obstruction");
  ok(!(await pg.$eval("#sl-ongo", n => n.closest(".sl").hidden)) && await pg.$eval("#sl-stop", n => n.closest(".sl").hidden), "a bleed shows the bleeding that goes on, and hides its stop until it is set");
  await setRange("#sl-ongo", 10); await pg.waitForTimeout(100);
  ok(!(await pg.$eval("#sl-stop", n => n.closest(".sl").hidden)) && /never stops/.test(await pg.$eval("#sMsg", n => n.innerText)), "a bleed that goes on shows its stop and warns that it never stops");
  await setRange("#sl-stop", 120); await pg.waitForTimeout(100);
  ok(await items() === 11 && /Saline before the bleeding is stopped/.test(await pg.$eval("#sMsg", n => n.innerText)), `the bleed that goes on and its stop are one change each (${await items()}), and saline before the stop is flagged`);
  await setRange("#sl-ongo", 0); await setRange("#sl-stop", 360); await pg.waitForTimeout(100);
  ok(await pg.$eval("#sl-abx", n => n.closest(".sl").hidden) && await pg.$eval("#sSrcLine", n => n.hidden) && await pg.$eval("#sAvpLine", n => n.hidden) && await pg.$eval("#sHcLine", n => n.hidden), "antibiotics, the source, vasopressin and hydrocortisone are hidden outside sepsis");
  await pg.click('#sType [data-v="septic"]'); await pg.waitForTimeout(120);
  const ns = await items();
  ok(!(await pg.$eval("#sl-abx", n => n.closest(".sl").hidden)) && !(await pg.$eval("#sSrcLine", n => n.hidden)) && await pg.$eval("#sl-drain", n => n.closest(".sl").hidden) && /No antibiotics/.test(await pg.$eval("#sMsg", n => n.innerText)), "sepsis shows antibiotics and the source, hides the drain, and warns there are no antibiotics");
  await setRange("#sl-abx", 60); await pg.click('#sSrc [data-v="abdo"]'); await pg.waitForTimeout(120);
  ok(!(await pg.$eval("#sl-drain", n => n.closest(".sl").hidden)) && /not drained/.test(await pg.$eval("#sMsg", n => n.innerText)) && /Antibiotics at 60 min/.test(await pg.$eval("#sMsg", n => n.innerText)), "a bowel leak shows its drain and warns it is not drained");
  await setRange("#sl-drain", 120); await pg.waitForTimeout(120);
  ok(await items() === ns + 3, `antibiotics, the source and the drain are one change each (${await items() - ns})`);
  ok(/Infection treated/.test(await pg.evaluate(() => { document.querySelector("#shockFig").scrollIntoView({ block: "center" }); __shock.setPlay(.9); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(document.querySelector("#shockFig").textContent)))); })), "the figure shows the infection being treated");
  await setRange("#sl-abx", 360); await setRange("#sl-drain", 360); await pg.click('#sSrc [data-v="lung"]'); await pg.waitForTimeout(100);
  ok(await items() === ns, "clearing antibiotics, the source and the drain removes their changes");
  ok(!(await pg.$eval("#sAvpLine", n => n.hidden)) && !(await pg.$eval("#sHcLine", n => n.hidden)), "sepsis shows vasopressin and hydrocortisone");
  await pg.click('#sAvp [data-v="1"]'); await pg.click('#sHc [data-v="1"]'); await pg.waitForTimeout(150);
  const adjMsgTxt = await pg.$eval("#sMsg", n => n.innerText);
  ok(await items() === ns + 2 && /Vasopressin added/.test(adjMsgTxt) && /Hydrocortisone added/.test(adjMsgTxt), `vasopressin and hydrocortisone are one change each (${await items() - ns}), with a message each`);
  await pg.click('#sAvp [data-v="0"]'); await pg.click('#sHc [data-v="0"]'); await pg.waitForTimeout(100);
  ok(await items() === ns, "turning them off removes their changes");
  ok(await pg.$eval("#sl-target", n => n.closest(".sl").hidden) && !(await pg.$eval("#sl-nora", n => n.closest(".sl").hidden)), "a fixed dose shows the dose and hides the target");
  const nt = await items(), hadDose = await pg.evaluate(() => __shock.P.nora > 0);
  await pg.click('#sTitr [data-v="1"]'); await pg.waitForTimeout(120);
  await setRange("#sl-target", 75); await pg.waitForTimeout(120);
  ok(await items() === nt + 2 - (hadDose ? 1 : 0) && !(await pg.$eval("#sl-target", n => n.closest(".sl").hidden)) && await pg.$eval("#sl-nora", n => n.closest(".sl").hidden), `titrating to a target and the target are one change each, the fixed dose's set aside (${await items() - nt} net), and show the target slider`);
  ok(/Titrated to 75 mmHg/.test(await pg.$eval("#sMsg", n => n.innerText)) && /µg\/kg\/min|none/.test(await pg.$eval('[data-ro="nora6"]', n => n.innerText)), "titrating shows its message and the dose at six hours");
  await pg.click('#sTitr [data-v="0"]'); await setRange("#sl-target", 65); await pg.waitForTimeout(120);
  ok(await items() === nt, "back to a fixed dose removes the changes");
  await pg.click('#sType [data-v="obstr"]'); await pg.waitForTimeout(120);
  ok(!(await pg.$eval("#sCauseLine", n => n.hidden)), "choosing an obstruction shows its cause");
  await pg.click('#sCause [data-v="pe"]'); await pg.waitForTimeout(120);
  await pg.click('#sRelief [data-v="1"]'); await pg.waitForTimeout(120);
  ok(await items() === 11 && /clot-dissolving/i.test(await pg.$eval("#sReliefName", n => n.textContent)), `the cause and the relief are one change each (${await items()}), named for the cause`);
  ok(/Pumping against a clot/.test(await pg.evaluate(() => { document.querySelector("#shockFig").scrollIntoView({ block: "center" }); __shock.setPlay(.2); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(document.querySelector("#shockFig").textContent)))); })), "the figure names the clot");
  await pg.click('#sCause [data-v="tamp"]'); await pg.waitForTimeout(150);
  ok(/Pressed from outside/.test(await pg.evaluate(() => { document.querySelector("#shockFig").scrollIntoView({ block: "center" }); __shock.setPlay(.05); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(document.querySelector("#shockFig").textContent)))); })), "the figure shows the pressure round the heart (before the relief at 30 min)");
  const txt30 = await pg.evaluate(() => document.querySelector('[data-ro="map30"]').innerText);
  ok(/\d/.test(txt30), `readouts fill (${txt30.replace(/\n/g, " ")})`);
  const nl = await items();
  ok(await pg.$eval("#sl-plrt", n => n.closest(".sl").hidden) && /Raise the legs/.test(await pg.$eval("#tMsg", n => n.innerText)), "the leg raise's minute is hidden until the legs are raised");
  await pg.click('#tLegs [data-v="1"]'); await pg.waitForTimeout(120);
  await setRange("#sl-plrt", 90); await pg.waitForTimeout(120);
  const legItems = await pg.$$eval(".alt-go", ns => ns.filter(n => /Legs raised/.test(n.textContent)).length);
  ok(await items() === nl + 2 && legItems === 2 && /fluid responsive/i.test(await pg.$eval("#tMsg", n => n.innerText)) && /%/.test(await pg.$eval('[data-ro="plrpct"]', n => n.innerText)), `raising the legs and its minute are one change each (${await items() - nl}), with a verdict and readouts`);
  ok(/Legs raised/.test(await pg.$eval("#test", n => n.innerText)), "the test section explains the leg raise in the changes notes");
  await pg.click("[data-alt-reset]"); await pg.waitForTimeout(300);
  ok(await items() === 0 && await pg.evaluate(() => __shock.P.type === "none" && __shock.P.fluid === 0 && __shock.P.plr === 0), "Reset all returns to healthy");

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
