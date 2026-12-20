import { checkLungs } from "./lungs.mjs";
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
// Switch to "performance" when optimisation starts, before changing geometry.
const stage = "performance";
const median = values => [...values].sort((a,b) => a-b)[Math.floor(values.length/2)];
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
  assert(await page.evaluate(() => panels[0].create === siteModel && panels[1].create === labModel));
  for (const segment of ["", "ladProx"]) {
    await page.selectOption("#segment", segment);
    for (const view of ["Front", "Left side", "Back"]) {
      for (const phase of [0, .4]) {
        const identical = await page.evaluate(({view, phase}) => {
          let reference;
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
            if (reference) return data.length === reference.length && data.every((v,i) => v === reference[i]);
            reference = data;
          }
        }, {view, phase});
        const name = [view.split(" ")[0], phase ? "systole" : "diastole", segment || "healthy"];
        await page.locator("main").screenshot({path:join(dir, name.join("-") + ".png")});
        if (stage === "extraction" && !identical) errors.push("Pixel mismatch " + name.join("-"));
      }
    }
  }
  const full = await page.evaluate(() => __cor3d.faceCount);
  assert(full > 0 && full <= 5000);
  assert((await readFile(new URL("../heart/model.js", import.meta.url))).length <= 60000);
  const session = await page.context().newCDPSession(page);
  for (const [rate, limit] of [[1,4],[4,12]]) {
    await session.send("Emulation.setCPUThrottlingRate", {rate});
    // Alternate order to distribute warm-up and scheduling effects across models.
    const [site, lab] = await page.evaluate(() => {
      const samples = [[], []];
      for (let round = -1; round < 7; round++) {
        for (const index of round % 2 ? [1,0] : [0,1]) {
          const m = panels[index].model;
          const start = performance.now();
          for (let i=0; i<50; i++) {
            sampleBeat(i / 50);
            m.step(1/60, 1/60);
            m.draw();
          }
          if (round >= 0) samples[index].push((performance.now() - start) / 50);
        }
      }
      return samples;
    });
    const count = await page.evaluate(() => __cor3d.faceCount);
    console.log("Lab faces", count);
    if (rate === 1) assert.equal(count, full, "Desktop timing must use full quality");
    assert([...site, ...lab].every(ms => Number.isFinite(ms) && ms > 0));
    console.log(rate + "× median ms/frame, site", median(site).toFixed(2), "lab", median(lab).toFixed(2));
    if (stage === "extraction") {
      // Require consistent direction and a gap larger than twice the typical paired variation.
      const gaps = lab.map((ms,i) => ms - site[i]);
      const gap = median(gaps);
      const noise = median(gaps.map(d => Math.abs(d - gap)));
      if (gaps.filter(d => d > 0).length >= 6 && gap > 2 * noise)
        errors.push(rate + "× repeatable slowdown: " + gap.toFixed(2) + " ms/frame");
    } else if (median(lab) > limit) {
      errors.push(rate + "× exceeded " + limit + " ms/frame");
    }
  }
  await session.send("Emulation.setCPUThrottlingRate", {rate:1});
  await page.setViewportSize({width:390,height:844});
  await page.goto("http://127.0.0.1:" + server.address().port + "/heart/index.html?fixed");
  await page.locator("#corCanvas").scrollIntoViewIfNeeded();
  assert(await page.evaluate(full => {
    const m = window.__cor3d;
    m.step(0,1);
    m.draw();
    const c = m.node;
    return m.low && m.faceCount > 0 && m.faceCount < full &&
      document.documentElement.scrollWidth <= innerWidth &&
      c.getContext("2d").getImageData(0,0,c.width,c.height).data.some(x => x);
  }, full));
  await page.locator("#lab").screenshot({path:join(dir,"phone.png")});
  await page.emulateMedia({colorScheme:"dark", reducedMotion:"reduce"});
  await page.waitForFunction(() => !window.__cor3d.cam.spin);
  const yaw = await page.evaluate(() => window.__cor3d.cam.ty);
  await page.locator("#corCanvas").press("ArrowRight");
  await page.selectOption("#dom","co");
  await page.selectOption("#segment","ladProx");
  await page.locator("#corCanvas").scrollIntoViewIfNeeded();
  await page.evaluate(yaw => {
    const m = window.__cor3d;
    if (m.cam.spin || m.cam.ty !== yaw + 20 || S.dom !== "co") throw Error("Input mismatch");
    sampleBeat(.4);
    m.step(0,20);
    m.draw();
    // The top panel must be completely outside the phone viewport.
    const site = panels[0];
    if (site.model.node.getBoundingClientRect().bottom > 0) throw Error("Site still visible");
    site.model.draw = () => { throw Error("Offscreen draw"); };
    site.frame(.016,.016);
  }, yaw);
  await page.locator("#lab").screenshot({path:join(dir,"phone-dark.png")});
  assert.deepEqual(errors, []);
  await checkLungs(browser,"http://127.0.0.1:"+server.address().port,dir);
} finally {
  await browser.close();
  server.close();
}
