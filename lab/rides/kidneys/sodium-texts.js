// Excerpts from the kidney page and the drop journey. The highlighted
// particle and colour key are explained by the ride's state readout.
const SODIUM_CARDS = {
  glomerulus: ["Glomerulus", "A knot of capillaries with leaky walls. Blood pressure pushes plasma (but not blood cells or proteins) through them into Bowman’s capsule."],
  filtered: ["Filtered", "The filtrate is like plasma without the proteins."],
  podocyte: ["Podocyte", "Their interlocking ‘foot processes’ leave narrow slits; damage to podocytes lets protein leak into the urine."],
  bowman: ["Bowman’s capsule", "Collects the filtrate."],
  pct: ["Proximal convoluted tubule", "Reabsorbs about 65% of water and salt, all glucose and amino acids, and most bicarbonate."],
  tdl: ["Descending limb of Henle", "Permeable to water (aquaporin-1) but not to salt, so it loses water to the salty medulla."],
  atl: ["Thin ascending limb", "The tube comes back up. It lets salt out but not water."],
  tal: ["Thick ascending limb", 'The thick ascending limb normally takes salt out without water. Look for NKCC2 on the tubule side of the cell.', "Pumps out NaCl using the NKCC2 transporter, the target of loop diuretics like furosemide."],
  nkcc: ["NKCC2", 'One Na⁺ enters the cell with one K⁺ and two Cl⁻ ions. The blue water molecules stay in the tubule.', "Pumps salt out but keeps water in, so the fluid gets more dilute."],
  pump: ["Na⁺/K⁺-ATPase", 'On the other side of the cell, the sodium–potassium pump uses ATP to move Na⁺ into tissue fluid.', "Na⁺ is pumped out by the basolateral Na⁺/K⁺-ATPase"],
  peritubular: ["Back into the blood", "Peritubular capillaries surround the tubules and collect everything they take back."],
  renalVein: ["Renal vein", "Drains into the inferior vena cava. Blood leaving the kidney has given up waste and the right amount of water and salt."],
  blocked: ["NKCC2", 'The red marker shows where the loop diuretic blocks NKCC2. This Na⁺ stays in the tubule.', "The salt pump in the ascending limb is blocked"],
  remain: ["Loop of Henle", 'More sodium now reaches the distal nephron. Some will still be taken back. Follow one ion that stays in the fluid.', "The ascending limb of the loop pumps salt out but lets no water follow"],
  macula: ["Macula densa", 'The drug also blocks NKCC2 in the salt sensor. The kidney can release more renin even as more salt arrives.', "The loop diuretic also blinds the salt sensor at the filter, so the kidney thinks salt is low and releases lots of renin"],
  dct: ["Distal convoluted tubule", "Takes back a little more salt (blocked by thiazide diuretics) and calcium, under parathyroid hormone. It stays water-tight."],
  cd: ["Collecting duct", "Aldosterone makes it keep sodium and lose potassium."],
  papilla: ["Renal papilla", "Collecting ducts open at the papilla into a minor calyx."],
  pelvis: ["Renal pelvis", "The funnel where the calyces meet."],
  ureter: ["Ureter", 'This Na⁺ leaves in urine. Waves of muscle contraction carry the urine to the bladder.', "Peristaltic waves, 2–6 a minute, push urine down to the bladder."]
};
const STOPS=Object.fromEntries(Object.entries(SODIUM_CARDS).map(([id,row])=>[id,row.slice(0,2)]));
