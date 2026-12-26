#!/usr/bin/env node
/* Headless check of the figures drawn in 2D and in 3D (O.figureView in organs/_template.html):
     node tests/figure-view-check.mjs [liver kidneys brain lungs heart pancreas spleen ears eyes gut]
   For each page it checks that:
     - a scenario keeps the reader's projection, layers and camera, opens the section or overlay it needs
       and closes it again, and "Reset all" restores the opening view;
     - both projections are offered in the Export menu, named "<Figure>, 2D" / "<Figure>, 3D", each exports,
       the ZIP holds both, and exporting leaves the reader's view as it was;
     - the caption text and file names tell the views apart (cutaway, camera side);
     - the projection, cutaway and camera angle survive a settings file and a link;
     - a structure has the same name on both figures;
     - the camera buttons are the same, in the same order, and each turns the model to the side it names;
     - dragging and the arrow keys turn every model the same way: right turns it right, down tips its top forward;
     - the signs of disease are drawn in both projections;
     - the page raises no errors. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(import.meta.url)("playwright");
process.env.LANG = "en_GB.UTF-8";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const server = createServer(async (req, res) => {
  try { const body = await readFile(join(root, normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)))); res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); res.end(body); }
  catch(e){ res.writeHead(404); res.end(); }
}).listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = `http://127.0.0.1:${server.address().port}/organs/`;

/* reveal: [scenario, view, the cut it opens]; plain: a scenario that needs none */
const PAGES = {
  liver: { reveal: [["stone", "liver", "cutaway"]], plain: "cirrhosis", cuts: { liver: "cutaway" } },
  kidneys: { reveal: [["stone", "kidney", "section"]], plain: "ckd", cuts: { kidney: "section" } },
  brain: { reveal: [["mca", "brain", "vessels"], ["carotid", "brain", "vessels"]], plain: "ms", cuts: { brain: "vessels" } },
  lungs: { reveal: [], plain: "copdPlane", cuts: { lungs: "solid" } },
  heart: { reveal: [], plain: "failure", cuts: {} },
  pancreas: { reveal: [], plain: "cf", cuts: {} },
  spleen: { reveal: [], plain: "sickle", cuts: { spleen: "section" } },
  ears: { reveal: [], plain: "otoscl", cuts: { ear: "middle" } },
  eyes: { reveal: [], plain: "cataract", cuts: { eye: "whole" } },
  gut: { reveal: [], plain: "gastroparesis", cuts: { tract: "ducts" } }
};
const want = process.argv.slice(2), names = Object.keys(PAGES).filter(p => !want.length || want.includes(p));
const browser = await chromium.launch();
let failed = 0;

async function check(name){
  const spec = PAGES[name], lines = [name], ok = (c, m) => { if (!c) failed++; lines.push(`  ${c ? "✓" : "✗"} ${m}`); };
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } }), errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.addInitScript(() => localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "full" })));
  const load = async url => {
    await page.goto(url); await page.waitForTimeout(500);
    await page.evaluate(() => {
      window.V = () => Exporter.settings().state.views;
      window.scen = id => { document.querySelector("[data-alt-scen-toggle]").click(); document.querySelector(`[data-alt-scen="${id}"]`).click(); };
      window.setViews = async f => { const s = Exporter.settings(); for (const v of Object.values(s.state.views)) f(v); await Exporter.applySettings(s); return V(); };
    });
  };
  const near = (a, b) => Object.keys(a).every(k => a[k].dim === b[k].dim && a[k].cut === b[k].cut && Math.abs(a[k].yaw - b[k].yaw) < 1.5 && Math.abs(a[k].pitch - b[k].pitch) < 1.5 && a[k].spin === b[k].spin);
  try {
    await load(base + name + ".html");
    const home = await page.evaluate(() => V()), both = name !== "heart";
    /* the heart's coronary model has no 2D twin, its conduction figure has */
    const twin = k => !(name === "heart" && k === "heart"), twins = Object.keys(home).filter(twin).length;

    /* scenarios, in each projection */
    for (const dim of ["2d", "3d"]){
      const start = await page.evaluate(d => setViews(v => { v.dim = d; v.cut = ""; v.yaw = 40; v.pitch = 12; v.spin = false; }), dim);
      for (const [id, view, cut] of spec.reveal){
        const r = await page.evaluate(id => { scen(id); return V(); }, id);
        ok(Object.entries(r).every(([k, v]) => v.dim === dim || !twin(k)) && Math.abs(r[view].yaw - 40) < 1, `${id} keeps ${dim} and the camera`);
        if (dim === "3d") ok(r[view].cut === cut, `${id} opens ${cut} in 3d`);
      }
      const r = await page.evaluate(id => { scen(id); return V(); }, spec.plain);
      ok(near(r, start), `${spec.plain} leaves the ${dim} view as it was`);
    }
    const back = await page.evaluate(() => { document.querySelector("[data-alt-reset]").click(); return V(); });
    ok(Object.keys(home).every(k => back[k].dim === home[k].dim && back[k].cut === home[k].cut), "Reset all restores the opening view");

    /* export */
    const x = await page.evaluate(async () => {
      const pairs = Exporter.offered().filter(f => /, [23]D$/.test(f.name)).map(f => ({ id: f.id, name: f.name }));
      const before = JSON.stringify(Object.values(V()).map(v => [v.dim, v.cut])), sizes = [];
      for (const p of pairs) sizes.push((await Exporter.png(p.id)).size);
      const zip = await Exporter.files(), txt = new TextDecoder("latin1").decode(await zip.blob.arrayBuffer());
      return { pairs, sizes, zipped: pairs.filter(p => new RegExp(p.id + "[\\w-]*\\.png").test(txt)).length, same: before === JSON.stringify(Object.values(V()).map(v => [v.dim, v.cut])) };
    });
    const titles = x.pairs.map(p => p.name.slice(0, -4));
    ok(x.pairs.length === Object.keys(home).length + twins && titles.filter(t => titles.filter(u => u === t).length === 2).length === 2 * twins, `offered: ${x.pairs.map(p => p.name).join(" | ")}`);
    ok(x.sizes.every(s => s > 4000) && x.zipped === x.pairs.length, "each exports, and the ZIP holds them all");
    ok(x.same, "exporting leaves the reader's view");

    /* wording, settings and links */
    for (const [view, cut] of Object.entries(spec.cuts)){
      const t = await page.evaluate(async ([view, cut]) => {
        const words = () => Exporter.offered().filter(f => /, 3D$/.test(f.name)).map(f => Exporter.viewText(f)).join("/");
        await setViews(v => { v.dim = "3d"; v.cut = ""; v.yaw = 0; v.pitch = 0; v.spin = false; }); const a = words();
        const s = Exporter.settings(); s.state.views[view].cut = cut; await Exporter.applySettings(s); const b = words();
        s.state.views[view].yaw = 90; await Exporter.applySettings(s); return [a, b, words()];
      }, [view, cut]);
      ok(new Set(t).size === 3, `the caption tells the views apart: ${t.map(s => s.split("/")[0]).join(" | ")}`);
    }
    const saved = await page.evaluate(async cuts => {
      await setViews(v => { v.dim = "3d"; v.yaw = -63; v.pitch = 21; v.spin = false; });
      const s = Exporter.settings(); for (const [k, c] of Object.entries(cuts)) s.state.views[k].cut = c;
      await Exporter.applySettings(s); return Exporter.settings();
    }, spec.cuts);
    await load(base + name + ".html");
    ok(near(await page.evaluate(async s => { await Exporter.applySettings(s); return V(); }, saved), saved.state.views), "a settings file brings back projection, cut and angle");
    await load(saved.link);
    ok(near(await page.evaluate(() => V()), saved.state.views), `so does a link (${new URL(saved.link).search})`);

    /* camera buttons */
    for (const view of Object.keys(home)){
      const id = { lungs: "lungCanvas", heart: "corCanvas" }[view] || view + "3d";
      const r = await page.evaluate(async ([id, view]) => {
        await setViews(v => { v.dim = "3d"; });
        const host = document.querySelector(`[role=group][aria-label="${view === "lungs" ? "Lung" : view[0].toUpperCase() + view.slice(1)} camera"]`);
        const all = host ? [...host.querySelectorAll("button")] : [], names = all.map(b => b.textContent.trim());
        const faces = all.slice(0, names.indexOf("Spin")).map(b => { b.click(); return Exporter.viewText(document.getElementById(id) && Exporter.figures().find(f => f.id === id)).split(", ").pop(); });
        return { names: names.slice(0, names.indexOf("Spin") + 1), faces, still: !V()[view].spin };
      }, [id, view]);
      const cell = view === "neuron", want = cell ? "Side End Spin" : "Front Left Right Back Above Below Spin";
      const sides = cell ? "from the side,end on" : "from the front,from the left,from the right,from the back,from above,from below";
      ok(r.names.join(" ") === want && r.faces.join() === sides && r.still, `${view}: ${r.names.join(" ")} (${r.faces.join(", ")})`);
    }

    /* dragging and the arrow keys */
    for (const view of Object.keys(home)){
      const id = { lungs: "lungCanvas", heart: "corCanvas" }[view] || view + "3d", node = page.locator("#" + id);
      await page.evaluate(() => setViews(v => { v.dim = "3d"; v.yaw = 0; v.pitch = 0; v.spin = false; }));
      await node.evaluate(n => n.scrollIntoView({ block: "center" })); await page.waitForTimeout(300);
      const at = () => page.evaluate(k => { const v = V()[k]; return [v.yaw, v.pitch]; }, view);
      const r = await node.boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2;
      await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 20, y + 30, { steps: 4 }); await page.mouse.move(x + 40, y + 60, { steps: 4 }); await page.mouse.up();
      const drag = await at();
      await node.focus(); await page.keyboard.press("ArrowDown"); const down = await at();
      await page.keyboard.press("ArrowUp"); await page.keyboard.press("ArrowUp"); const up = await at();
      ok(drag[0] > 5 && drag[1] > 5 && down[1] > drag[1] + 5 && up[1] < drag[1] - 5, `${view}: drag right and down gives yaw ${drag[0].toFixed(0)}, pitch ${drag[1].toFixed(0)}; the arrow keys agree`);
    }

    /* signs and names */
    if (name === "liver"){
      const n = await page.evaluate(() => { const count = () => { const c = {}; for (const m of __liver.lobuleMeshes) c[m.part] = (c[m.part] || 0) + 1; return { scar: c.scar || 0, lymph: c.lymph || 0 }; }; const a = count(); scen("cirrhosis"); const b = count(); scen("hepatitis"); return [a, b, count()]; });
      ok(!n[0].scar && !n[0].lymph && n[1].scar >= 15 && !n[1].lymph && n[2].lymph > 20 && !n[2].scar, `lobule 3D draws scar and inflammation (${JSON.stringify(n)})`);
    }
    if (name === "brain"){
      const n = await page.evaluate(async () => {
        const dark = () => __brain.anat.patches.filter(p => +p.n.getAttribute("opacity") > 0).map(p => p.region).sort().join(",");
        const tick = () => new Promise(r => setTimeout(r, 150));
        await setViews(v => { v.dim = "2d"; }); scen("mca"); await tick(); const a = dark(); scen("ms"); await tick(); return [a, dark(), document.querySelectorAll('#neuronFig [data-part="myelin"][stroke-dasharray="3 3"]').length];
      });
      ok(/broca/.test(n[0]) && /wernicke/.test(n[0]) && !n[1], `2D shows dead tissue in a stroke only (${n[0]})`);
      ok(n[2] > 0, "2D neuron loses myelin in MS");
    }
    if (name === "heart"){
      const src = await readFile(join(root, "organs/heart.html"), "utf8"), drawn = [...src.matchAll(/^\s+A\("(\w+)".*label: "([^"]+)"/gm)];
      const buttons = await page.evaluate(() => [...document.querySelectorAll("#corParts button")].map(b => b.textContent.trim()));
      ok(drawn.length > 4 && drawn.every(m => buttons.includes(m[2])), `the model uses the names on the buttons (${drawn.map(m => m[2]).join(", ")})`);
      /* size on the healthy scale: a failing ventricle is larger when full and squeezes less */
      const ef = await page.evaluate(async () => { const b = () => [Math.round(__heart.beat.edv), Math.round(__heart.beat.esv)]; const a = b(); scen("failure"); await new Promise(r => setTimeout(r, 9000)); return [a, b()]; });
      ok(ef[1][0] > ef[0][0] + 10 && (ef[1][0] - ef[1][1]) / ef[1][0] < .5, `heart failure: EDV/ESV ${ef[0].join("/")} → ${ef[1].join("/")} mL, the volumes the 3D wall follows`);
    }
    if (name !== "lungs"){
      /* every label drawn on the 3D canvas of a structure the 2D figure also names must read the same */
      const drawn = await page.evaluate(async () => {
        const got = new Set(), f = CanvasRenderingContext2D.prototype.fillText;
        CanvasRenderingContext2D.prototype.fillText = function(t, ...a){ if (/3d$/.test(this.canvas.id)) got.add(String(t)); return f.call(this, t, ...a); };
        for (const yaw of [0, 90, 180]){ await setViews(v => { v.dim = "3d"; v.yaw = yaw; v.pitch = 0; v.spin = false; }); await new Promise(r => setTimeout(r, 200)); }
        CanvasRenderingContext2D.prototype.fillText = f; return [...got];
      });
      const old = ["Hepatic portal vein", "Portosystemic collaterals", "Occipital lobe", "Axon terminals", "Proximal", "Distal", "Bend", "Duct exit"];
      ok(drawn.length > 8 && !drawn.some(t => old.includes(t.split(" · ")[0])), `3D labels use the 2D names (${drawn.length} read)`);
    }
    ok(!errors.length, `no page errors ${errors.join("; ")}`);
  } catch(e){ ok(false, `the check stopped: ${e.message}`); }
  await page.close();
  console.log(lines.join("\n"));
}
await Promise.all(names.map(check));
await browser.close(); server.close();
console.log(failed ? `${failed} failed` : "All figure-view checks passed.");
process.exit(failed ? 1 : 0);
