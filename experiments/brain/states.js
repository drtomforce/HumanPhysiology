// Whole-brain metabolic factors and illustrative activity from organs/brain.html.
const MET = {
  rest: { cbf: 1, o2: 1, glu: 1, hz: "10", band: "alpha, eyes closed" }, meal: { cbf: 1, o2: 1, glu: 1, hz: "10", band: "alpha and beta" },
  exercise: { cbf: 1.15, o2: 1.08, glu: .95, hz: "20", band: "beta" }, wake: { cbf: .97, o2: .97, glu: .97, hz: "10", band: "alpha" },
  n1: { cbf: .95, o2: .95, glu: .92, hz: "6", band: "theta" }, n2: { cbf: .88, o2: .86, glu: .8, hz: "13", band: "spindles on theta" },
  n3: { cbf: .76, o2: .75, glu: .62, hz: "1", band: "delta" }, rem: { cbf: 1.05, o2: 1, glu: .96, hz: "5", band: "sawtooth theta" }
};
const ACT = {
  rest:     { prefrontal: .55, motor: .2, sensory: .3, visual: .6, auditory: .35, broca: .3, wernicke: .4, cerebellum: .2, brainstem: .35, hypothalamus: .3, thalamus: .5, hippocampus: .35, amygdala: .2, pineal: .05, basal: .25, cingulate: .55 },
  meal:     { prefrontal: .4, motor: .3, sensory: .45, visual: .5, auditory: .4, broca: .35, wernicke: .4, cerebellum: .25, brainstem: .6, hypothalamus: .85, thalamus: .5, hippocampus: .3, amygdala: .35, pineal: .05, basal: .5, cingulate: .4 },
  exercise: { prefrontal: .3, motor: .95, sensory: .8, visual: .7, auditory: .4, broca: .1, wernicke: .15, cerebellum: .95, brainstem: .85, hypothalamus: .6, thalamus: .65, hippocampus: .5, amygdala: .3, pineal: .03, basal: .75, cingulate: .45 },
  wake:     { prefrontal: .35, motor: .2, sensory: .3, visual: .25, auditory: .4, broca: .1, wernicke: .15, cerebellum: .15, brainstem: .45, hypothalamus: .4, thalamus: .5, hippocampus: .25, amygdala: .2, pineal: .7, basal: .2, cingulate: .35 },
  n1:       { prefrontal: .2, motor: .12, sensory: .15, visual: .2, auditory: .2, broca: .05, wernicke: .1, cerebellum: .1, brainstem: .3, hypothalamus: .5, thalamus: .35, hippocampus: .25, amygdala: .15, pineal: .8, basal: .15, cingulate: .25 },
  n2:       { prefrontal: .15, motor: .1, sensory: .12, visual: .12, auditory: .15, broca: .05, wernicke: .08, cerebellum: .1, brainstem: .3, hypothalamus: .55, thalamus: .6, hippocampus: .35, amygdala: .12, pineal: .85, basal: .12, cingulate: .2 },
  n3:       { prefrontal: .3, motor: .2, sensory: .2, visual: .15, auditory: .15, broca: .1, wernicke: .1, cerebellum: .1, brainstem: .3, hypothalamus: .65, thalamus: .45, hippocampus: .6, amygdala: .1, pineal: .9, basal: .1, cingulate: .2 },
  rem:      { prefrontal: .12, motor: .45, sensory: .3, visual: .75, auditory: .3, broca: .2, wernicke: .3, cerebellum: .3, brainstem: .9, hypothalamus: .45, thalamus: .6, hippocampus: .65, amygdala: .85, pineal: .7, basal: .35, cingulate: .7 }
};
