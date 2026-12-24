// Names and texts of the parts and rhythms, word for word from organs/heart.html.
const PARTS = {
  saNode: ["Sinoatrial (SA) node", "A small cluster of pacemaker cells where the superior vena cava joins the right atrium. Its cells slowly leak positive charge in between beats until they fire. Sympathetic nerves and adrenaline speed it up; the vagus slows it down."],
  internodal: ["Atrial conduction pathways", "The wave spreads across the atrial muscle to the AV node, faster along thicker muscle bundles. Atrial activation makes the P wave on the ECG."],
  bachmann: ["Bachmann’s bundle", "Bachmann’s bundle carries the signal from the right atrium across to the left atrium so both atria contract almost together."],
  avNode: ["Atrioventricular (AV) node", "The AV node is the only electrical path from atria to ventricles. It holds the signal for about a tenth of a second, most of the PR interval, and protects the ventricles from beating too fast if the atria go haywire."],
  his: ["Bundle of His", "The bundle of His pierces the fibrous skeleton that insulates the atria from the ventricles and then splits into the left and right bundle branches."],
  rbb: ["Right bundle branch", "The right bundle branch runs down the right side of the septum and through the moderator band to the right ventricle."],
  lbb: ["Left bundle branch and fascicles", "The left bundle branch fans out down the left side of the septum into front and back fascicles that reach the papillary muscles and the left ventricle wall."],
  purkinje: ["Purkinje fibres", "Large, fast-conducting cells (up to 4 m/s) form a web under the inner lining of the ventricles, activating them from the apex upwards so blood is squeezed toward the valves."],
  moderator: ["Moderator band", "The moderator band crosses the right ventricle from the septum to the front wall. It carries the right bundle branch so the far wall of the right ventricle is activated quickly."]
};
const RHYTHMS = {
  sinus: ["Normal sinus rhythm", "Sinus rhythm: P before every QRS, PR interval 0.12–0.20 s, QRS under 0.12 s. The rate changes with the part of the day and the autonomic slider."],
  avb1: ["First-degree AV block", "The PR interval is longer than 0.20 s, but every P wave is followed by a QRS. Usually harmless."],
  wenck: ["Second-degree block, Mobitz I (Wenckebach)", "The PR interval gets longer each beat until one P wave isn’t followed by a QRS; then the cycle repeats. You can feel the pause as a skipped beat."],
  mobitz2: ["Second-degree block, Mobitz II", "The PR interval stays the same, but some P waves suddenly fail to conduct (here every third). This is more dangerous because it can turn into complete block."],
  avb3: ["Third-degree (complete) heart block", "P waves march along at the sinus rate, but none reach the ventricles. A backup pacemaker in the AV junction takes over at about 40/min. Cardiac output falls, especially in exercise."],
  rbbb: ["Right bundle branch block", "The QRS becomes wide (≥ 0.12 s) because the right ventricle is activated late by spread from the left. Pumping is barely affected."],
  lbbb: ["Left bundle branch block", "The QRS is wide and the left ventricle is activated late and unevenly, so it pumps a little less well."],
  afib: ["Atrial fibrillation", "Chaotic electrical activity in the atria replaces the P waves with a wavy baseline. The AV node lets through signals at random, so the heartbeat is irregularly irregular, and the atria no longer give their extra push."],
  saArrest: ["Sinus arrest with junctional escape", "The SA node stops firing, so there are no P waves. After a pause, cells in the AV junction take over at about 45/min with normal-looking QRS complexes."]
};
