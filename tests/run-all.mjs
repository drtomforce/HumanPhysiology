#!/usr/bin/env node
/* Runs the whole suite in one go:
     node tests/run-all.mjs               everything: the quick checks, then every tests/*-check.mjs
     node tests/run-all.mjs --quick       only the quick checks (no browser, a few seconds)
     node tests/run-all.mjs heart shock   only checks whose name contains "heart" or "shock"
     node tests/run-all.mjs -j 4          run up to 4 browser checks at a time (default 2)
   The quick checks, in order:
     - node organs/sync-engine.mjs --check       every page has the template's shared engine
     - node explore/sync-questions.mjs --check   the hub and the body's side panel list every question
     - node tools/build-agent-files.mjs --check  llms.txt, text/, data/, the sitemap and the pages' JSON-LD are current
     - node tools/build-experiments.mjs --check  the published experiments match experiments/src/
     - node fact-check/scan.mjs --in-step        the ledger and status.js are in step with the pages
                                                 (rows still unchecked are fine)
     - the offline fact-check tool checks (factcheck-fetch, -net, -scan)
     - the colours inside each body layer (layer-colours-check)
   The browser checks are found by name, so a new tests/<name>-check.mjs is picked up without
   editing this file. Each one serves the repository on its own port, so they can run side by side.
   A check's output is shown only if it fails; the run ends with a table of results and times,
   and exits 1 if anything failed. Some checks time their animations, so with many browsers at once
   (-j 4 on an 8-core machine) heart-sounds, questions and scenario checks can fail from load alone:
   run a failed check again on its own before looking for a bug. */
import { spawn } from "node:child_process";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const quickOnly = args.includes("--quick");
const jAt = args.findIndex(a => a === "-j" || a === "--jobs");
const jobs = jAt >= 0 ? Math.max(1, Number(args[jAt + 1]) || 1) : 2;
const names = args.filter((a, i) => !a.startsWith("-") && !(jAt >= 0 && i === jAt + 1));
const LIMIT_MS = 30 * 60 * 1000;   /* a check that hangs is stopped and counted as failed */
/* longer for checks that are slow by design: focus-check runs every scenario and question of every organ and explore page
   at two sizes (about 20 min on its own, more beside other browsers), and rides-check every stop of 24 rides */
const LIMITS = { "focus-check": 60 * 60 * 1000, "rides-check": 60 * 60 * 1000 };

const OFFLINE = ["factcheck-fetch-check", "factcheck-net-check", "factcheck-scan-check", "layer-colours-check"];
const quick = [
  { name: "sync-engine", cmd: ["organs/sync-engine.mjs", "--check"] },
  { name: "sync-questions", cmd: ["explore/sync-questions.mjs", "--check"] },
  { name: "agent-files", cmd: ["tools/build-agent-files.mjs", "--check"] },
  { name: "experiments", cmd: ["tools/build-experiments.mjs", "--check"] },
  { name: "fact-check ledger", cmd: ["fact-check/scan.mjs", "--in-step"] },
  ...OFFLINE.map(n => ({ name: n, cmd: [`tests/${n}.mjs`] })),
];
const browser = readdirSync(join(root, "tests"))
  .filter(f => f.endsWith("-check.mjs"))
  .map(f => f.slice(0, -4))
  .filter(n => !OFFLINE.includes(n))
  .sort()
  .map(n => ({ name: n, cmd: [`tests/${n}.mjs`] }));

const picked = list => names.length ? list.filter(c => names.some(n => c.name.includes(n))) : list;
const todo = [...picked(quick), ...(quickOnly ? [] : picked(browser))];
if (!todo.length){ console.error(`No check matches ${names.join(", ")}.`); process.exit(2); }

function run(c){
  return new Promise(resolve => {
    const t0 = Date.now();
    const p = spawn(process.execPath, c.cmd, { cwd: root, env: process.env });
    let out = "";
    p.stdout.on("data", d => out += d);
    p.stderr.on("data", d => out += d);
    const limit = LIMITS[c.name] || LIMIT_MS;
    const timer = setTimeout(() => { out += `\n(stopped after ${limit / 60000} min)`; p.kill("SIGKILL"); }, limit);
    p.on("close", code => { clearTimeout(timer); resolve({ ...c, ok: code === 0, code, out, s: (Date.now() - t0) / 1000 }); });
  });
}

const fmt = s => s < 60 ? `${s.toFixed(1)} s` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`;
const results = [];
function report(r){
  results.push(r);
  console.log(`${r.ok ? "ok  " : "FAIL"}  ${r.name.padEnd(24)} ${fmt(r.s).padStart(12)}`);
  if (!r.ok) console.log(r.out.trimEnd().split("\n").map(l => "      " + l).join("\n") + "\n");
}

const t0 = Date.now();
/* the quick checks first, one at a time: if the engine or the ledger is out of step, that is the first thing to fix */
for (const c of todo.filter(c => quick.includes(c))) report(await run(c));
const queue = todo.filter(c => !quick.includes(c));
await Promise.all(Array.from({ length: Math.min(jobs, queue.length) }, async () => {
  while (queue.length) report(await run(queue.shift()));
}));

const failed = results.filter(r => !r.ok);
console.log(`\n${results.length - failed.length} of ${results.length} passed in ${fmt((Date.now() - t0) / 1000)}` +
  (failed.length ? `; failed: ${failed.map(r => r.name).join(", ")}` : "."));
process.exit(failed.length ? 1 : 0);
