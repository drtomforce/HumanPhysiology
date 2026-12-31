// Create a disposable site for the page checks. Never write into the live checkout.
import {execFileSync} from "node:child_process";
import {mkdtemp,cp,readFile,writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {tmpdir} from "node:os";
import {join,basename} from "node:path";
import {candidate,pages} from "./candidate.mjs";
const root=fileURLToPath(new URL("../../",import.meta.url));
const dir=await mkdtemp(join(tmpdir(),"rotation-"));
await cp(root,dir,{recursive:true,filter:path=>![".git","node_modules"].includes(basename(path))});
for(const name of pages){
  const path=join(dir,"organs",name+".html");
  await writeFile(path,candidate(name,await readFile(path,"utf8")));
}
// The scanner tracks whole functions, including renderer code. Keep changed entries unchecked.
execFileSync(process.execPath,["fact-check/scan.mjs","--update"],{cwd:dir});
console.log(dir);
