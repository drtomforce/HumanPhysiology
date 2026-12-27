// Captions and their source excerpts from the body journey.
const ADRENALINE_CARDS={
  blood:['Coronary blood','The adrenal medulla released adrenaline into the blood. We join one molecule in a tiny vessel supplying the heart’s natural pacemaker.',"Adrenal medulla releases adrenaline","Adrenaline reaches the heart’s pacemaker."],
  beta1:['The β1 receptor','The turquoise molecule reaches a β1 receptor on the outside of a pacemaker cell. The hormone stays outside while a signal passes inside.',"Adrenaline fits into β1 receptors on heart cells."],
  camp:['The pacemaker clock',atRest?'At rest there is less sympathetic stimulation. The pacemaker takes longer to reach the next beat. Compare the spacing of the marks.':'Inside the cell, more cAMP helps the pacemaker reach its firing threshold sooner. Compare the spacing of the marks. The next scene follows the electrical wave.',"β1 receptors couple to Gs, which raises cAMP","In the SA node, cAMP speeds the funny current"]
};
for(const [id,row] of Object.entries(ADRENALINE_CARDS))STOPS[id]=row.slice(0,2);
