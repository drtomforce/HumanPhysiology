const brain=createBrain($("canvas"));
mount(brain,brainSvg,key=>{
  state=key;
  updateBrain();
},animateReference);
