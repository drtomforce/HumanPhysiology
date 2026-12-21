# Single neuron

Preserve #neuronFig (export Neuron) and its dendrites, soma, axonHillock, axon, myelin, nodes and terminal IDs. The page calls HH.advance(dt * 1000 / HH_SLOW) with dt in seconds and HH time in ms. Read HH.S.V in mV and HH.S.spikes as crossing times in ms. Step takes simulated and real seconds. Draw only when visible.

Use the page SVG geometry. Replace the whole-brain firing schedule in animateCloseups with the single-cell spike history in both lab views. Keep the diagram’s half-second illustrated transit, which is not an axon speed measurement. Compare no current, default pulses and identical pulses with naB enabled.

## Whole brain (default view)

Use the lateral #brainFig reference and animateAnatomy(dt) activity with seconds and normalized ACT values for rest, exercise and n3. Use intact circulation. Identify frontal, parietal, temporal, occipital, cerebellum and brainstem. Rotate to inspect the two hemispheres. Reserve the HH model for closeup.html.
