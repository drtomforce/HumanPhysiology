const site = $("#lab").cloneNode(true);
site.id = "site";
site.querySelector("h2").textContent = "Original heart";
site.querySelectorAll("[id]").forEach(node => node.id = "site-" + node.id);
$("main").prepend(site);

function mount(root, prefix, create) {
  const $ = selector => root.querySelector("#" + prefix + selector.slice(1));
  const O = pageStub();
  const model = create($, O, Heart);
  const names = { lm:"Left main", lad:"LAD", d1:"Diagonal", lcx:"Circumflex",
    om:"Marginal", rca:"RCA", pda:"PDA", gcv:"Great cardiac vein", cs:"Coronary sinus",
    acv:"Anterior cardiac veins", myocardium:"Myocardium", ra:"Right atrium", la:"Left atrium",
    aorta:"Aorta", pulmonaryTrunk:"Pulmonary trunk", pulmonaryVeins:"Pulmonary veins",
    svc:"Superior vena cava", ivc:"Inferior vena cava" };
  for (const [id, name] of Object.entries(names)) {
    const b = document.createElement("button");
    b.dataset.part = id;
    b.textContent = name;
    $("#corParts").append(b);
  }
  O.bindParts($("#corParts"));
  O.subscribe(s => model.focusPart(s.sel.coronary));
  const veins = document.createElement("button");
  veins.textContent = "Veins";
  veins.setAttribute("aria-pressed", "true");
  veins.onclick = () => {
    model.toggleVeins(!model.cam.veins);
    veins.setAttribute("aria-pressed", String(model.cam.veins));
  };
  $("#corViews").append(veins);
  const spin = [...$("#corViews").children].find(b => b.textContent === "Spin");
  function respectMotion() {
    spin.disabled = motion.matches;
    if (motion.matches) {
      model.cam.spin = false;
      spin.setAttribute("aria-pressed", "false");
    }
  }
  motion.addEventListener("change", respectMotion);
  respectMotion();
  let total = 0, count = 0;
  return { model, create, frame(dt, real) {
    if (!O.visible(model.node)) return;
    const start = performance.now();
    model.step(dt, real);
    model.draw();
    total += performance.now() - start;
    if (++count === 30) {
      root.querySelector("output").value = (total / count).toFixed(2) + " ms/frame";
      total = count = 0;
    }
  }};
}

const panels = [mount(site, "site-", siteModel), mount($("#lab"), "", labModel)];
window.__cor3d = panels[1].model;
for (const [id, label] of Object.entries(OCCL_LABEL)) $("#segment").add(new Option(label, id));
function configure() {
  S.occl = $("#segment").value || null;
  S.dom = $("#dom").value;
  S.sten = +$("#sten").value;
  $("#percent").value = S.sten + "%";
  $("#bpm").value = $("#rate").value + " bpm";
  panels.forEach(({model}) => model.syncOccl());
}
$("form").oninput = configure;
configure();
let paused = false, phase = 0, last;
$("#pause").onclick = () => {
  paused = !paused;
  $("#pause").textContent = paused ? "Resume beat" : "Pause beat";
};
function animate(now) {
  const real = Math.min(.1, (now - (last ?? now)) / 1000);
  last = now;
  const dt = paused ? 0 : real;
  phase = (phase + dt * $("#rate").value / 60) % 1;
  sampleBeat(phase);
  panels.forEach(panel => panel.frame(dt, real));
  requestAnimationFrame(animate);
}
if (!location.search.includes("fixed")) requestAnimationFrame(animate);
