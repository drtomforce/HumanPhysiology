/* The live pages open in the Simple view, with a welcome card on the body's first visit (the guide,
   IMPROVEMENTS.md §10). The checks written for the whole page test the Full view, so:
     import { fullView } from "./full-view.mjs";
     const browser = fullView(await chromium.launch());
   makes every page the browser opens start in Full with the welcome already seen, unless the page has
   chosen a view itself. tests/guide-check.mjs and tests/focus-check.mjs test Simple, and don't use it. */
const STATE = JSON.stringify({ seen: true, view: "full" });
const init = s => { try { if (!localStorage.getItem("hp.guide")) localStorage.setItem("hp.guide", s); } catch(e){} };

export function fullView(browser){
  const newContext = browser.newContext.bind(browser);
  browser.newContext = async (...a) => { const ctx = await newContext(...a); await ctx.addInitScript(init, STATE); return ctx; };
  /* browser.newPage() makes a context of its own, closed with the page */
  browser.newPage = async (...a) => {
    const ctx = await browser.newContext(...a), page = await ctx.newPage(), close = page.close.bind(page);
    page.close = async (...b) => { await close(...b); await ctx.close(); };
    return page;
  };
  return browser;
}
