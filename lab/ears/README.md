# Travelling wave

Use the healthy reference wave(P, null, V.freq, V.level). Compare 500 and 4,000 Hz at the site's default 60 dB SPL, keeping the level constant. Sim.S.W.pts contains distance from base in mm and response in dB re 1 nm. yc is characteristic position and peakAt is the sampled maximum in mm. Preserve #waveChart and the Travelling wave export name. The chart has no selection IDs. Use the ear anatomy ID basilar for the membrane.

The page increments wT by dt in simulation seconds before drawing the visible chart. Both views use this same clock and drawWave's illustrative phase and envelope, with exaggerated displacement. Keep the model step(dt, real) arguments in seconds. No sound playback.

## Whole right ear (default)

Pair #earFig (The ear in section) with a rotatable outer, middle and inner ear.
Use soundAt(P) in dB SPL for quiet, talk and street. Preserve the healthy resting
settings of renderEar() and animateEar(dt). Both dt and real are seconds. The
illustrative clock slows and magnifies ossicular movement. Blue arcs track the
canal waves, a blue point follows cochlear fluid and light points follow the
nerve branches. Use pinna, canal, drum, malleus, incus, stapes, middleear, oval, eustachian,
vestibule, canals, cochlea and nerve for selection. The uncoiled membrane
comparison has its own pitch controls in closeup.html.
