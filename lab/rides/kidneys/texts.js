// Names and texts of the stops, word for word from organs/kidneys.html and from the drop's journey in static/body-text.js.
const STOPS = {
  renalArtery: ["Renal artery", "Carries about 1 L of blood a minute, a fifth of the cardiac output, even though the kidneys are only 0.5% of body weight."],
  arcuate: ["Interlobar and arcuate arteries", "Interlobar arteries run between pyramids, arch over their bases as arcuate arteries, and send interlobular branches up into the cortex to the glomeruli."],
  afferent: ["Afferent arteriole", "Its muscle tightens when blood pressure rises (myogenic response) and when the macula densa senses too much salt, so filtration stays steady. Sympathetic nerves tighten it in exercise and shock."],
  glomerulus: ["Glomerulus", "A knot of capillaries with leaky walls. Blood pressure pushes plasma (but not blood cells or proteins) through them into Bowman’s capsule."],
  filtered: ["Filtered", "About a fifth of the plasma flowing through is filtered into Bowman’s capsule. The filtrate is like plasma without the proteins."],
  podocyte: ["Podocyte", "Their interlocking ‘foot processes’ leave narrow slits; damage to podocytes lets protein leak into the urine."],
  bowman: ["Bowman’s capsule", "Collects the filtrate. The pressure inside it (about 10 mmHg) pushes back against filtration; it rises if urine can’t drain away."],
  pct: ["Proximal convoluted tubule", "Reabsorbs about 65% of water and salt, all glucose and amino acids, and most bicarbonate. Its cells have a brush border and are packed with mitochondria."],
  tdl: ["Descending limb of Henle", "Permeable to water (aquaporin-1) but not to salt, so it loses water to the salty medulla."],
  atl: ["Thin ascending limb", "Water-tight, so salt passes out of it passively into the inner medulla."],
  tal: ["Thick ascending limb", "Pumps out NaCl using the NKCC2 transporter, the target of loop diuretics like furosemide. It also takes back calcium and magnesium."],
  macula: ["Macula densa", "If too much salt reaches them, they tighten the afferent arteriole (tubuloglomerular feedback). If too little, they release signals that raise renin."],
  dct: ["Distal convoluted tubule", "Takes back a little more salt (blocked by thiazide diuretics) and calcium, under parathyroid hormone. It stays water-tight."],
  cd: ["Collecting duct: ADH decides", "ADH opens water channels in the collecting duct. With lots of ADH, water is drawn out into the salty inner kidney and urine becomes dark and concentrated. With little ADH, the water stays in and urine is pale."],
  papilla: ["Renal papilla", "Collecting ducts open at the papilla into a minor calyx. It is the most concentrated part of the kidney."],
  pelvis: ["Renal pelvis", "The funnel where the calyces meet. If the ureter is blocked (by a stone, for example), urine backs up and the pelvis swells: hydronephrosis."],
  ureter: ["Ureter", "A muscular tube about 25–30 cm long. Peristaltic waves, 2–6 a minute, push urine down to the bladder."],
  principal: ["Principal cell", "Aldosterone makes it reabsorb more sodium and secrete more potassium; ADH makes it insert aquaporin-2 water channels."],
  peritubular: ["Back into the blood", "Peritubular capillaries surround the tubules and collect everything they take back."],
  vasa: ["Vasa recta", "They take up salt going down and give it back coming up (countercurrent exchange), so the medulla stays salty while still getting blood."],
  renalVein: ["Renal vein", "Drains into the inferior vena cava. Blood leaving the kidney has given up waste and the right amount of water and salt."]
};
