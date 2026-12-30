#!/usr/bin/env node
/* Headless check of the source of the 3D experiments, in experiments/src/ (Playwright + Chromium):
     node tests/experiments-src-check.mjs [skin|brain] [--timing] [--shots <dir>]
   Each experiment's models, controls and texts, its size and faces, and how it turns under a finger. --timing also holds it to the
   frame-time budget (4 ms, and 12 ms at a 4x slowdown), on a machine that does nothing else. What readers open is written from this
   source by tools/build-experiments.mjs, and tests/experiments-check.mjs checks that. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { mkdirSync, mkdtempSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkSkin } from "../experiments/src/tests/skin.mjs";
import { checkCognition } from "../experiments/src/tests/cognition.mjs";
import { checkTouch } from "../experiments/src/tests/touch.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const args = process.argv.slice(2), at = args.indexOf("--shots"), shots = at < 0 ? mkdtempSync(join(tmpdir(), "experiments-")) : args[at + 1];
const all = { skin: checkSkin, brain: checkCognition }, only = args.filter((a, i) => !a.startsWith("--") && !(at >= 0 && i === at + 1));
for (const name of only) if (!all[name]){ console.error("Unknown experiments: " + name); process.exit(1); }
mkdirSync(shots, { recursive: true });
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://x").pathname, type = { js: "text/javascript", css: "text/css", html: "text/html" }[path.split(".").pop()];
  try { res.writeHead(200, { "Content-Type": type + "; charset=utf-8" }).end(await readFile(new URL("../" + path.slice(1), import.meta.url))); }
  catch { if (!res.headersSent) res.writeHead(404); res.end(); }
});
await new Promise(done => server.listen(0, "127.0.0.1", done));
const base = `http://127.0.0.1:${server.address().port}/experiments/src`;
await Promise.all(Object.keys(all).filter(n => !only.length || only.includes(n)).map(async name => {
  const browser = await chromium.launch();
  try {
    await all[name](browser, base, shots, args.includes("--timing"));
    await checkTouch(browser, base, name);
    console.log(name, "passed");
  } catch (e) { console.error(name, e); process.exitCode = 1; }
  finally { await browser.close(); }
}));
server.close();
