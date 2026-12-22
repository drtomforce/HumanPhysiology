// Run with node tests/willis-check.mjs. Test the actual vessel centerlines
// before projection so apparent screen crossings cannot count as junctions.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const read=file=>readFileSync(new URL("../"+file,import.meta.url),"utf8");
const page=read("organs/brain.html");
function section(src,start,end){
  const i=src.indexOf(start), j=src.indexOf(end,i);
  assert.ok(i>=0 && j>i,start);
  return src.slice(i,j);
}
for(const [name,src,renderer] of [
  ["page",page,section(page,"const R3D =","function anatomyCanvas")],
  ["lab",read("lab/brain/physiology.js"),read("lab/shared/r3d.js")]
]){
  const segments=section(src,"const SEG_L =","const SEG_PART =");
  const geometry=section(src,"const arteries=[]","function drawBlood(");
  const vessels=runInNewContext([renderer,segments,geometry,"arteries"].join("\n"));
  const paths=new Map(vessels.map(({id,xyz})=>{
    assert.ok(xyz.every(Number.isFinite),id);
    return [id,Array.from({length:xyz.length/3},(_,i)=>Array.from(xyz.slice(i*3,i*3+3)))];
  }));
  const start=id=>paths.get(id)[0], end=id=>paths.get(id).at(-1);
  const join=(a,b)=>assert.deepEqual(end(a),start(b),name+" "+a+" → "+b);
  assert.deepEqual(start("acom"),end("a1R"));
  assert.deepEqual(end("acom"),end("a1L"));
  for(const side of ["L","R"]){
    for(const [a,b] of [["ica","a1"],["ica","m1"],["a1","a2"],["p1","p2"],["pcom","p2"]])
      join(a+side,b+side);
    join("v"+side,"bas");
    join("bas","p1"+side);
    const origin=start("pcom"+side);
    assert.ok(paths.get("ica"+side).slice(1,-1).some(p=>p.every((x,i)=>x===origin[i])),
      name+" PCom must arise on the ICA before its terminal bifurcation");
    for(const id of ["pcom","a1","ica","p2","m1"])
      assert.ok(paths.get(id+side).every(p=>side==="L"?p[2]>0:p[2]<0),id+side);
  }
  console.log(name+": all Circle of Willis junctions connected");
}
