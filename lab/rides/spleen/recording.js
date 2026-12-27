// Same deformation law as animSlits in lab/spleen/anatomy.js. Show one
// example of each outcome, without interpreting the pair as a removal rate.
const Recording={
  show(t){this.time=t;},
  slit(t){
    const stiff=t>=.5,u=stiff?t-.5:t;
    const k=clamp((u-.12)/.26),fold=stiff?0:Math.sin(Math.PI*k);
    return {stiff,sx:1-.78*fold,sy:1+.7*fold,
      x:stiff?0:.36*smooth(.37,.5,u),
      y:stiff?.54-.36*smooth(0,.29,u):.54-1.08*smooth(.02,.48,u),
      alpha:stiff?smooth(0,.06,u):1-smooth(.43,.5,u)};
  }
};
