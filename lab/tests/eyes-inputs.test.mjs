import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

test("both pupils track the illuminated eye's afferent input",()=>{
  const source = readFileSync(new URL("../eyes/inputs.js",import.meta.url),"utf8");
  const {P,pupils} = runInNewContext(source+"\n;({P,pupils})");
  for(const lesion of ["none","lon"]){
    P.lesion = lesion;
    const [off,left,right] = ["off","L","R"].map(side=>pupils(P,side));
    for(const state of [off,left,right]){
      assert.equal(state.L,state.R);
      assert.equal(state.rapd,lesion==="lon"?"L":null);
    }
    assert(off.L>left.L && off.L>right.L);
    if(lesion==="lon") assert(left.L>right.L);
    else assert.equal(left.L,right.L);
  }
});
