#!/usr/bin/env node
/* Lab work on the 3D rides happens in lab/rides/, a copy of the live rides/ (engine, rides, check). This script keeps it current:
     node lab/copy-rides.mjs             make the copy, or bring the one there up to date: changes made to rides/ since
                                         are merged into the lab's own, and any clash is marked in the file as git does
     node lab/copy-rides.mjs --check     only say whether the copy is up to date (exit 1 if not; no copy is fine)
     node lab/copy-rides.mjs --promote   owner only: put the lab's version in rides/ and remove the copy
   It reads rides/ as last committed (HEAD), so merge main first. lab/rides/COPIED_FROM holds the commit of the last copy.
   The copy lies one folder deeper, so links to the site's own folders get one more "../", and lose it again on promotion. */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."), LIVE = join(root, "rides"), LAB = join(root, "lab/rides"), MARK = join(LAB, "COPIED_FROM");
const git = (...a) => execFileSync("git", a, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 });
const stop = m => { console.error(m); process.exit(1); };
const linked = /\.(html|css)$/, deeper = (f, s) => linked.test(f) ? s.replace(/(["'(])\.\.\/\.\.\/(static\/|organs\/|index\.html)/g, "$1../../../$2") : s, back = (f, s) => linked.test(f) ? s.replace(/(["'(])\.\.\/\.\.\/\.\.\/(static\/|organs\/|index\.html)/g, "$1../../$2") : s;
/* rides/ as a commit has it, by path */
const at = commit => new Map(git("ls-tree", "-r", "-z", "--name-only", commit, "--", "rides").split("\0").filter(Boolean).map(f => [f.slice(6), deeper(f, git("show", `${commit}:${f}`))]));
const lab = () => readdirSync(LAB, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => join(e.parentPath, e.name).slice(LAB.length + 1).replaceAll("\\", "/")).filter(f => f !== "COPIED_FROM");
const put = (dir, f, text) => { const to = join(dir, f); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, text); };

const arg = process.argv[2]; if (arg && !["--check", "--promote"].includes(arg)) stop(`Unknown option ${arg}`);
const head = git("rev-parse", "HEAD").trim(), copied = existsSync(MARK) ? readFileSync(MARK, "utf8").trim() : null;
if (existsSync(LAB) && !copied) stop("lab/rides/ has no COPIED_FROM, so its starting point is unknown. Move it away and run this again.");
if (copied) try { git("cat-file", "-e", `${copied}^{commit}`); } catch { stop(`The commit of the last copy, ${copied}, isn't in this clone. Fetch the full history: git fetch --unshallow origin`); }
/* what the live rides changed since the copy was made */
const moved = copied ? git("diff", "--name-only", copied, "HEAD", "--", "rides").split("\n").filter(Boolean) : [];

if (arg === "--check"){
  if (!copied) console.log("No copy of the rides in the lab.");
  else if (moved.length) stop(`lab/rides/ is behind rides/ (${moved.length} files). Run: node lab/copy-rides.mjs`);
  else console.log("lab/rides/ is up to date with rides/.");
} else if (arg === "--promote"){
  if (!copied) stop("There is no lab/rides/ to promote.");
  if (moved.length) stop("lab/rides/ is behind rides/. Run node lab/copy-rides.mjs, check the rides again, then promote.");
  if (git("status", "--porcelain", "--", "rides", "lab/rides")) stop("Commit the changes in rides/ and lab/rides/ first, so nothing is lost.");
  const files = lab(), clash = files.filter(f => /^(<{7}|>{7}) /m.test(readFileSync(join(LAB, f), "utf8"))); if (clash.length) stop(`Clashes still marked in: ${clash.join(", ")}`);
  for (const f of at("HEAD").keys()) if (!files.includes(f)) rmSync(join(LIVE, f));
  for (const f of files) put(LIVE, f, back(f, readFileSync(join(LAB, f), "utf8")));
  rmSync(LAB, { recursive: true }); console.log("rides/ now has the lab's version, and lab/rides/ is gone. See the changes with git diff, then run node tests/run-all.mjs ride");
} else {
  if (git("status", "--porcelain", "--", "rides")) stop("rides/ has changes that aren't committed. Commit them first: the copy is made from the last commit.");
  const now = at("HEAD"), was = copied ? at(copied) : new Map(), clashes = [];
  for (const f of new Set([...now.keys(), ...was.keys()])){
    const file = join(LAB, f), base = was.get(f), live = now.get(f), mine = existsSync(file) ? readFileSync(file, "utf8") : undefined;
    if (live === base || live === mine) continue;                      /* only the lab changed it, or both alike */
    if (mine === base){ if (live === undefined) rmSync(file); else put(LAB, f, live); continue; }
    if (live === undefined || mine === undefined){ clashes.push(`${f} (removed in ${live === undefined ? "rides/" : "the lab"}, changed in ${live === undefined ? "the lab" : "rides/"})`); continue; }
    const dir = mkdtempSync(join(tmpdir(), "ride-")); put(dir, "lab", mine); put(dir, "base", base || ""); put(dir, "live", live);
    let text; try { text = execFileSync("git", ["merge-file", "-p", "lab", "base", "live"], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); }
    catch (e) { if (!(e.status > 0 && e.status < 128)) throw e; text = e.stdout; clashes.push(f); }
    put(LAB, f, text); rmSync(dir, { recursive: true });
  }
  writeFileSync(MARK, head + "\n"); console.log(`lab/rides/ is up to date with rides/ at ${head.slice(0, 7)}.`);
  if (clashes.length) stop(`Settle these by hand:\n  ${clashes.join("\n  ")}`);
}
