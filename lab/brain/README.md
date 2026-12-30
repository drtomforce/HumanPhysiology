# Single neuron

Preserve #neuronFig (export Neuron) and its dendrites, soma, axonHillock, axon, myelin, nodes and terminal IDs. The page calls HH.advance(dt * 1000 / HH_SLOW) with dt in seconds and HH time in ms. Read HH.S.V in mV and HH.S.spikes as crossing times in ms. Step takes simulated and real seconds. Draw only when visible.

Use the page SVG geometry. Replace the whole-brain firing schedule in animateCloseups with the single-cell spike history in both lab views. Keep the diagram’s half-second illustrated transit, which is not an axon speed measurement. Compare no current, default pulses and identical pulses with naB enabled.

## Whole brain (default view)

Use the lateral #brainFig reference and animateAnatomy(dt) activity with seconds and normalized ACT values for rest, exercise and n3. Use intact circulation. Identify frontal, parietal, temporal, occipital, cerebellum and brainstem. Rotate to inspect the two hemispheres. Reserve the HH model for closeup.html.

## Cognition in 3D

Open cognition.html with #senses, #hemispheres, #emotion, #reward or #memory.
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

### What the reader sees

An experiment calls `viewer.seeing(icon, color, field)` to put a sign in front
of the eyes. The eyes, optic nerves, chiasm, tracts, relay in the thalamus and
optic radiations then stay in the figure, and a route that begins with "eyes"
follows them. Field 1 is the left visual field and -1 the right.
A fourth argument, "ear" or "palm", shows the ears or the right hand instead. The rest of a
route links areas for teaching and is not a fibre tract. Areas of cortex are
patches on its surface. Each lights up as the signal arrives.

Every name under the figure is a button, and so is every number in it. They
show the line for that place in areas.js. A new site needs a line there and a
source in experiments/FACTS.md.

### Attention, stress and plasticity

- **#attention** is a game in two rounds. First, tap a pad when it turns
  green, five times. A press before the cue or within 100 ms of it does
  not count. Then a colour-word Stroop task or an arrow flanker
  alternative, a guess, and bars that compare the times. Each round
  balances six matches with six conflicts. The median uses only correct
  responses, timed from the presentation frame to the press, not the
  release. The brain stands still while a response is timed. The best
  time is kept only while the page is open. Where the page has one
  column, every activity stands above the brain, which stays small at the foot
  of the screen until enlarged. One menu holds the views of the brain. This includes device and input latency. Try a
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

### Habits, cognitive ageing, sleep and decisions

- **#habits** keeps two independent cue histories. Two identical choices
  in succession switch the displayed example from goal selection to a
  cue-driven response. This is a display rule only. The tallies record
  choices in this session and the strip shows up to twelve per cue.
  See Basal ganglia in text/brain.txt and Yin and Knowlton (2006),
  https://doi.org/10.1038/nrn1919.
- **#ageing** pairs a code comparison with a vocabulary question. These
  untimed examples illustrate the difference between processing speed
  and accumulated knowledge. See the nervous system in text/lifespan.txt.
  The language illustration highlights two contributors to a distributed
  network. See Binder et al. (2009), https://doi.org/10.1093/cercor/bhp055.
- **#sleep** reuses the whole-brain signal generator in eeg.js. Each
  example starts with the same seed and discards the first ten seconds
  to let the rhythms settle. The N2 highlights use the generator's event
  times. Surface EEG and the memory illustration are independent.
  See N2, N3, REM and Hippocampus in text/brain.txt.
- **#decisions** compares a constant five points to a Bernoulli draw
  worth ten or zero. The expected draw is ten times the probability of
  winning. A new probability clears old outcomes. The difference from
  that mathematical mean need not match a person's subjective prediction.
  See Prefrontal cortex and Basal ganglia in text/brain.txt.

### Exercise and cognition

Open #exercise and compare Rest with Moderate run. The whole brain and
this activity use the same MET and ACT tables in states.js. With healthy
flow the model reports 700 × cbf mL/min of blood and 50 × o2 mL/min of
oxygen. The three simultaneous glows use the motor, sensory and cerebellar
activity factors. Their pulsing and sizes have no timing or imaging scale.
The prediction about very hard exercise is qualitative. See Exercise in
text/brain.txt and The brain in text/exercise.txt.

Repeated training locates the hippocampus and links the older-adult
walking study in fact-check/sources.json (erickson2011). No growth rate
or change to the visitor’s own memory is simulated.

### Everyday cognition

The experiment menu groups all eighteen activities by topic. The previous
and next buttons follow menu order. A hash still opens any activity
directly. The six activities below highlight sets of regions together.
They omit directional signals because the selected structures do not
describe a single serial pathway. All choices stay on the page.

- **#fatigue** compares sleep at 23:00 with staying up until 06:30. This
  is Process S from organs/brain.html, with the periodic initial value
  solved directly from the waking and sleeping exponentials. The scale
  is relative sleep pressure. Circadian alerting, caffeine and task
  fatigue are outside this comparison.
- **#motivation** closes in on the wait at which twelve later stops beating
  eight now, in three choices, then asks the same a year away. The curve is
  illustrative hyperbolic discounting, V = A/(1+kD), with k set so that V is
  eight at the geometric mean of the last wait accepted and the first
  refused. The model always expects a switch at a year for these waits. See
  Prefrontal cortex and Basal ganglia in text/brain.txt and Kable and
  Glimcher (2007), https://doi.org/10.1038/nn2007.
- **#rumination** sorts six thoughts into circles and steps. The piles are a
  teaching choice. The default network markers are the same for every
  circling thought. See Rest and Cingulate gyrus in text/brain.txt,
  Andrews-Hanna et al. (2014), https://doi.org/10.1111/nyas.12360 and
  Watkins (2008), https://doi.org/10.1037/0033-2909.134.2.163.
- **#meditation** steps through an example of focused attention, wandering,
  awareness and returning. The region selection is schematic. See Hasenkamp
  et al. (2012), https://doi.org/10.1016/j.neuroimage.2011.07.008.
- **#social** shows one drawn expression three times, with a different
  story, skin and hair, then puts the three side by side. See Temporal
  lobe, Prefrontal cortex and Amygdala in text/brain.txt, Aviezer et al.
  (2008), https://doi.org/10.1111/j.1467-9280.2008.02148.x and Barrett et
  al. (2019), https://doi.org/10.1177/1529100619832930.
- **#nutrition** takes seven half-hour blood glucose samples from
  data/vitals.json, beginning at noon. Brain glucose use follows BASE.glu
  from organs/brain.html and the corresponding rest or meal factor in
  states.js. See the meal section in text/brain.txt. The activity models
  the usual healthy day only and infers no performance change.
