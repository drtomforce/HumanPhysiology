// Names and texts of the current's stops, word for word from organs/heart.html.
const STOPS = {
  saNode: ["Sinoatrial (SA) node", "A small cluster of pacemaker cells where the superior vena cava joins the right atrium. Its cells slowly leak positive charge in between beats until they fire. Sympathetic nerves and adrenaline speed it up; the vagus slows it down."],
  bachmann: ["Bachmann’s bundle", "Bachmann’s bundle carries the signal from the right atrium across to the left atrium so both atria contract almost together."],
  internodal: ["Atrial conduction pathways", "The wave spreads across the atrial muscle to the AV node, faster along thicker muscle bundles. Atrial activation makes the P wave on the ECG."],
  avNode: ["Atrioventricular (AV) node", "The AV node is the only electrical path from atria to ventricles. It holds the signal for about a tenth of a second, most of the PR interval, and protects the ventricles from beating too fast if the atria go haywire."],
  his: ["Bundle of His", "The bundle of His pierces the fibrous skeleton that insulates the atria from the ventricles and then splits into the left and right bundle branches."],
  lbb: ["Left bundle branch and fascicles", "The left bundle branch fans out down the left side of the septum into front and back fascicles that reach the papillary muscles and the left ventricle wall."],
  purkinje: ["Purkinje fibres", "Large, fast-conducting cells (up to 4 m/s) form a web under the inner lining of the ventricles, activating them from the apex upwards so blood is squeezed toward the valves."],
  ions: ["Action potentials and the ECG", "Cardiac muscle is striated like skeletal muscle, but its cells branch and are joined by intercalated discs with gap junctions, so the electrical signal spreads from cell to cell and the heart contracts as one."],
  wall: ["Heart wall (myocardium)", "Wide cells with many gap junctions (Cx40) and a fast Na⁺ upstroke conduct at 2–4 m/s. Ventricular activation runs endocardium → epicardium, apex → base; the whole ventricle depolarises in ~80 ms (the QRS)."],
  sWave: ["S wave: the base comes last", "The base of the ventricles, at the top near the valves, is reached last. This last bit of the wave heads up and away from lead II, so the ECG dips just below the line: the S wave. The QRS complex is then complete, and all the muscle of the ventricles is depolarised."],
  tWave: ["T wave: the muscle recovers", "The muscle of the ventricles recovers: potassium leaves the cells, and their inside turns negative again. This is repolarisation. It is more gradual than the start of the beat, so the T wave is low and wide. The outer layer recovers first, although the wave reached it last."]
};
