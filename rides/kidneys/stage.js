/* The kidney for engine/stage.js: its colours, the model of Outside, and the map. */
function rideStage(trip, options){
  return stageRide(trip, {
    /* by lamplight: the same in light and dark colours */
    colours(){
      const mix = R3D.cmix, h = R3D.rgb, pale = [250, 226, 208], blood = h("#c2414b"), tubule = h("#f0dcc0");
      return { deep: [46, 22, 24], artery: mix(blood, pale, .4), arteriole: mix(blood, pale, .55), muscle: mix(blood, pale, .16), vein: mix(h("#6a6fb4"), pale, .45), capsule: h("#ecc9a6"), knot: mix(blood, pale, .12), knotLight: mix(blood, pale, .24), tubule, proximal: mix(tubule, h("#e39a7c"), .45), macula: h("#8d6f9e"),
        calyx: mix(h("#f0d6b0"), Recording.urine, .45), capillary: mix(blood, pale, .42), capillaryLight: mix(blood, pale, .66), valve: h("#d88a7c"), rim: mix(h("#ecc9a6"), pale, .4), strand: h("#d8b48c"), marker: h("#5aa9e0") };
    },
    outside: kidneyModel, show: Recording.show,
    map: { x: 3, y: 3, size: 94, view: { yaw: 0, pitch: 0, c: [118, 0, 0], r: 450 }, moment: 0, body(){} }
  }, options);
}
