/* The current's last scenes: out of the wall, the see-through heart, turned so that the base shows, where the wave ends (the S wave).
   Then, from the same place, the muscle recovers (the T wave). It is the conduction model of Outside, drawn straight onto the ride's own picture, so its timing is the model's too. */
function wholeHeart(end, gone, stop = { id: "sWave", t: 0, still: end * .25 }, from = 1.35){
  const A = Anatomy, U = .03, PHI = 45, last = A.rest(A.wallPoint(U, A.outer(U, PHI), PHI)), eye = { p: [0, 0, 0], r: [1, 0, 0], u: [0, 1, 0], f: [0, 0, -1], s: 0, room: "heart" }, VIEW = [-58, 12];
  /* every scene shares one canvas, drawn on by the ride's own view */
  const picture = ({ canvas, colours, look, outside }) => ({ eye, faces: 0, draw(t){
    const { ctx, covered: [right, foot] = [0, 0] } = canvas, w = canvas.w - right, h = canvas.h - foot, heart = outside(), { cam } = heart, was = { ...cam }, deep = colours().deep, k = gone ? smooth(0, end * .45, t) : 1, zoom = lerp(from, 1, k), yaw = lerp(VIEW[0] + 30, VIEW[0], k) - look.yaw, pitch = clamp(VIEW[1] - look.pitch, -80, 80);
    Object.assign(cam, { yaw, ty: yaw, pitch, tp: pitch, labels: false, bare: true, whole: true });
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w * .62); g.addColorStop(0, R3D.rgbs(R3D.cmix(deep, [255, 214, 190], .3))); g.addColorStop(1, R3D.rgbs(deep)); ctx.fillStyle = g; ctx.fillRect(0, 0, canvas.w, canvas.h);
    /* clear of the map */
    const X = w * .5 - Math.max(0, w - h) * .5, Y = h * .52; ctx.save(); ctx.translate(X - w / 2 * zoom, Y - h / 2 * zoom); ctx.scale(zoom, zoom); heart.step(0, 0); heart.draw({ ctx, w, h, still: canvas.still }); ctx.restore(); Object.assign(cam, was, { whole: false });
    /* the place reached last, named until the wave is there */
    const a = gone && smooth(.1, .2, t / end) * (1 - smooth(gone, gone + .06, t)); if (!a) return;
    const [x, y] = heart.at(last).map((v, i) => (v - [w, h][i] / 2) * zoom + [X, Y][i]), up = y - h * .13;
    ctx.globalAlpha = a; ctx.strokeStyle = ctx.fillStyle = "#fff"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, up); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 3.5, 0, 7); ctx.fill();
    ctx.font = "600 13px system-ui"; ctx.textAlign = "center"; ctx.fillText("Base", x, up - 6); ctx.globalAlpha = 1;
  } });
  return { picture, rooms: [], portals: [], doors: [], path: { at: () => [0, 0, 0], read(){}, length: 1 }, position: () => 0, roomAt: () => "heart", place(){}, clearance: () => 9, rest(){}, stops: [stop], start: 0, end, lag: 0, map: { at: () => last } };
}
/* both scenes, from a moment of the beat on. V: the QRS starts, QT: the muscle has recovered */
wholeHeart.scenes = ({ V, QT, from, K }) => {
  const S = .1, end = QT + .01 - S, RATE = .5, top = QT - .09 - S;
  return [
    { trip: wholeHeart((S - from) * K, (.08 - from) * K), real: V + from, lasts: S - from, kind: "whole", say: (u, since) => since < V + .08 ? "the whole heart, seen from its left side · the base lights up last" : "all the muscle of the ventricles is depolarised · the QRS complex is over" },
    { trip: wholeHeart(end / RATE, 0, { id: "tWave", t: (top - .09) / RATE, still: top / RATE }), real: V + S, lasts: end, kind: "recover", say: (u, since) => since < V + QT - .15 ? "the muscle stays depolarised while it squeezes · on the ECG, the flat ST segment" : since < V + QT - .01 ? "the outer layer recovers first, the inner layer last" : "the ventricles have recovered, ready for the next beat" }];
};
