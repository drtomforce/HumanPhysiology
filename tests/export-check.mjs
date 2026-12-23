#!/usr/bin/env node
/* Headless check of the Export menu on every page (Playwright + Chromium):
     node tests/export-check.mjs            all pages
     node tests/export-check.mjs heart      only pages whose name contains "heart"
   For each page it checks that:
     - the page loads without errors, and the menu offers every figure with a data-export-name that it shows;
     - every figure exports as a valid SVG (vector figures) and a non-blank PNG, and records as a WebM that
       plays; the first one also as a GIF and a ZIP of PNG frames;
     - each kind of file (PNG, SVG, WebM, GIF, ZIP) carries the record of the site version, page, figure and
       link that made it, and reads back;
     - a settings file round-trips (with a scenario applied on the organ pages);
     - the CSV tables have rows, as wide as their headers, with no missing numbers, and are the same in SI
       and in US units (files stay in SI);
     - in Simple, and in focus mode (a scenario on), every figure on screen still exports.
   On the body it also exports every body system, close-up and journey (each opened from a settings file),
   records one journey whole, and checks that the copied link keeps the journey. On the lungs it does the
   figures in 2D as well as 3D, and checks that a settings file keeps the choice. A settings file from an
   explore page, loaded on an organ page, must open its own page, and one from an unknown page must be refused. A picture dropped on another page must
   show its version and open its view, never an address of the file's own choosing.
   Pages run three at a time (-j <n> for another number). It serves the repository on a local port itself.
   Needs the playwright package (preinstalled in the cloud sessions). */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { fullView } from "./full-view.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
process.env.LANG = "en_GB.UTF-8";   /* the browser in the site's own setting: an en-US one would show US units (UNITS JS) */
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2), jAt = args.indexOf("-j"), JOBS = jAt < 0 ? 3 : Math.max(1, +args.splice(jAt, 2)[1] || 1);
const only = args[0] || "";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };

const BUILD = "v2026.12.23.0840";
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  try { let body = await readFile(join(root, path || "index.html"));
    if (path === "static/version.css") body = body.toString().replace("---\n---\n", "").replace(/v\{\{[^}]*\}\}/, BUILD);   /* as GitHub Pages fills it in */
    res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end("not found"); }
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}/`;

/* the cross-organ explorations built on the organ engine (explore/<id>.html) */
const enginePages = () => readdirSync(join(root, "explore")).filter(f => f.endsWith(".html") && readFileSync(join(root, "explore", f), "utf8").includes("ORGAN ENGINE JS · BEGIN")).map(f => "explore/" + f);
const pages = ["index.html", ...readdirSync(join(root, "organs")).filter(f => f.endsWith(".html") && f !== "_template.html").map(f => "organs/" + f), ...enginePages()]
  .filter(p => p.includes(only));

const browser = fullView(await chromium.launch());   /* the whole page: Full, welcome seen */
let failed = 0;

/* a still of each figure on screen; run in the page. PNG at 2×, SVG where the figure is a vector */
const STILLS = async ids => {
  const out = [];
  const look = async blob => {
    const bmp = await createImageBitmap(blob), c = new OffscreenCanvas(bmp.width, bmp.height), x = c.getContext("2d");
    x.drawImage(bmp, 0, 0); const d = x.getImageData(0, 0, bmp.width, bmp.height).data;
    const seen = new Set(); for (let i = 0; i < d.length; i += 4 * 97) seen.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
    return { w: bmp.width, h: bmp.height, colours: seen.size };
  };
  for (const f of Exporter.figures()){
    if (ids && !ids.includes(f.id)) continue;
    const r = { id: f.id, canvas: f.canvas, shown: !!(f.node.offsetParent || f.node.getClientRects().length) };
    if (!r.shown){ out.push(r); continue; }
    try {
      if (!f.canvas){
        const svg = Exporter.svg(f.id), doc = new DOMParser().parseFromString(svg, "image/svg+xml");
        r.svgOk = !doc.querySelector("parsererror") && doc.documentElement.localName === "svg";
        r.svgKB = Math.round(svg.length / 1024);
        r.svgVars = /var\(--/.test(svg);
      }
      const png = await Exporter.png(f.id, { scale: 2 });
      const sig = new Uint8Array(await png.slice(0, 8).arrayBuffer());
      r.pngOk = sig[0] === 0x89 && sig[1] === 0x50;
      Object.assign(r, await look(png));
    } catch(e){ r.error = e.message; }
    out.push(r);
  }
  return out;
};
const badStill = r => r.error || (!r.canvas && (!r.svgOk || r.svgVars)) || !r.pngOk || r.colours < 3;

/* the ids of the body's journeys, by the kind a settings file names, read from index.html's lists */
function journeys(){
  const html = readFileSync(join(root, "index.html"), "utf8"), out = [["follow", null]];
  const add = (kind, start, end) => {
    const from = html.indexOf(start), ids = from < 0 ? [] : [...html.slice(from, html.indexOf(end, from)).matchAll(/^  \{ ?id: "(\w+)"/gm)].map(m => m[1]);
    if (!ids.length) throw new Error(`no ${kind} journeys found in index.html`);
    ids.forEach(id => out.push([kind, id]));
  };
  const LISTS = { impulse: "IMPULSES", cascade: "CASCADES", breath: "BREATHS", bite: "BITES", drop: "URINES", infection: "INFECTIONS", step: "STEPS", heat: "HEATS", cycle: "CYCLES", calcium: "CALCIUMS", platelet: "PLATELETS" };
  for (const [kind, list] of Object.entries(LISTS)) add(kind, `const ${list} = [`, "\n];");
  for (const [, kind] of html.matchAll(/^LAPSE\.(\w+) = \{/gm)) add(kind, `LAPSE.${kind} = {`, "\n] };");   /* the later rides, on one shared engine */
  return out;
}

async function check(path){
  const lines = [path], say = m => lines.push(m), fail = (page, msg) => { failed++; say(`  ✗ ${msg}`); };
  try { await run(path, say, fail); } catch(e){ fail(null, `the check stopped: ${e.message}`); }
  console.log(lines.join("\n"));
}
async function run(path, say, fail){
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !/fonts\.g|ERR_|net::/.test(m.text())) errors.push(m.text()); });
  await page.goto(base + path);
  await page.waitForTimeout(1200);
  if (!(await page.evaluate(() => !!window.Exporter))){ fail(page, "no Exporter on the page"); await ctx.close(); return; }

  /* the button opens the menu */
  await page.click(".xp-btn");
  if (!(await page.isVisible(".xp"))) fail(page, "the Export menu did not open");
  await page.keyboard.press("Escape");

  /* the menu offers every figure the page names for export, unless the page hides it */
  const missing = await page.evaluate(() => {
    const offered = new Set(Exporter.figures().map(f => f.node));
    return [...document.querySelectorAll("svg[data-export-name], canvas[data-export-name]")].filter(n => !offered.has(n))
      .map(n => ({ id: n.id || n.dataset.exportName, shown: n.getClientRects().length > 0 }));
  });
  for (const m of missing){
    if (m.shown) fail(page, `${m.id}: has a data-export-name but the Export menu doesn't offer it`);
    else say(`  · ${m.id}: hidden by the page and not offered`);
  }

  /* every figure: SVG and PNG */
  const stills = (figs, where = "") => {
    for (const r of figs){
      if (!r.shown){ if (!where) say(`  · ${r.id}: hidden in this view, skipped`); continue; }
      if (badStill(r)) fail(page, `${where}${r.id}: ${r.error || JSON.stringify(r)}`);
      else if (!where) say(`  ✓ ${r.id}: ${r.canvas ? "canvas" : `SVG ${r.svgKB} KB`}, PNG ${r.w}×${r.h}, ${r.colours} colours`);
    }
    if (where && !figs.some(r => r.shown)) fail(page, `${where}no figure on screen`);
    else if (where) say(`  ✓ ${where}${figs.filter(r => r.shown).length} figures export`);
  };
  stills(await page.evaluate(STILLS));

  /* every figure as a short video */
  const clips = await page.evaluate(async () => {
    const out = [];
    for (const f of Exporter.figures().filter(x => x.node.getClientRects().length)){
      const b = await Exporter.record(f.id, "video", { length: { seconds: .2 }, fps: 15 });
      if (!b){ out.push([f.id, "no file"]); continue; }
      const v = document.createElement("video"), url = URL.createObjectURL(b); v.muted = true; v.src = url;
      const ok = await new Promise(r => { v.onloadeddata = () => r(v.videoWidth > 0); v.onerror = () => r(false); setTimeout(() => r(false), 5000); });
      URL.revokeObjectURL(url); out.push([f.id, ok ? "" : "doesn't play"]);
    }
    return out;
  });
  clips.filter(c => c[1]).forEach(([id, why]) => fail(page, `video of ${id}: ${why}`));
  if (clips.every(c => !c[1])) say(`  ✓ ${clips.length} figures record as video`);

  /* animations of the first figure */
  const anim = await page.evaluate(async () => {
    const f = Exporter.figures().find(x => x.node.getClientRects().length), out = { id: f.id };
    const head = async (b, n) => [...new Uint8Array(await b.slice(0, n).arrayBuffer())].map(x => x.toString(16).padStart(2, "0")).join("");
    const t0 = performance.now();
    const webm = await Exporter.record(f.id, "video", { length: { seconds: .6 }, fps: 15 });
    out.webmMs = Math.round(performance.now() - t0);
    if (webm){
      out.webm = await head(webm, 4); out.webmKB = Math.round(webm.size / 1024);
      const v = document.createElement("video"); v.muted = true; v.src = URL.createObjectURL(webm);
      out.webmPlays = await new Promise(r => { v.onloadeddata = () => r(v.videoWidth > 0); v.onerror = () => r(false); setTimeout(() => r(false), 5000); });
    }
    const gif = await Exporter.record(f.id, "gif", { length: { seconds: .5 }, fps: 12 });
    if (gif){ out.gif = await head(gif, 6); const bmp = await createImageBitmap(gif).catch(() => null); out.gifOk = !!bmp; out.gifKB = Math.round(gif.size / 1024); }
    const zip = await Exporter.record(f.id, "frames", { length: { seconds: .3 }, fps: 10 });
    if (zip) out.zip = await head(zip, 4);
    return out;
  });
  if (anim.webm !== "1a45dfa3" || !anim.webmPlays) fail(page, `WebM: ${JSON.stringify(anim)}`); else say(`  ✓ ${anim.id}: WebM ${anim.webmKB} KB in ${anim.webmMs} ms, plays`);
  if (anim.gif !== "474946383961" || !anim.gifOk) fail(page, `GIF: ${JSON.stringify(anim)}`); else say(`  ✓ ${anim.id}: GIF ${anim.gifKB} KB, decodes`);
  if (anim.zip !== "504b0304") fail(page, `PNG frames: ${JSON.stringify(anim)}`); else say(`  ✓ ${anim.id}: PNG frames ZIP`);

  /* the hidden record in each kind of file */
  const origins = await page.evaluate(async () => {
    const f = Exporter.figures().find(x => x.node.getClientRects().length), v = Exporter.figures().find(x => !x.canvas && x.node.getClientRects().length), out = {};
    out.png = await Exporter.readOrigin(await Exporter.png(f.id));
    if (v) out.svg = await Exporter.readOrigin(new Blob([Exporter.svg(v.id)], { type: "image/svg+xml" }));
    for (const kind of ["video", "gif", "frames"]) out[kind] = await Exporter.readOrigin(await Exporter.record(f.id, kind, { length: { seconds: .2 }, fps: 10 }));
    return { out, want: { png: f.id, svg: v && v.id, video: f.id, gif: f.id, frames: f.id }, settings: Exporter.settings().build, id: Exporter.settings().page };
  });
  const publicPage = "https://drtomforce.github.io/HumanPhysiology/" + path;
  const badOrigin = Object.entries(origins.out).filter(([k, m]) => !m || m.build !== BUILD || m.page !== origins.id || m.figure !== origins.want[k] || !(m.link || "").startsWith(publicPage) || isNaN(new Date(m.exported)));
  if (badOrigin.length || origins.settings !== BUILD) fail(page, `the record in files: ${JSON.stringify(badOrigin)}, settings build ${origins.settings}`);
  else say(`  ✓ ${Object.keys(origins.out).join(", ")} and settings carry the version`);

  /* GIF colours (issue #10): the 256-colour palette must keep small regions' colours, here the
     blue right heart of the body page's heart close-up, instead of averaging them into purple */
  if (path === "index.html"){
    await page.evaluate(() => HumanPhysiology.store.set({ topic: "heart" }));
    await page.waitForTimeout(1500);
    const pal = await page.evaluate(async () => {
      const blue = async blob => {
        const bmp = await createImageBitmap(blob), c = new OffscreenCanvas(bmp.width, bmp.height), x = c.getContext("2d");
        x.drawImage(bmp, 0, 0); const d = x.getImageData(0, 0, bmp.width, bmp.height).data;
        let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 2] > d[i] + 40 && d[i + 2] > d[i + 1] + 20) n++;
        return n / (d.length / 4);
      };
      const id = "closeup-heart";
      if (!Exporter.figures().some(f => f.id === id)) return null;
      const png = await Exporter.png(id, { scale: 2, caption: true });
      const gif = await Exporter.record(id, "gif", { length: { seconds: .3 }, fps: 10, scale: 2, caption: true });
      return { png: await blue(png), gif: await blue(gif) };
    });
    if (!pal) fail(page, "GIF colours: no heart close-up on the body page");
    else if (!(pal.png > .01 && pal.gif > pal.png * .6)) fail(page, `GIF colours: blue share ${(pal.gif * 100).toFixed(1)}% in the GIF vs ${(pal.png * 100).toFixed(1)}% in the PNG`);
    else say(`  ✓ GIF keeps the heart's blues (${(pal.gif * 100).toFixed(1)}% vs ${(pal.png * 100).toFixed(1)}% in the PNG)`);
  }

  /* settings round trip, with a scenario on the organ pages */
  if (await page.$("[data-alt-scen-toggle]")){
    await page.click("[data-alt-scen-toggle]");
    await page.click("[data-alt-scen]");
    await page.waitForTimeout(200);
  }
  const trip = await page.evaluate(async () => {
    const saved = Exporter.settings(), want = JSON.stringify(saved.state.changes || saved.state.shown);
    const other = JSON.parse(JSON.stringify(saved)); other.state.level = "ms"; other.state.hour = 3; other.state.changes = {}; if (other.state.shown) other.state.shown = { circulatory: true };
    await Exporter.applySettings(other);
    await Exporter.applySettings(saved);
    const back = Exporter.settings();
    return { ok: back.state.level === saved.state.level && Math.abs(back.state.hour - saved.state.hour) < .01 && JSON.stringify(back.state.changes || back.state.shown) === want,
      changes: want, scenario: back.state.scenario, before: saved.state.scenario };
  });
  if (!trip.ok || trip.scenario !== trip.before) fail(page, `settings round trip: ${JSON.stringify(trip)}`);
  else say(`  ✓ settings round-trip${trip.scenario ? ` (scenario ${trip.scenario})` : ""}`);

  /* data: the tables, and the same ones in US units. Both are read in one go, so nothing moves in between */
  const data = await page.evaluate(() => {
    const plain = () => Exporter.data().map(t => ({ name: t.name, columns: t.columns, rows: t.rows })), si = plain(), was = Units.system;
    Units.set("us"); const us = plain(); Units.set(was);
    const bad = si.flatMap(t => [
      ...(t.rows.length ? [] : [`${t.name} is empty`]),
      ...(t.rows.some(r => r.length !== t.columns.length) ? [`${t.name}: a row isn't as wide as the header`] : []),
      ...(t.rows.some(r => r.some(v => v == null || /NaN|undefined|Infinity|\[object/.test(String(v)))) ? [`${t.name}: a missing number`] : [])]);
    const names = si.map(t => t.name); if (new Set(names).size < names.length) bad.push("two tables share a name");
    si.forEach((t, i) => t.rows.forEach((r, j) => { if (JSON.stringify(r) !== JSON.stringify(us[i].rows[j])) bad.push(`${t.name}, US units: ${JSON.stringify(us[i].rows[j])} instead of ${JSON.stringify(r)}`); }));
    return { bad, list: si.map(t => `${t.name} ${t.rows.length}×${t.columns.length}`) };
  });
  if (!data.list.length) fail(page, "no CSV data");
  data.bad.slice(0, 6).forEach(m => fail(page, `CSV: ${m}`));
  if (!data.bad.length) say(`  ✓ CSV, the same in US units: ${data.list.join("; ")}`);

  if (path === "index.html") await bodyViews(page, say, fail);
  if (path === "organs/lungs.html"){
    await page.click('[data-dimension="2"]');
    stills(await page.evaluate(STILLS, ["anatomyFig"]), "2D: ");
    const kept = await page.evaluate(async () => {
      const dim = () => document.querySelector('[data-dimension][aria-pressed="true"]').dataset.dimension, flat = Exporter.settings();
      document.querySelector('[data-dimension="3"]').click(); const solid = Exporter.settings();
      await Exporter.applySettings(flat); const a = dim(); await Exporter.applySettings(solid); return [a, dim()];
    });
    if (kept.join() !== "2,3") fail(page, `a settings file doesn't keep 2D or 3D: ${kept.join()}`); else say("  ✓ a settings file keeps 2D or 3D");
  }

  /* Simple, then focus mode: a scenario on in Simple */
  await page.evaluate(() => { HPGuide.setView("simple"); if (window.OrganPage) document.querySelector(".op-alter [data-alt-reset], [data-alt-reset]")?.click(); });
  await page.waitForTimeout(400);
  stills(await page.evaluate(STILLS), "Simple: ");
  const scen = await page.evaluate(() => document.querySelector("[data-alt-scen]")?.dataset.altScen);
  if (scen){
    await page.goto(`${base}${path}?scenario=${scen}&view=simple`);
    await page.waitForTimeout(1200);
    stills(await page.evaluate(STILLS), `Focus (${scen}): `);
  }

  if (errors.length) fail(page, "page errors: " + errors.join(" | "));
  await ctx.close();
}

/* the body: every system live, every close-up, every journey from a settings file, and one journey whole */
async function bodyViews(page, say, fail){
  const one = async (what, id) => { const [r] = await page.evaluate(STILLS, [id]); if (!r || !r.shown || badStill(r)) fail(page, `${what}: ${JSON.stringify(r || "not offered")}`); return r; };
  const ids = await page.evaluate(() => ({ systems: Object.keys(HumanPhysiology.store.get().shown), topics: [...new Set([...document.querySelectorAll("[data-topic]")].map(n => n.dataset.topic))] }));
  const at = failed;
  for (const s of ids.systems){
    await page.evaluate(s => HumanPhysiology.store.set({ topic: null, shown: Object.fromEntries(Object.keys(HumanPhysiology.store.get().shown).map(k => [k, k === s])), live: s, hour: 17.5 }), s);
    await page.waitForTimeout(150); await one(`system ${s}`, "body");
  }
  for (const t of ids.topics){
    await page.evaluate(t => HumanPhysiology.store.set({ topic: t }), t);
    await page.waitForTimeout(250); await one(`close-up ${t}`, `closeup-${t}`);
  }
  if (ids.systems.length < 10 || ids.topics.length < 17) fail(page, `only ${ids.systems.length} systems and ${ids.topics.length} close-ups found`);
  await page.evaluate(() => HumanPhysiology.store.set({ topic: null }));
  const rides = journeys();
  for (const [kind, id] of rides){
    const got = await page.evaluate(async ([kind, id]) => {
      const v = Exporter.settings(); v.state.topic = null; v.state.ride = { kind, id, progress: .4, paused: true };
      await Exporter.applySettings(v); await new Promise(r => setTimeout(r, 120));
      return { ...Exporter.settings().state.ride, link: new URL(Exporter.settings().link).searchParams.get("ride") };
    }, [kind, id]);
    if (got.kind !== kind || (id && got.id !== id) || Math.abs(got.progress - .4) > .02) fail(page, `journey ${kind}:${id} from a settings file: ${JSON.stringify(got)}`);
    if (got.link !== (id ? `${kind}:${id}` : kind)) fail(page, `journey ${kind}:${id}: the link has ride=${got.link}`);
    await one(`journey ${kind}:${id}`, "body");
  }
  const whole = await page.evaluate(async () => {
    const v = Exporter.settings(); v.state.ride = { kind: "impulse", id: "motorLeg", progress: .3 }; await Exporter.applySettings(v);
    const b = await Exporter.record("body", "video", { length: { ride: true }, fps: 2 }); if (!b) return 0;
    const el = document.createElement("video"); el.muted = true; el.src = URL.createObjectURL(b);
    return new Promise(r => { el.onloadeddata = () => r(el.duration); el.onerror = () => r(0); setTimeout(() => r(0), 5000); });
  });
  if (!(whole > 5)) fail(page, `a whole journey records as ${whole} s of video`);
  if (failed === at) say(`  ✓ ${ids.systems.length} systems, ${ids.topics.length} close-ups and ${rides.length} journeys export; a whole journey is ${whole.toFixed(1)} s of video`);
}

/* a settings file dropped on another page opens the page it came from, explore pages too */
async function crossPage(){
  const lines = ["a settings file on another page"], page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await page.goto(base + "explore/altitude.html?level=college"); await page.waitForFunction(() => window.Exporter);
  await page.waitForTimeout(500);
  const file = await page.evaluate(() => Exporter.settings());
  await page.goto(base + "organs/heart.html"); await page.waitForFunction(() => window.Exporter);
  const refused = await page.evaluate(async f => { try { await Exporter.applySettings({ ...f, page: "../elsewhere" }); return false; } catch(e){ return true; } }, file);
  await Promise.all([page.waitForNavigation(), page.evaluate(f => { Exporter.applySettings(f); }, file)]);
  const ok = page.url().includes("/explore/altitude.html") && await page.waitForFunction(() => window.OrganPage && OrganPage.state().level === "college", null, { timeout: 5000 }).then(() => true, () => false);
  if (!refused || !ok){ failed++; lines.push(`  ✗ unknown page refused: ${refused}; opened its own page: ${ok} (${page.url()})`); } else lines.push("  ✓ opens the page it came from; an unknown page is refused");
  await page.context().close(); console.log(lines.join("\n"));
}

/* a picture dropped on another page: the version, and a button to its view */
async function droppedPicture(){
  const lines = ["an exported picture dropped on another page"], bad = m => { failed++; lines.push(`  ✗ ${m}`); };
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  const drop = (bytes, name, type) => page.evaluate(([b, name, type]) => {
    const dt = new DataTransfer(); dt.items.add(new File([new Uint8Array(b)], name, { type }));
    document.querySelector(".xp-toast")?.remove();
    dispatchEvent(new DragEvent("drop", { dataTransfer: dt, bubbles: true, cancelable: true }));
  }, [bytes, name, type]);
  const toast = async () => { await page.waitForSelector(".xp-toast.on"); return page.textContent(".xp-toast"); };
  await page.goto(base + "explore/altitude.html?level=college"); await page.waitForFunction(() => window.Exporter); await page.waitForTimeout(500);
  const made = await page.evaluate(async () => { const f = Exporter.figures().find(x => x.node.getClientRects().length); return [...new Uint8Array(await (await Exporter.png(f.id)).arrayBuffer())]; });
  await page.goto(base + "organs/heart.html"); await page.waitForFunction(() => window.Exporter);
  await drop([1, 2, 3], "other.png", "image/png");
  if (!/no HumanPhysiology record/.test(await toast())) bad("a picture without a record isn't refused");
  await drop([...new TextEncoder().encode('{"app":"HumanPhysiology","build":"<img src=x>","page":"lungs","link":"https://example.com/evil?level=ms"}')], "x.png", "image/png");
  await toast();
  if (await page.$(".xp-toast img")) bad("a record's text is treated as HTML");
  await Promise.all([page.waitForNavigation(), page.click(".xp-toast button")]);
  if (page.url() !== base + "organs/lungs.html?level=ms") bad(`a foreign link opened ${page.url()}`);
  await page.waitForFunction(() => window.Exporter);
  await drop(made, "x.png", "image/png");
  const text = await toast(); if (!text.includes(BUILD)) bad(`the message is "${text}"`);
  await Promise.all([page.waitForNavigation(), page.click(".xp-toast button")]);
  if (!page.url().startsWith(base + "explore/altitude.html?") || !page.url().includes("level=college")) bad(`opened ${page.url()}`);
  if (lines.length === 1) lines.push("  ✓ shows the version and opens its view; a foreign address or HTML in the record does nothing");
  await page.context().close(); console.log(lines.join("\n"));
}

const queue = [...pages];
await Promise.all(Array.from({ length: JOBS }, async () => { while (queue.length) await check(queue.shift()); }));
if (!only) await crossPage();
if (!only || only === "dropped") await droppedPicture();
await browser.close();
server.close();
console.log(failed ? `\n${failed} problem(s)` : "\nAll exports work.");
process.exit(failed ? 1 : 0);
