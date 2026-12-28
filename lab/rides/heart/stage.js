/* The heart for engine/stage.js: its colours, the see-through heart of Outside, and the chest on the map. */
function rideStage(trip, options){
  const CHEST = ["M37 0Q38 14 20 18Q3 22 1 42L5 100H95L99 42Q97 22 80 18Q62 14 63 0Z", "M41 20C31 15 14 38 11 80Q13 87 23 82Q33 78 42 82Q48 50 41 20ZM59 20C69 15 86 38 89 80Q87 87 77 82L66 78Q52 50 59 20Z", "M50 0V22M50 21L43 31M50 21L57 31"].map(d => new Path2D(d));
  return stageRide(trip, {
    /* tissue by lamplight */
    colours(hex){
      const mix = R3D.cmix, myo = hex("--myo"), blue = hex("--blood-co2"), red = hex("--blood-o2"), pale = [250, 226, 214];
      return { deep: [44, 20, 34], vein: mix(mix(blue, pale, .42), myo, .18), atrium: mix(mix(myo, pale, .3), blue, .2), ventricle: mix(mix(myo, pale, .22), blue, .1), artery: mix(mix(blue, pale, .38), myo, .3),
        lungVein: mix(mix(red, pale, .55), myo, .2), leftAtrium: mix(mix(myo, pale, .36), red, .12), leftVentricle: mix(mix(myo, pale, .2), red, .14), aorta: mix(mix(red, pale, .5), [240, 190, 130], .25),
        airSide: [238, 222, 210], airway: [232, 170, 158], cartilage: [246, 226, 214], tissueSide: mix(myo, pale, .3), muscleSide: mix(myo, pale, .08), muscleLight: mix(mix(myo, pale, .3), red, .1), coronary: mix(mix(red, pale, .42), [240, 190, 130], .2), strand: mix(myo, pale, .2), valve: [246, 234, 211], rim: mix(myo, pale, .55), marker: hex("--cond") };
    },
    outside(node, more){ const model = conductionModel(node, { reducedMotion: true, ...more }); Object.assign(model.cam, { labels: "chambers", layers: true }); return model; },
    show: Recording.show,
    map: { x: 22, y: 28, size: 58, view: { yaw: -14, pitch: 6, ty: -14, tp: 6, bare: !trip.wiring }, moment: trip.P ? trip.P.t : Recording.beats[1] - .2,
      body(ctx, { hex, tone }){
        const ink = tone("--ink");
        ctx.lineWidth = .8; ctx.strokeStyle = R3D.rgbs(hex("--ink"), 1, .35); ctx.fillStyle = R3D.rgbs(hex("--surface-2"), 1, .22); ctx.fill(CHEST[0]); ctx.stroke(CHEST[0]);
        ctx.fillStyle = R3D.rgbs(R3D.cmix(hex("--myo"), [250, 214, 208], .55), 1, .75); ctx.fill(CHEST[1]); ctx.stroke(CHEST[1]); ctx.lineWidth = 3; ctx.stroke(CHEST[2]);
      } }
  }, options);
}
