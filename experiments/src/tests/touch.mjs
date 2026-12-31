import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import { touchViews } from "../../../tests/touch-view.mjs";

// The experiments turn under a finger exactly as the live pages' do.
export async function checkTouch(browser, base, organ) {
  const dir = new URL("../" + organ + "/", import.meta.url), faults = [];
  if (!existsSync(dir)) return;
  for (const file of readdirSync(dir).filter(f => f.endsWith(".html"))) {
    const n = await touchViews(browser, base + "/" + organ + "/" + file, { bad: m => faults.push(file + ": " + m) });
    assert(n, organ + "/" + file + " has no 3D view");
  }
  assert.deepEqual(faults, []);
}
