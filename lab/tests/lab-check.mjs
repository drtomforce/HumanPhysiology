import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { existsSync, mkdtempSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const require = createRequire(import.meta.url);
const { chromium } = require(require.resolve("playwright", { paths: [
  homedir() + "/GitHubRepos", ...require.resolve.paths("playwright"),
  join(execFileSync("npm", ["root", "-g"], {encoding:"utf8"}).trim(), "..")
]}));
const dir = mkdtempSync(join(tmpdir(), "heart-lab-"));
console.log("Screenshots:", dir);
const browser = await chromium.launch(existsSync("/usr/bin/chromium") ?
  { executablePath: "/usr/bin/chromium" } : {});
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  if (path === "/favicon.ico") return res.writeHead(204).end();
  const type = {js:"text/javascript", css:"text/css", html:"text/html"}[path.split(".").pop()];
  try {
    const data = await readFile(new URL(".." + path, import.meta.url));
    res.writeHead(200, {"Content-Type": type + "; charset=utf-8"}).end(data);
  } catch { res.writeHead(404).end(); }
});
try {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const page = await browser.newPage({ viewport: { width: 1280, height: 1100 } });
  const errors = [];
  page.on("pageerror", e => errors.push(e.stack));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  for (const path of ["index.html", "heart/index.html", "heart/index.html?fixed"]) {
    await page.goto("http://127.0.0.1:" + server.address().port + "/" + path);
    assert.deepEqual(errors, []);
    if (path === "heart/index.html") {
      await page.selectOption("#dom", "left");
      await page.selectOption("#segment", "rcaProx");
      await page.fill("#sten", "65");
      await page.waitForTimeout(300);
    }
    assert.deepEqual(errors, []);
  }
  assert(await page.evaluate(() => window.__cor3d === panels[1].model &&
    panels.every(({model:m}) => m.node instanceof HTMLCanvasElement && m.cam &&
      ["step","draw","syncOccl","focusPart","toggleVeins"].every(k => typeof m[k] === "function"))));
  for (const segment of ["", "ladProx"]) {
    await page.selectOption("#segment", segment);
    for (const view of ["Front", "Left side", "Back"]) {
      for (const phase of [0, .4]) {
        await page.evaluate(({view, phase}) => {
          sampleBeat(phase);
          for (const {model} of panels) {
            const panel = model.node.closest("section");
            [...panel.querySelectorAll("button")].find(b => b.textContent === view).click();
            model.step(0, 20);
            model.draw();
            const c = model.node;
            const data = c.getContext("2d").getImageData(0,0,c.width,c.height).data;
            const colors = new Set(new Uint32Array(data.buffer));
            if (colors.size < 20) throw Error("Blank canvas");
          }
        }, {view, phase});
        const name = [view.split(" ")[0], phase ? "systole" : "diastole", segment || "healthy"];
        await page.locator("main").screenshot({path:join(dir, name.join("-") + ".png")});
      }
    }
  }
  // Only the unchanged pair qualifies for setup's informational timings.
  const baselineOnly = await page.evaluate(() =>
    panels.length === 2 && panels.every(panel => panel.create === siteModel));
  const session = await page.context().newCDPSession(page);
  for (const [rate, limit] of [[1,4],[4,12]]) {
    await session.send("Emulation.setCPUThrottlingRate", {rate});
    const ms = await page.evaluate(() => {
      const m = window.__cor3d;
      function frame(i) {
        sampleBeat(i % 50 / 50);
        m.step(1/60, 1/60);
        m.draw();
      }
      for (let i=0; i<20; i++) frame(i);
      const start = performance.now();
      for (let i=0; i<100; i++) frame(i);
      return (performance.now() - start) / 100;
    });
    console.log(rate + "× CPU slowdown", ms.toFixed(2), "ms/frame");
    assert(Number.isFinite(ms) && ms > 0, "Invalid frame timing");
    if (ms > limit) {
      const overrun = rate + "× exceeded " + limit + " ms/frame";
      if (baselineOnly) console.log("Baseline only (informational):", overrun);
      else errors.push(overrun);
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.close();
}
