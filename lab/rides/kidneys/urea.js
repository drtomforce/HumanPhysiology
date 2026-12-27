/* Two example fates. Hydration sets the kidney model, not the odds that
   a particular molecule returns. The animation clock is illustrative. */
const UreaRide = (() => {
  const R = Recording, V = Vessels, { cd, tdl } = KidneyShape.seg;
  const liver = [-85, -103, 0], formed = .16, gold = "#ffc143";
  function mark(ctx, { x, y, r, t }, whole = true){
    ctx.save(); ctx.translate(x, y); ctx.rotate(.26 * Math.sin(t * 7));
    ctx.beginPath(); ctx.arc(0, 0, 1.92 * r, 0, 7);
    ctx.fillStyle = "rgba(44,23,56,.68)"; ctx.fill();
    ctx.strokeStyle = "#ffedb3"; ctx.lineWidth = 1.5; ctx.stroke();
    const dot = (a, b, size, colour) => Molecules.ball(ctx, a*r, b*r, size*r, colour);
    if (whole){
      dot(0,-.96,.58,"#fb7663"); dot(0,0,.61,"#798394");
      for (const k of [-1,1]){
        dot(k*1.41,.2,.29,"#fff"); dot(k*.88,1.14,.29,"#fff");
        dot(k*.86,.52,.57,k < 0 ? gold : "#85afff");
      }
    } else dot(0,0,.72,gold);
    ctx.restore();
  }
  // An inset at the scale of a hepatocyte membrane, then a cut to the kidney.
  const source = Molecules.trip({
    length: 3.8, end: .42, keys: [[0,0],[formed,.2],[.42,1]],
    sheets: [{ z: -2.35, colour: "#e9ab76" }],
    fluids: [[-2.35,"#ac574a"],[-99,"#d1a183"]],
    proteins: wave => [-.3,-.9,-1.6].flatMap((z,i) => [-1,1].map(k => {
      const p = wave(z); p[0] += k*.54; p[1] += .2*Math.sin(i*3+k);
      return Molecules.protein(p,.23,[[0,0,0,1,"#558b89"],[.6,.6,0,.75,"#86b6a1"]],.12);
    })),
    stops: [{ id: "ureaCycle", t: 0, still: .21 }]
  });
  source.map = { at: () => liver };
  const first = Nephron.tubule(false), drain = Nephron.drain();
  const scenes = [source, V.artery(), V.afferent(), V.glomerulus(), V.filter(), first];
  let exchange, second;
  if (R.THIRSTY){
    // Leave deep in the collecting duct and re-enter the thin limb at the same depth.
    const exit = Math.round(lerp(cd.from, cd.to, .82));
    const depth = KidneyShape.points[exit].y;
    let entry = tdl.from;
    while (entry < tdl.to && KidneyShape.points[entry].y < depth) entry++;
    first.end = first.timeAt(exit);
    first.stops.at(-1).id = "collectingUrea";
    second = Nephron.tubule(false);
    second.start = second.timeAt(entry);
    second.stops = [{ id: "returnLoop", t: second.start, still: second.timeAt(entry+6) },
      { ...second.stops.find(s => s.id === "atl"), id: "returnUp" },
      { ...second.stops.find(s => s.id === "macula"), id: "returnDistal" },
      second.stops.find(s => s.id === "cd")];
    const a = first.map.at(first.end), b = second.map.at(second.start);
    const line = (from, to) => Array.from({ length: 100 }, (_,i) => first.map.at(lerp(from,to,i/99)));
    const full = first.map;
    first.map = { at: full.at, line: line(0, first.end) };
    second.map = { at: full.at, line: line(second.start,second.end) };
    exchange = Molecules.trip({
      length: 6, end: .54, keys: [[0,0],[.54,1]],
      sheets: [-1.25,-2.35,-4,-5.1].map(z => ({ z, hole: .19 })),
      fluids: [[-1.25,"#dbc07f"],[-2.35,"#aa7572"],[-4,"#82719c"],[-5.1,"#b47c74"],[-99,"#ddc38a"]],
      proteins: () => [], stops: [{ id: "recycle", t: 0, still: .26 }]
    });
    exchange.map = { at: t => a.map((v,i) => lerp(v,b[i],t/exchange.end)) };
    scenes.push(exchange,second);
  }
  scenes.push(drain);
  let real = 0;
  const ride = joinScenes(scenes.map(trip => {
    trip.drawTraveller = (ctx,q) => mark(ctx,q,trip !== source || q.t >= formed);
    const part = { trip, real }; real += trip.end - trip.start; return part;
  }));
  function phase(t){
    const s = scenes[ride.sceneAt(t)], u = ride.local(t);
    if (s === source) return u < formed ? "Nitrogen" : "Urea";
    if (s === exchange) return "Recycling";
    if (s === drain) return "Urine";
    if (s === first || s === second) return s === second ? "Second pass" : "Filtrate";
    return s === scenes[4] ? "Filter" : "Blood";
  }
  const osm = x => Math.round(x/10)*10 + " mOsm/kg";
  function gauge(t){
    const s = scenes[ride.sceneAt(t)], u = ride.local(t);
    const text = s === source ? "Liver" : s === drain ? osm(R.D.uosm) :
      s === exchange ? "Duct → loop" : s === first || s === second ? osm(s.at(u).o) : "Urea";
    return { label: phase(t), text, colour: gold, share: t / ride.end };
  }
  return Object.assign(ride, { gauge, phase, places: [{ at: liver, name: "Liver" }],
    links: lines => [[liver,lines[0][0]], ...lines.slice(1).map((l,i) => [lines[i].at(-1),l[0]])],
    timeText: (t,speed) => "Illustrative timing · slowed " + Math.round(30/speed) + " times",
    state: t => "Gold marks nitrogen · molecules enlarged · ADH " + R.D.adh.toFixed(1) + " pg/mL"
  });
})();
