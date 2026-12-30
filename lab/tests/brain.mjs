import {checkCognition} from "./cognition.mjs";

// The brain and neuron models are live in organs/brain.html (tests/brain-views-check.mjs).
// The lab keeps the cognition experiments.
export async function checkBrain(browser,base,dir){
  await checkCognition(browser,base,dir);
}
