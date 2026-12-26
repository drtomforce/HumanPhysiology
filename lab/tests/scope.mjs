import { execFileSync } from "node:child_process";

export function timingScope(organs, requested, paths) {
  for (const name of requested) {
    if (!organs.includes(name)) throw Error("Unknown organ: " + name);
  }
  if (!requested.length || paths.some(p => p.startsWith("lab/shared/"))) return organs;
  return organs.filter(name => requested.includes(name) ||
    (["brain","kidneys","eyes","ears","lungs","pancreas","liver","spleen","gut","throat","muscles"].includes(name) && paths.includes("lab/experiment.js")) ||
    paths.some(p=>p.startsWith("lab/"+name+"/") && p.endsWith(".js")) ||
    (["brain","kidneys","ears","pancreas","liver","spleen","gut","throat","muscles"].includes(name) && paths.includes("lab/whole.js")));
}

// Include committed branch changes, staged and unstaged edits and new files.
// Missing history must never silently narrow the regression check.
export function changedPaths() {
  const git = (...args) => execFileSync("git", args, {
    cwd: new URL("../../", import.meta.url), encoding:"utf8", stdio:["ignore","pipe","pipe"]
  }).trimEnd();
  try {
    const base = git("merge-base", "HEAD", "origin/main");
    return [
      git("diff", "--no-renames", "--name-only", base, "--", "lab"),
      git("ls-files", "--others", "--exclude-standard", "--", "lab")
    ].join("\n").split("\n");
  } catch {
    console.warn("Cannot compare against origin/main. Timing all organs.");
    return ["lab/shared/"];
  }
}
