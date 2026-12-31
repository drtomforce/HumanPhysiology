/* Each original caption is paired with an exact source excerpt from the
   heart or blood page. Years are positions in a story, never predicted ages. */
const PLAQUE_CARDS = {
  lad: ['Start · Inside the LAD', 'This artery supplies heart muscle. Follow the red cells and compare the open channel with the small cross-section below.', "The LAD runs down the groove between the ventricles"],
  ldl: ['Year 5 · LDL collects', 'Some LDL particles stay beneath the inner lining. The first gold specks are in the wall. Blood still has almost the whole opening.', "LDL retention, macrophage foam cells and a fibrous cap"],
  foam: ['Year 10 · Foam cells', 'Immune cells enter the wall and take up lipid. Their tiny droplets give these cells a foamy appearance. Look for the pale circles in the cross-section.', "LDL in the intima recruits monocytes that become foam cells"],
  plaque: ['Year 15 · A growing plaque', 'Lipids and cells accumulate in one patch of the wall. The opening for blood, called the lumen, is pushed to one side.', "Long-term inflammation in artery walls helps build the fatty plaques"],
  cap: ['Year 20 · The fibrous cap', 'A layer of fibrous tissue separates the plaque from flowing blood. The ivory line in the cross-section marks this cap.', "macrophage foam cells and a fibrous cap"],
  reserve: ['Year 25 · Less reserve', 'Smaller vessels downstream can widen to maintain flow at rest. That leaves less room to increase supply when the heart works harder.', "what is lost first is the coronary flow reserve"],
  demand: ['Year 30 · Greater demand', 'During exertion, heart muscle may need more oxygen than the narrowed artery can deliver. That shortage can cause angina.', "During effort the heart needs more blood than can squeeze through"],
  outcome: ['Compare · Two endings', 'With an intact cap, blood still passes. If the cap tears, a clot can suddenly block the opening. Rupture is possible, not inevitable.', "plaque, ruptured cap, clot, red cells piling up"]
};
const STOPS = Object.fromEntries(Object.entries(PLAQUE_CARDS).map(([id,row])=>[id,row.slice(0,2)]));
