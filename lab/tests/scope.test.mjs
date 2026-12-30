import test from "node:test";
import assert from "node:assert/strict";
import { timingScope } from "./scope.mjs";

const organs = ["brain", "larynx"];
test("a larynx run skips brain timing, while a full run times both", () => {
  const paths = ["lab/larynx/model.js", "lab/index.html"];
  assert.deepEqual(timingScope(organs, ["larynx"], paths), ["larynx"]);
  assert.deepEqual(timingScope(organs, [], paths), organs);
  assert.deepEqual(timingScope(organs, ["brain"], []), ["brain"]);
  assert.throws(() => timingScope(organs, ["brains"], []), /Unknown organ/);
});
test("shared files and edits to another model expand the required benchmarks", () => {
  for (const path of ["lab/shared/r3d.js", "lab/shared/style.css", "lab/brain/model.js"]) {
    assert.deepEqual(timingScope(organs, ["larynx"], [path]), organs);
  }
});
test("shared controls and an equation change run the benchmarks of the models that use them",()=>{
  const models=["larynx","skin","brain"];
  assert.deepEqual(timingScope(models,["larynx"],["lab/whole.js"]),["larynx","brain"]);
  assert.deepEqual(timingScope(models,["brain"],["lab/experiment.js"]),["larynx","brain"]);
  assert.deepEqual(timingScope(models,["brain"],["lab/skin/model.js"]),["skin","brain"]);
});
