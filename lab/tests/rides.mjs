import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const read = path => readFile(new URL(path, import.meta.url), "utf8");

export async function checkRides(browser, base, dir, timed = true) {
  const live = await read("../../organs/heart.html");
  for (const [, string] of (await read("../rides/texts.js")).matchAll(/("(?:[^"\\]|\\.)*")/g)) assert(live.includes(string), "Text not on the live page: " + string);
  let size = 0; for (const f of ["shared/ride.js", "shared/ride-controls.js", "rides/recording.js", "rides/right-heart.js", "rides/page.js"]) size += (await read("../" + f)).length;
  assert(size <= 60000, "Too large: " + size);

  const errors = [], open = async (options, query = "?fixed") => {
    const page = await browser.newPage(options); page.setDefaultTimeout(8000);
    page.on("pageerror", e => errors.push(e.stack)); page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
    await page.goto(base + "/rides/index.html" + query); return page;
  };
  const page = await open({ viewport: { width: 1000, height: 1200 } });

  // The way: never through a wall, a strand or a shut valve.
  const checkWay = async () => { const page = await open({ viewport: { width: 1000, height: 1200 } }); const way = await page.evaluate(() => {
    const out = [], n = 400, far = (a, b) => Math.hypot(...a.map((v, k) => v - b[k])), at = q => { const P = [0,0,0]; trip.place(q, P, 0); return P; };
    const segment = (p, a, b) => { const d = b.map((v, k) => v - a[k]), l = d.reduce((s, x) => s + x * x, 0), t = Math.min(1, Math.max(0, d.reduce((s, x, k) => s + x * (p[k] - a[k]), 0) / l)); return far(p, a.map((v, k) => v + d[k] * t)); };
    let before = null, last = -1, doors = 0;
    for (let i = 0; i <= n; i++) {
      const t = trip.start + (trip.end - trip.start) * i / n; Recording.show(t); inside.draw(t);
      const s = trip.position(t), now = { eye: Math.max(0, s - trip.lag), traveller: s };
      if (s < last - 1e-9) out.push(["goes back", t]); last = s;
      for (const who of ["eye", "traveller"]) {
        const p = trip.path.at(now[who]), room = trip.roomAt(now[who]);
        if (before) for (const [door, a, b] of trip.doors) if (before[who] < door && now[who] >= door) {
          doors++; const portal = trip.portals.find(x => x.rooms[0] === a && x.rooms[1] === b);
          if (far(p, portal.ring.c) > portal.r * .5) out.push([who, "misses", portal.id]);
          if (portal.valve && portal.valve.open(t) < .85) out.push([who, "through a shut valve", portal.id, portal.valve.open(t)]);
        }
        // in a doorway the opening itself is the limit
        const doorway = trip.portals.some(x => { const d = p.map((v, k) => v - x.ring.c[k]), along = d.reduce((s, v, k) => s + v * x.dir[k], 0); return Math.abs(along) < .2 && Math.sqrt(Math.max(0, d.reduce((s, v) => s + v * v, 0) - along * along)) < x.r * .7; });
        if (i % 2 === 0 && !doorway && trip.clearance(room, p) < .05) out.push([who, "at the wall of", room, +t.toFixed(3), trip.clearance(room, p)]);
        for (const o of trip.rooms.flatMap(r => r.objects || [])) for (const x of o.strands(t)) if (segment(p, x.a, x.b) < x.w / 2 + .012) out.push([who, "through a strand", room, +t.toFixed(3), x.w]);
        for (const x of trip.portals) if (x.leaf) for (const q of x.leaf.pts) if (far(at(q), p) < .02) out.push([who, "through a leaflet of", x.id, +t.toFixed(3)]);
      }
      before = now;
    }
    if (doors !== 8) out.push(["doors", doors]);
    return out.slice(0, 12);
  });
  assert.deepEqual(way, []); await page.close(); };

  // The valves are the simulation's, and each stop is where its name says.
  const stops = await page.evaluate(() => trip.stops.map(s => { ride.to(s.t); return [s.id, trip.roomAt(trip.position(s.t)), Heart.S.Qmv > 2, +Recording.avOpen(s.t).toFixed(1), +Recording.slOpen(s.t).toFixed(1)]; }));
  assert.deepEqual(stops.map(s => s[0]), ["svc","ra","tricuspid","rv","pulmonaryValve","pulmonaryTrunk"]);
  assert.deepEqual([stops[2][3], stops[4][4], stops[3][3], stops[5][4]], [0, 0, 1, 1], "Shut on arrival, open once through");

  // Holes, flashes, sudden turns and roll, frame by frame at the ride's own speed.
  const checkFilm = async () => { const page = await open({ viewport: { width: 1000, height: 1200 } }); const film = await page.evaluate(() => {
    const W = 100, H = 78, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d", { willReadFrequently: true }), out = { change: 0, turn: 0, roll: 0, holes: 0, where: {} };
    const shot = t => { Recording.show(t); inside.draw(t); x.drawImage(inside.node, 0, 0, W, H); return x.getImageData(0, 0, W, H).data; };
    const n = Math.round((trip.end - trip.start) * 30 * 60), angle = (a, b) => Math.acos(Math.min(1, a.reduce((s, v, k) => s + v * b[k], 0))) * 180 / Math.PI * 60;
    let prev = null, f0 = null, u0 = null;
    for (let i = 0; i <= n; i++) {
      const t = trip.start + (trip.end - trip.start) * i / n, d = shot(t), { f, u } = inside.eye;
      if (prev) {
        let s = 0; for (let k = 0; k < d.length; k += 4) s += Math.abs(d[k] - prev[k]) + Math.abs(d[k+1] - prev[k+1]) + Math.abs(d[k+2] - prev[k+2]); s /= W * H * 3;
        if (s > out.change) { out.change = s; out.where.change = t; }
        const turn = angle(f0, f); if (turn > out.turn) { out.turn = turn; out.where.turn = t; }
        // roll: how far "up" turns about the line of sight
        const side = [f0[1]*u0[2]-f0[2]*u0[1], f0[2]*u0[0]-f0[0]*u0[2], f0[0]*u0[1]-f0[1]*u0[0]], roll = Math.abs(Math.asin(u.reduce((s, v, k) => s + v * side[k], 0))) * 180 / Math.PI * 60;
        if (roll > out.roll) { out.roll = roll; out.where.roll = t; }
      }
      prev = d.slice(); f0 = f.slice(); u0 = u.slice();
    }
    // whatever no wall covers shows up in green, also when the reader looks around
    inside.holes = "#00ff00";
    for (let i = 0; i <= 60; i++) for (const [yaw, pitch] of [[0,0],[-60,0],[60,0],[110,0],[-110,0],[0,60],[0,-60]]) {
      inside.look.yaw = yaw; inside.look.pitch = pitch; const t = trip.start + (trip.end - trip.start) * i / 60, d = shot(t);
      let g = 0; for (let k = 0; k < d.length; k += 4) if (d[k+1] > 200 && d[k] < 90 && d[k+2] < 90) g++;
      if (g / (W * H) > .004) (out.list ||= []).push([+t.toFixed(2), yaw, pitch, inside.eye.room, +(g / (W * H)).toFixed(3)]);
      if (g / (W * H) > out.holes) { out.holes = g / (W * H); out.where.holes = [t, yaw, pitch, inside.eye.room]; }
    }
    inside.holes = null; inside.look.yaw = inside.look.pitch = 0;
    // forwards or backwards, the same moment gives the same picture
    const a = shot(.5).slice(); for (const t of [1.1, .9, .7]) shot(t); const b = shot(.5); out.same = a.every((v, k) => v === b[k]);
    return out;
  });
  console.log("Rides", JSON.stringify(film));
  assert(film.same); assert(film.change < 6, "A flash"); assert(film.turn < 40, "A sudden turn"); assert(film.roll < 12, "Roll"); assert(film.holes < .004, "A hole"); await page.close(); };
  await Promise.all([checkWay(), checkFilm()]);

  // Controls: buttons, scrubber and keyboard.
  const now = () => page.evaluate(() => ({ t: ride.t, stop: ride.stop, playing: ride.playing, yaw: inside.look.yaw, card: document.querySelector(".ride-where").textContent }));
  await page.evaluate(() => ride.go(0)); await page.click("[data-do=next]"); assert.match((await now()).card, /^2 of 6 · Right atrium/);
  await page.click("[data-do=previous]"); assert.equal((await now()).stop, 0);
  const slider = page.locator(".ride-line input"); await slider.focus(); await slider.press("End"); assert.equal((await now()).stop, 5);
  await slider.press("Home"); for (let i = 0; i < 3; i++) await slider.press("ArrowRight"); assert((await now()).t > .003);
  await page.locator("#inside").press("ArrowRight"); assert.equal((await now()).yaw, 15); await page.click("[data-do=ahead]"); assert.equal((await now()).yaw, 0);
  await page.locator("#inside").press(" "); await page.evaluate(() => { for (let i = 0; i < 60; i++) ride.frame(1/60); }); const played = await now(); assert(played.playing && Math.abs(played.t - .0042 - 1/30) < .01, "Plays at 1/30: " + played.t);
  await page.evaluate(() => { for (let i = 0; i < 100; i++) ride.frame(.5); }); assert(!(await now()).playing);
  for (let i = 0; i < 6; i++) { await page.evaluate(i => { ride.go(i); ride.draw(); }, i); await page.locator("main").screenshot({ path: join(dir, `rides-${i+1}.png`) }); }
  await page.click("[data-mode=outside]"); await page.evaluate(() => { ride.go(3); ride.draw(20); }); await page.locator("main").screenshot({ path: join(dir, "rides-outside.png") });
  assert(await page.evaluate(() => inside.node.hidden && !outside.node.hidden));
  await page.close();

  // Every frame counts here, so the budget holds for the slowest place on the ride.
  if (timed) for (const [rate, limit] of [[1,4],[4,12]]) {
    const fresh = await open({ viewport: { width: 1280, height: 1100 } });
    await (await fresh.context().newCDPSession(fresh)).send("Emulation.setCPUThrottlingRate", { rate });
    const [worst, t, faces, out] = await fresh.evaluate(() => {
      const median = a => a.sort((x, y) => x - y)[a.length >> 1], places = 80, times = Array.from({ length: places + 1 }, () => []); let faces = 0;
      for (let round = -2; round < 5; round++) for (let i = 0; i <= places; i++) { ride.t = trip.start + (trip.end - trip.start) * i / places; const s = performance.now(); ride.draw(1/60); if (round >= 0) times[i].push(performance.now() - s); faces = Math.max(faces, inside.faces); }
      const m = times.map(median), worst = Math.max(...m);
      ride.mode = "outside"; ride.sync(); const o = []; for (let i = 0; i < 160; i++) { const s = performance.now(); ride.draw(1/60); if (i > 80) o.push(performance.now() - s); }
      return [worst, trip.start + (trip.end - trip.start) * m.indexOf(worst) / places, faces, median(o)];
    });
    console.log("Rides", rate + "× worst ms/frame", worst.toFixed(2), "at", t.toFixed(2), "s, faces", faces, "outside", out.toFixed(2));
    assert(faces <= 5000);
    if (worst > limit || out > limit) errors.push(rate + "× exceeded " + limit + " ms/frame: " + worst.toFixed(2) + ", outside " + out.toFixed(2));
    await fresh.close();
  }

  // Phone, dark, Reduce motion: still stops with a fade.
  const phone = await open({ viewport: { width: 390, height: 844 }, colorScheme: "dark", reducedMotion: "reduce", hasTouch: true, deviceScaleFactor: 2 });
  await phone.locator(".ride-stage").scrollIntoViewIfNeeded();
  const quiet = await phone.evaluate(() => {
    const seen = new Set(); ride.go(0); ride.toggle(); for (let i = 0; i < 160; i++) { ride.frame(.25); seen.add(ride.t); }
    return { places: seen.size, all: [...seen].every(t => trip.stops.some(s => s.t === t)), playing: ride.playing, fits: document.documentElement.scrollWidth <= innerWidth };
  });
  assert.deepEqual(quiet, { places: 6, all: true, playing: false, fits: true });
  await phone.locator(".ride-line input").focus(); await phone.evaluate(() => ride.go(2)); await phone.keyboard.press("ArrowRight"); assert.equal(await phone.evaluate(() => ride.stop), 3);
  const fading = await phone.evaluate(() => { ride.go(4); return +getComputedStyle(document.querySelector(".ride-fade")).opacity; }); assert(fading > .5, "No fade");
  await phone.waitForTimeout(800); await phone.screenshot({ path: join(dir, "rides-phone-dark.png"), fullPage: true });
  await phone.close();
  // and once with the page's own clock
  const running = await open({ viewport: { width: 1000, height: 1200 } }, ""); await running.click("[data-do=play]"); await running.waitForTimeout(700); assert(await running.evaluate(() => ride.playing && ride.t > trip.start + .005)); await running.close();
  assert.deepEqual(errors, []);
}
