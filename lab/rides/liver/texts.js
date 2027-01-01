// Excerpts from the liver, blood and heart pages. LDL uptake and lipolysis
// follow Endotext, NBK343489, figure 6.
const STOPS={
  synthesis:['A liver cell','The liver makes cholesterol from acetyl-CoA. Follow one molecule, marked in gold. Inside the cell, a fatty acid joins it to make a cholesteryl ester.',"fat and cholesterol"],
  package:['Packed into VLDL','The cell packs our ester with triglycerides in a very-low-density lipoprotein, or VLDL. The violet arc marks a single protein called apoB-100.',"VLDL assembly needs apoB-100 and MTP"],
  exportFat:['Into the blood','The liver cell releases VLDL into a small blood channel called a sinusoid. We skip the trip through the heart and lungs to reach a tissue capillary.',"sends them into the blood"],
  lipase:['Fuel for tissues','At the capillary wall, lipoprotein lipase splits triglycerides. Fatty acids leave for muscle or fat cells. Watch the orange cargo dwindle while the gold marker stays aboard.',"Muscle and fat tissue take the fat"],
  idl:['A smaller remnant','The particle is now intermediate-density lipoprotein, or IDL. The liver can remove it here. Ours keeps circulating and loses more triglyceride with help from hepatic lipase.',"Lipoprotein lipase strips triglyceride to IDL and LDL."],
  fork:['Where will LDL go?','The smaller particle is now LDL. Cholesteryl esters make up more of its cargo. Predict where it will go. Choose an ending or keep playing to see the selected route.',"what is left becomes LDL."],
  approach:['Back at the liver','After more trips around the circulation, LDL reaches a liver cell. Look for the green LDL receptor reaching out from the cell surface.',"a protein called apoB-100"],
  capture:['The receptor catches LDL','The receptor recognises apoB-100. The membrane folds around the bound particle and pinches off as a small bubble inside the cell.'],
  fate:['Cleared from blood','The receptor can return to the surface. Enzymes in a lysosome break down the particle and release cholesterol. The liver can reuse it or make bile acids.',"Bile salts are made from cholesterol."]
};
const WALL={
  approach:['The coronary lining','LDL reaches the left anterior descending artery, or LAD. A lining cell carries this particle across in a small bubble. We emerge beneath the lining, in the intima.',"The LAD runs down the groove between the ventricles"],
  capture:['Caught in the wall','The purple fibres represent proteoglycans. They bind the particle and hold it in the intima. Trapped LDL can change chemically, for example by oxidation.',"LDL retention, macrophage foam cells and a fibrous cap"],
  fate:['A macrophage takes up lipid','A macrophage takes up modified LDL. Many such deliveries can fill it with lipid droplets, making a foam cell. Switch to year zero to see how a plaque can grow over decades.',"LDL in the intima recruits monocytes that become foam cells"]
};
const CLEAR=Object.fromEntries(Object.keys(WALL).map(k=>[k,STOPS[k]]));
