// Excerpts from the body journey are checked against static/body-text.js.
const STOPS={
  oldCell:['From heart to spleen','The left ventricle sends our red cell into the aorta. We follow it down the splenic artery. After about 120 days in circulation, its membrane has become stiffer.',"Over its life of about 120 days"],
  slits:['Can a flexible cell fit?','Here in the red pulp, the blue bars are cells lining a venous sinus. Watch a flexible red cell fold through the narrow gap between them and open out again.',"only a flexible cell can fold itself through"],
  held:['The older cell tries','Now watch our stiff cell approach the same slit. It stays in the red pulp while the flexible cell returns to the bloodstream. What happens to the trapped cell?', "Old, stiff cells, and those misshapen by disease, are held back."],
  eaten:['A macrophage closes in','A red pulp macrophage engulfs the trapped cell. It breaks globin, the protein part of haemoglobin, into amino acids. The iron is still inside a ring called haem.',"Red pulp macrophages engulf the trapped cells."],
  haemSplit:['One ring, two routes','Haem oxygenase opens the ring, releasing iron and carbon monoxide. Green biliverdin becomes yellow bilirubin. Which product will help make a new red cell? Choose a route.',"The enzyme haem oxygenase cuts the haem ring"],
  carrier:['Iron on transferrin','Ferroportin lets iron out of the macrophage. In blood, transferrin carries it towards bone marrow. The dotted route skips the liver, heart and lungs.',"transferrin in the blood carries it to the marrow"],
  destination:['New haemoglobin','In the marrow of the hip, a developing red cell takes up iron from transferrin. It uses that iron to build new haemoglobin. Choose bilirubin to return to the split.',"where it goes into new haemoglobin."]
};
const pigmentCards={
  carrier:['Bilirubin on albumin','Back at the spleen, the yellow pigment binds to albumin. Follow it through the splenic vein into the portal vein and on to the liver.',"Fresh bilirubin does not dissolve in water, so it travels tightly bound to albumin."],
  destination:['From liver cell to bile','The liver cell takes up bilirubin. The enzyme UGT1A1 attaches glucuronic acid, making the pigment water-soluble. The cell pumps it into bile. Choose iron to revisit the other route.',"Liver cells take up bilirubin and attach glucuronic acid","Conjugated bilirubin is pumped out of the liver cell"]
};
const ironCards={carrier:STOPS.carrier,destination:STOPS.destination};
