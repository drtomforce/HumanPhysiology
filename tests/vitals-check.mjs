#!/usr/bin/env node
/* The numbers written in index.html, which a tool that runs no scripts reads, are the model's at the time written there;
   and data/vitals.json is current: runs node tools/build-vitals.mjs --check, which opens the body view in headless
   Chromium, takes the Export menu's "Vitals through the day" and compares it with the file (the page must also
   raise no errors). Needs the playwright package. Fix a failure with node tools/build-vitals.mjs. */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const html = readFileSync(join(root, "index.html"), "utf8");
const written = id => (html.match(new RegExp(`id="${id}"[^>]*>([^<]*)<`)) || [])[1];
const time = written("mTime"), row = JSON.parse(readFileSync(join(root, "data/vitals.json"), "utf8")).rows.find(r => r.time === time);
if (!row){ console.error(`index.html says ${time}, which is not a time in data/vitals.json`); process.exit(1); }
const at0 = v => v.toFixed(0);
const expected = {
  mPhase: row.phase, vHr: at0(row.heart_rate_bpm), vSv: `${at0(row.stroke_volume_ml)} mL/beat`, vBr: at0(row.breathing_rate_breaths_min),
  vVt: `${at0(row.tidal_volume_ml)} mL/breath`, vGlu: row.blood_glucose_mmol_l.toFixed(1), vTemp: row.core_temperature_c.toFixed(1),
  vBp: `${at0(row.systolic_blood_pressure_mmhg)}/${at0(row.diastolic_blood_pressure_mmhg)}`, vCo: row.cardiac_output_l_min.toFixed(1),
  vSat: `${at0(row.arterial_o2_saturation_pct)} → ${at0(row.mixed_venous_o2_saturation_pct)}`
};
const wrong = Object.entries(expected).filter(([id, v]) => written(id) !== v);
if (wrong.length){
  console.error(`index.html's numbers before its scripts run are not the model's at ${time}:\n` + wrong.map(([id, v]) => `  #${id}: ${written(id)}, should be ${v}`).join("\n"));
  process.exit(1);
}

const r = spawnSync(process.execPath, [join(root, "tools/build-vitals.mjs"), "--check"], { cwd: root, stdio: "inherit" });
process.exit(r.status ?? 1);
