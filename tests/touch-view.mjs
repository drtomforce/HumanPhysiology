/* Used by tests/touch-view-check.mjs (live pages and rides) and lab/tests/touch.mjs (the lab): real touches on
   every 3D canvas of a page, which must all turn alike. The gesture is R3D.turnable. For each canvas:
     - one finger, 40 px right and 30 px down, turns the model 18° right and tips its top 13.5° forward;
     - a second finger adds nothing, and the page doesn't scroll;
     - a tap turns nothing;
     - a touch stops the spin.
   Inside a ride the reader's head turns instead, so the scene still follows the finger, at 0.25° for each pixel.
   The page's cameras are found through R3D.scene, which every model calls with its own. */
export async function touchViews(browser, url, { prepare = async () => {}, bad }){
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
  page.on("pageerror", e => bad(e.message));
  await page.addInitScript(() => { window.__cams = []; window.__turnable = []; localStorage.setItem("hp.guide", JSON.stringify({ seen: true, view: "full" })); });
  await page.route("**/*", async route => {
    if (!/\.html|r3d\.js|ride\.js|baseline\.js/.test(route.request().url())) return route.continue();
    const res = await route.fetch(), body = await res.text();
    await route.fulfill({ response: res, body: body
      .replace(/function scene\((\w+)([^)]*)\)\s*\{/, (m, cam) => m + `__cams.push(${cam});`)
      .replace(/^(  const cam = )(\{ yaw: -14.*ghost.*\});$/m, "$1$2; __cams.push(cam);")   /* the lab's original heart has a renderer of its own */
      .replace(/^function view\(node, trip.*look = .*\{$/m, m => m + " __cams.push(look); look.inside = true;")
      .replace(/function turnable\(node[^\n]*\{\n/, m => m + "  __turnable.push(node);\n") });
  });
  await page.goto(url); await page.waitForTimeout(500);
  await prepare(page);
  const frame = () => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const count = await page.evaluate(() => __turnable.length), touch = (type, ...points) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) }).then(frame);
  for (let i = 0; i < count; i++){
    const id = await page.evaluate(i => {
      const n = __turnable[i];
      /* a ride shows its organ from outside in the place of the view from inside */
      if (window.__ride?.mode){ __ride.mode = n.id === "outside" ? "outside" : "ride"; __ride.sync(); __ride.draw(); }
      n.scrollIntoView({ block: "center", behavior: "instant" });
      return n.id || n.dataset.exportName || "canvas " + i;
    }, i);
    await page.waitForTimeout(150);
    const box = await page.evaluate(i => { const r = __turnable[i].getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }, i);
    if (!box[2]){ bad(`${id} is not on screen`); continue; }
    const home = () => page.evaluate(() => { window.__was = new Map(__cams.map(c => [c, [c.yaw, c.pitch]])); for (const c of new Set(__cams)){ c.spin = false; c.yaw = c.pitch = 0; if ("ty" in c) c.ty = c.tp = 0; } }).then(frame).then(() => page.evaluate(() => { window.__at = new Map(__cams.map(c => [c, [c.yaw, c.pitch]])); }));
    const turned = () => page.evaluate(() => [[...new Set(__cams)].filter(c => __at.has(c) && !(__was.get(c).join() === [c.yaw, c.pitch].join()) && (Math.abs(c.yaw - __at.get(c)[0]) > .01 || Math.abs(c.pitch - __at.get(c)[1]) > .01)).map(c => c.inside ? [-c.yaw * 1.8, c.pitch * 1.8] : [c.yaw, c.pitch]), scrollY]);
    const x = box[0] + box[2] / 2, y = box[1] + box[3] / 2;
    /* spinning, a touch stops it */
    await page.evaluate(() => { for (const c of new Set(__cams)) if ("spin" in c) c.spin = true; }); await page.waitForTimeout(150);
    const before = await page.evaluate(() => [...new Set(__cams)].filter(c => c.spin).length);
    await touch("touchStart", [x, y]); await touch("touchEnd");
    if (id !== "inside" && before && await page.evaluate(() => [...new Set(__cams)].filter(c => c.spin).length) >= before) bad(`${id}: a touch doesn't stop the spin`);
    await page.waitForTimeout(250);
    await home(); const [, top] = await turned();
    await touch("touchStart", [x, y]);
    for (let k = 1; k <= 5; k++) await touch("touchMove", [x + 8 * k, y + 6 * k]);
    const [one, scrolled] = await turned();
    if (one.length !== 1 || Math.abs(one[0][0] - 18) > .6 || Math.abs(one[0][1] - 13.5) > .6) bad(`${id}: one finger turned it ${JSON.stringify(one)}, not [[18,13.5]]`);
    if (scrolled !== top) bad(`${id}: the page scrolled by ${scrolled - top}`);
    await touch("touchStart", [x + 40, y + 30], [x - 60, y]);
    await touch("touchMove", [x + 40, y + 30], [x - 90, y + 50]);
    const [two] = await turned();
    if (JSON.stringify(two) !== JSON.stringify(one)) bad(`${id}: a second finger turned it to ${JSON.stringify(two)}`);
    await touch("touchEnd"); await home();
    await touch("touchStart", [x, y]); await touch("touchMove", [x + 2, y + 2]); await touch("touchEnd"); await page.waitForTimeout(250);
    const [tapped] = await turned();
    if (tapped.length) bad(`${id}: a tap turned it to ${JSON.stringify(tapped)}`);
    await page.keyboard.press("Escape");
  }
  await ctx.close();
  return count;
}
