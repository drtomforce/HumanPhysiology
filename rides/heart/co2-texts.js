// The body page’s breath:co2Out journey. Right-heart stops are shared.
const STOPS = {
  krebs: ["Made in a mitochondrion", "Mitochondria break down sugar and fat in the Krebs cycle and release carbon dioxide. A hard-working muscle makes a lot of it, so its partial pressure is highest here."],
  carbonicAnhydrase: ["Into a red cell: bicarbonate", "CO₂ + H₂O ⇌ H₂CO₃ ⇌ HCO₃⁻ + H⁺. Bicarbonate leaves the cell in exchange for chloride (the chloride shift, through band 3), and haemoglobin buffers the H⁺. About 20% rides on haemoglobin as carbamino compounds."],
  venousReturn: ["Veins → right heart", "Hidden as bicarbonate, it rides up the leg veins back to the right side of the heart."],
  ivc: ["Inferior vena cava", "Returns blood from the legs, kidneys, liver and gut to the right atrium. Breathing in lowers chest pressure and sucks blood up it."],
  toLungs: ["Pulmonary artery → lungs", "The pulmonary artery carries oxygen-poor, CO₂-rich blood to the lung capillaries at low pressure."],
  haldane: ["Set free in the lung", "Bicarbonate re-enters red cells in exchange for chloride, combines with H⁺ released by oxygenated haemoglobin, and carbonic anhydrase converts it back to CO₂ within the 0.75 s capillary transit."],
  intoAlveolus: ["Into the alveolus", "The CO₂ slips out of the blood into an air sac. Now it has to wait for a breath out."],
  bronchiOut: ["Out through the bronchial tree", "Now the lungs spring back and push the air out. The CO₂ rides out with it."],
  windpipeOut: ["Up the windpipe", "Exhaled air is warm and wet and holds about 4% carbon dioxide, a hundred times more than fresh air."],
  noseOut: ["Out of the nose", "And out it goes through the nose, in a warm breath."],
};
