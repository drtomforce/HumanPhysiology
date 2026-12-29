# Single neuron

Preserve #neuronFig (export Neuron) and its dendrites, soma, axonHillock, axon, myelin, nodes and terminal IDs. The page calls HH.advance(dt * 1000 / HH_SLOW) with dt in seconds and HH time in ms. Read HH.S.V in mV and HH.S.spikes as crossing times in ms. Step takes simulated and real seconds. Draw only when visible.

Use the page SVG geometry. Replace the whole-brain firing schedule in animateCloseups with the single-cell spike history in both lab views. Keep the diagram’s half-second illustrated transit, which is not an axon speed measurement. Compare no current, default pulses and identical pulses with naB enabled.

## Whole brain (default view)

Use the lateral #brainFig reference and animateAnatomy(dt) activity with seconds and normalized ACT values for rest, exercise and n3. Use intact circulation. Identify frontal, parietal, temporal, occipital, cerebellum and brainstem. Rotate to inspect the two hemispheres. Reserve the HH model for closeup.html.

## Cognition in 3D

Open cognition.html with #hemispheres, #emotion, #reward or #memory.
The hash selects a fresh experiment. All trials stay in the current page.
The viewer uses the whole-brain mesh and projection with a second layer of
schematic structures. The numbered sites are visible through the cortex.
Dots indicate the direction of the explanation, without modelling firing
rate, conduction time, signal strength or monosynaptic connectivity.

- **Visual field**. Switch the cue, predict the opposite visual cortex and
  follow the posterior callosal connection. See Occipital lobe and Corpus
  callosum in text/brain.txt. The cue is imaginary, with no fixation control.
- **Appraisal**. Compare an alarm response with a possible reinterpretation
  of the same words. See Amygdala and Prefrontal cortex in text/brain.txt.
  The example illustrates two interacting pathways. A chosen thought cannot
  establish what happened in an individual brain.
- **Reward**. See Midbrain and Basal ganglia in text/brain.txt and Schultz,
  Dayan and Montague (1997), https://doi.org/10.1126/science.275.5306.1593.
  For the ventral striatal target see Haber and Knutson (2010),
  https://doi.org/10.1038/npp.2009.129. The points, learning rate of 0.5
  and rounding to tenths are teaching choices. Try rewards of 10, 10 and 0.
- **Memory**. See Hippocampus, Prefrontal cortex and N3 in text/brain.txt.
  Correct positions count only when selected in order. The sleep view is
  independent of the trial. For frontoparietal working memory see D’Esposito
  and Postle (2015), https://doi.org/10.1146/annurev-psych-010814-015031.

The brain check includes lab/tests/cognition.mjs for the four experiments
at desktop and phone widths, with reduced motion and a dark phone theme.

### Attention, stress and plasticity

- **#attention** offers a colour-word Stroop task and an arrow flanker
  alternative. Each round balances six matches with six conflicts. The
  median uses only correct responses, timed from the presentation frame
  to the button click. This includes device and input latency. Try a
  deliberately wrong choice and check the denominator stays at six.
  The depicted regions are a teaching overview. See Cingulate gyrus and
  Prefrontal cortex in text/brain.txt. Task references include Stroop
  (1935), https://doi.org/10.1037/h0054651 and Eriksen and Eriksen
  (1974), https://doi.org/10.3758/BF03203267.
- **#stress** follows a speaker through rehearsal, a time cut and the use
  of an external reminder. Under pressure, predict how cortisol feedback
  affects ACTH. The view locates the brain and pituitary components only.
  The related glands page shows the adrenals and time courses. See the
  PVN and adrenal axis in text/glands.txt and Prefrontal cortex in
  text/brain.txt. No hormone value or task score is inferred.
- **#plasticity** switches the same camera to a schematic glutamatergic
  synapse. Test a burst alone, then a burst paired with depolarisation
  and repeat the original test. The pairing sets a persistent state
  until reset. It illustrates one NMDA-dependent form of potentiation.
  The counts, colours and bar lengths are diagram conventions. See
  Receptors in text/brain.txt. The model omits depression, time courses
  and variation across synapses.
