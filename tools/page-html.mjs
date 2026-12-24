/* A page's HTML with all of its text, for the tools that read the JSON blocks (tools/build-agent-files.mjs,
   fact-check/scan.mjs). The body view keeps the text its first view doesn't need in static/body-text.js, so that the
   page opens sooner; here that text is put back into #body-content and #body-glossary, as the page itself does. */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const BODY_TEXT = "static/body-text.js";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/* the file's one value is plain JSON: from "window.BODY_TEXT = " to the last ";" */
export function bodyText(){
  const js = readFileSync(join(root, BODY_TEXT), "utf8"), mark = "window.BODY_TEXT = ", at = js.indexOf(mark);
  try { return JSON.parse(js.slice(at + mark.length, js.lastIndexOf(";"))); }
  catch (e){ throw new Error(`${BODY_TEXT} does not parse: ${e.message}`); }
}
/* index.html's source → the same with the whole text in its blocks */
export function withBodyText(html){
  const rest = bodyText();
  for (const id of Object.keys(rest)){
    const re = new RegExp(`(<script type="application/json" id="${id}">)([\\s\\S]*?)(</script>)`);
    if (!re.test(html)) throw new Error(`index.html has no #${id} block`);
    html = html.replace(re, (_, open, own, close) => {
      const all = JSON.parse(own), { topics, ...more } = rest[id];
      for (const t in topics){ if (!all.topics[t]) throw new Error(`${BODY_TEXT}: index.html has no topic "${t}"`); Object.assign(all.topics[t], topics[t]); }
      return open + JSON.stringify(Object.assign(all, more)) + close;
    });
  }
  return html;
}
