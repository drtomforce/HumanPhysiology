// Names and texts of the stops, word for word from organs/heart.html. The lung is from the red cell's journey and the molecular steps from the oxygen journey in static/body-text.js.
const STOPS = {
  pulmonaryVeins: ["Pulmonary veins", "Usually four pulmonary veins, two from each lung, carry oxygen-rich blood to the left atrium. They are the only veins that carry oxygen-rich blood."],
  la: ["Left atrium", "The left atrium receives oxygen-rich blood from the four pulmonary veins and passes it through the mitral valve. Its contraction tops up the left ventricle at the end of each filling phase."],
  mitral: ["Mitral valve", "The mitral valve has two leaflets, held by chordae tendineae to two papillary muscles so they don’t flip back into the atrium when the ventricle squeezes hard. Its closing makes most of the first heart sound."],
  lv: ["Left ventricle", "The left ventricle has the thickest wall (about 1 cm) because it pushes blood around the whole body at about 120 mmHg. At rest it ejects about 60% of the blood it holds with each beat."],
  aorticValve: ["Aortic valve", "Three cusps open as the left ventricle ejects and shut when it relaxes, making the ‘dub’ of the heartbeat. The coronary arteries branch off just above two of the cusps, in pockets called sinuses."],
  aorta: ["Aorta", "The aorta arches over the heart and gives off arteries to the head and arms before running down to the belly. Its stretchy wall stores some of each beat and keeps blood flowing between beats."],
  lung: ["Lung capillaries", "Gas exchange happens in the capillaries around the alveoli. Oxygen diffuses from the air into the blood and binds to haemoglobin, and carbon dioxide diffuses the other way to be breathed out. At rest a red cell spends only about 0.75 s here."],
  alveolarAir: ["In an alveolus", "Alveolar air has less oxygen than outside air, about 100 mmHg, because each breath only replaces part of it and the blood keeps taking oxygen out."],
  barrier: ["Across the air–blood barrier", "The barrier is less than a thousandth of a millimetre thick. Oxygen moves across by diffusion, from higher pressure in the air to lower pressure in the blood, in well under a millisecond."],
  haemoglobin: ["Onto haemoglobin", "Each haemoglobin carries up to four oxygen molecules. Once one binds, the others bind more easily, so blood fills up with oxygen quickly in the lungs."],
  unload: ["Let go in a muscle capillary", "Working muscle is warmer and more acidic and has more carbon dioxide. All three make haemoglobin let go of oxygen more easily. The part caused by acid and CO₂ is called the Bohr effect."],
  myoglobin: ["Handed along by myoglobin", "Myoglobin is a red protein in muscle that grabs oxygen even at very low pressure and helps carry it to where it is used."],
  cytochrome: ["Mitochondrion: turned into water", "At the end of the electron transport chain, oxygen grabs electrons and hydrogen ions and becomes water. The energy released is used to make ATP, the cell’s fuel."],
  lm: ["Left main coronary artery", "The left main coronary artery leaves the aorta behind the pulmonary trunk and, after 1–2 cm, divides into the LAD and the circumflex. Together they feed about three-quarters of the left ventricle."],
  lad: ["Left anterior descending (LAD)", "The LAD runs down the groove between the ventricles on the front of the heart to the tip. Its diagonal branches feed the front wall and its septal branches feed most of the septum and the bundle branches."],
  myocardium: ["Heart wall (myocardium)", "Cardiac muscle is striated like skeletal muscle, but its cells branch and are joined by intercalated discs with gap junctions, so the electrical signal spreads from cell to cell and the heart contracts as one."],
  septal: ["Coronary blood flow", "When the left ventricle contracts it squeezes its own arteries, so most left coronary flow happens in diastole. That’s why a very fast heart rate, which shortens diastole, can starve the heart of blood."]
};
