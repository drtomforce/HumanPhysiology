import test from "node:test";
import assert from "node:assert/strict";
import { timingScope } from "./scope.mjs";

const organs = ["throat", "larynx"];
test("a larynx run skips throat timing, while a full run times both", () => {
  const paths = ["lab/larynx/model.js", "lab/index.html"];
  assert.deepEqual(timingScope(organs, ["larynx"], paths), ["larynx"]);
  assert.deepEqual(timingScope(organs, [], paths), organs);
  assert.deepEqual(timingScope(organs, ["throat"], []), ["throat"]);
  assert.throws(() => timingScope(organs, ["throats"], []), /Unknown organ/);
});
test("shared files and edits to another model expand the required benchmarks", () => {
  for (const path of ["lab/shared/r3d.js", "lab/shared/style.css", "lab/throat/model.js"]) {
    assert.deepEqual(timingScope(organs, ["larynx"], [path]), organs);
  }
});
test("shared controls and an equation change run the benchmarks of the models that use them",()=>{
  const models=["larynx","skin","brain","throat","muscles"];
  assert.deepEqual(timingScope(models,["larynx"],["lab/whole.js"]),["larynx","brain","throat","muscles"]);
  assert.deepEqual(timingScope(models,["larynx"],["lab/experiment.js"]),["larynx","throat","muscles"]);
  assert.deepEqual(timingScope(models,["brain"],["lab/muscles/simulation.js"]),["brain","muscles"]);
});
