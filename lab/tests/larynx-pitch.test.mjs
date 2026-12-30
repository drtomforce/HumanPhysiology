import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const reader=vm.runInNewContext(readFileSync(new URL("../larynx/pitch.js",import.meta.url),"utf8")+"\npitchReader");
for(const rate of [44100,48000,96000]){
  test("short steady vowels and unvoiced samples at "+rate+" Hz",()=>{
    const read=reader(rate),data=new Float32Array(4096);
    assert.equal(read(data),0);
    assert.equal(read(data.fill(.1)),0);
    let seed=5;
    for(let i=0;i<data.length;i++){
      seed=1664525*seed+1013904223>>>0;
      data[i]=seed/4294967296-.5;
    }
    assert.equal(read(data),0);
    for(const hz of [76,98,130,160,197,245,310,380,415]){
      for(let i=0;i<data.length;i++){
        const a=2*Math.PI*hz*i/rate;
        data[i]=.22*Math.sin(a)+.31*Math.sin(2*a)+.17*Math.sin(3*a+.1);
      }
      const measured=read(data);
      assert(Math.abs(measured-hz)<1.5,hz+" read as "+measured);
      assert.equal(read(data.map(x=>x*.0001)),0);
    }
  });
}
