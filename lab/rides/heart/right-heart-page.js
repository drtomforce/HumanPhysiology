const trip = RightHeart;
const ride = window.__ride = rideStage(trip, { texts: STOPS, title: "Through the right heart",
  state: t => { const a = Recording.avOpen(t) > .5, s = Recording.slOpen(t) > .5; return `tricuspid valve ${a ? "open" : "shut"}, pulmonary valve ${s ? "open" : "shut"}`; } });
const { inside, outside } = ride;
rideFull(ride);
