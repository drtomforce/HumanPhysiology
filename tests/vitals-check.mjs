#!/usr/bin/env node
/* data/vitals.json is current: runs node tools/build-vitals.mjs --check, which opens the body view in headless
   Chromium, takes the Export menu's "Vitals through the day" and compares it with the file (the page must also
   raise no errors). Needs the playwright package. Fix a failure with node tools/build-vitals.mjs. */
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const r = spawnSync(process.execPath, [join(root, "tools/build-vitals.mjs"), "--check"], { cwd: root, stdio: "inherit" });
process.exit(r.status ?? 1);
