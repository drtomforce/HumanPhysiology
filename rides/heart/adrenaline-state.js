// Set tone before Recording samples the heart. These are illustrative
// sympathetic settings, not adrenaline concentrations or a dose response.
const atRest=location.hash.split("/")[0]==="#rest";
const intervals=[0,.9].map(tone=>{
  Heart.S.tone=tone;
  return 60/Heart.sinusRate();
});
Heart.S.tone=atRest?0:.9;
