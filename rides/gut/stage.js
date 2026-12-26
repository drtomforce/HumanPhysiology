/* The gut for engine/stage.js: its colours, the model of Outside, and the body on the map. */
function rideStage(trip, options){
  const BODY = new Path2D("M36 -2C36 9 32 12 20 15Q8 19 7 34L9 60Q14 76 10 102H90Q86 76 91 60L93 34Q92 19 80 15C68 12 64 9 64 -2Z");
  return stageRide(trip, {
    /* the lining by lamplight. The lamp is the same in light and dark colours, so these are too */
    colours(){
      const mix = R3D.cmix, h = R3D.rgb, lining = h("#e59a8c"), pale = [250, 222, 208], blood = h("#c2414b");
      return { deep: [52, 20, 26], oesophagus: mix(h("#e8b3a6"), pale, .3), stomach: mix(h("#d9796c"), blood, .12), duodenum: mix(lining, h("#e2b37a"), .3), jejunum: mix(lining, blood, .06), duct: h("#b7b06a"), villus: mix(h("#f0a596"), pale, .3), microvillus: mix(h("#f0c39a"), pale, .3), crypt: h("#c9766a"), contents: h("#ecd2a4"),
        capillary: mix(blood, pale, .42), capillaryLight: mix(blood, pale, .66), valve: h("#d88a7c"), rim: mix(lining, pale, .45), strand: lining, marker: h("#f2b705") };
    },
    outside: gutModel, show: Recording.show,
    map: { x: 3, y: 5, size: 94, view: { yaw: 0, pitch: 4, c: [272, 82, 0], r: 232 }, moment: 0,
      body(ctx, { hex }){ ctx.lineWidth = .8; ctx.strokeStyle = R3D.rgbs(hex("--ink"), 1, .35); ctx.fillStyle = R3D.rgbs(hex("--surface-2"), 1, .22); ctx.fill(BODY); ctx.stroke(BODY); } }
  }, options);
}
