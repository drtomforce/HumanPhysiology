import test from "node:test";
import assert from "node:assert/strict";
import { timingScope } from "./scope.mjs";

const organs = ["heart", "lungs"];
test("a lung run skips heart timing, while a full run times both", () => {
  const paths = ["lab/lungs/model.js", "lab/index.html"];
  assert.deepEqual(timingScope(organs, ["lungs"], paths), ["lungs"]);
  assert.deepEqual(timingScope(organs, [], paths), organs);
  assert.deepEqual(timingScope(organs, ["heart"], []), ["heart"]);
  assert.throws(() => timingScope(organs, ["lung"], []), /Unknown organ/);
});
test("shared files and edits to another model expand the required benchmarks", () => {
  for (const path of ["lab/shared/r3d.js", "lab/shared/style.css", "lab/heart/model.js"]) {
    assert.deepEqual(timingScope(organs, ["lungs"], [path]), organs);
  }
});
test("whole-organ controls and close-up changes run their organ benchmarks",()=>{
  const models=["lungs","brain","kidneys","ears"];
  assert.deepEqual(timingScope(models,["lungs"],["lab/whole.js"]),models);
  assert.deepEqual(timingScope(models,["brain"],["lab/kidneys/closeup.js"]),["brain","kidneys"]);
});
