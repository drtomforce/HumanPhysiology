import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { checkTouch } from "./touch.mjs";
import { changedPaths, timingScope } from "./scope.mjs";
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
// A model in development: import its check from ./<organ>.mjs and add it here, as <organ>: check.
import { checkHeart } from "./heart.mjs";
const checks = {heart: checkHeart};
if (!Object.keys(checks).length) { console.log("No model in the lab."); process.exit(); }
const timed = timingScope(Object.keys(checks), process.argv.slice(2), changedPaths());
console.log("Timing:", timed.join(", "));
const dir = mkdtempSync(join(tmpdir(), "organ-lab-"));
console.log("Screenshots:", dir);
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  if (path === "/favicon.ico") return res.writeHead(204).end();
  const type = {js:"text/javascript", css:"text/css", html:"text/html"}[path.split(".").pop()];
  try {
    // Pages import the site's version stamp from static/, which sits beside lab/.
    const data = await readFile(new URL((path === "/experiments/src/larynx/style.css" || path.startsWith("/static/") || path === "/organs/heart.html" ? "../.." : "..") + path, import.meta.url));
    res.writeHead(200, {"Content-Type": type + "; charset=utf-8"}).end(data);
  } catch { res.writeHead(404).end(); }
});
try {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const base = "http://127.0.0.1:" + server.address().port;
  for (const [name, check] of Object.entries(checks)) {
    const browser = await chromium.launch(existsSync("/usr/bin/chromium") ?
      { executablePath: "/usr/bin/chromium" } : {});
    try {
      await check(browser, base, dir, timed.includes(name));
      await checkTouch(browser, base, name);
      console.log(name, timed.includes(name) ? "checks and timing passed" : "checks passed (timing skipped)");
    } catch (error) {
      console.error(name, error);
      process.exitCode = 1;
    } finally {
      await browser.close();
    }
  }
} finally {
  server.close();
}
