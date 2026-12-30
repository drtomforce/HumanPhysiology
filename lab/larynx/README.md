# Larynx and vocal folds

Open `index.html` in a current browser. There are no downloads or build steps. Audio starts on request. The default frame is paused at 45% of a cycle. The model uses the lab's own camera, pointer gestures and Canvas 2D with a software depth buffer.

**Intended use** is education, demonstration and expert review. All anatomy, sounds, presets and graphs are synthetic. Clinical validity has not been established. Do not use the outputs for diagnosis, treatment planning, risk assessment or measurement of a patient.

## Try a comparison

1. Choose Glottis close-up. Play sound and switch vowels. The resonances change while fold kinematics stay the same. In Advanced settings, choose Glottal source only and compare the spectrum.
2. Select Coronal section and scrub Cycle from 0% to 100%. The inferior margin starts opening first. The area graph marks the current phase. Try reducing subglottal pressure until vibration ceases.
3. Switch between Modal voice and Breathy voice. Compare the minimum glottal area. A persistent leak produces 100% open quotient according to the definition below.
4. Choose Left fold hypomobility and Kymogram. The patient's left edge appears at the top of the trace and on the right in the superior view. Adjust Left fold excursion and Left phase lag separately.
5. For Vocal nodules, inspect the close-up near 95% of the cycle. The imposed bilateral contour gives an hourglass opening. This is one possible pattern.

Drag or use arrow keys to turn, + and − to zoom, Home to restore the view. Turning away from the coronal section restores the uncut surfaces. Select a label or tissue for a short description. Escape closes the active overlay. Sound starts a slowed cycle unless reduced motion is enabled. Freezing the motion leaves real-time sound running.

## Model and assumptions

- Coordinates in millimetres are illustrative. Positive x points to the patient's left, y superiorly and z posteriorly. The 16 mm vibrating span and vowel table use the adult male reference in [the throat page](../../organs/throat.html#voice). Pitch is an independent target. Changing it does not rescale the airway or change the formant table.
- `model.js` builds parametric mucosal surfaces, a simplified epiglottis, thyroid shield, cricoid, paired cricothyroid muscles and upper tracheal rings. The arytenoid region is represented by mucosal prominences. The coronal cut adds a schematic muscle and cover. Fine tissue layers, joints, ligaments, hyoid, nerves and individual intrinsic muscles are incomplete or omitted. Lighting, vascular markings and colours are illustrative. The superior view is an anatomical projection, without endoscope optics.
- `simulation.js` prescribes edge motion from a skewed sinusoidal pulse. Excursion tapers toward both ends. The upper edge lags the lower by 0.115 cycle. Adduction changes resting wedge and pulse duration. Reduced left excursion also introduces a left-sided offset. Pressure above a heuristic onset threshold drives excursion. The 32% adduction cutoff, delays, amplitude, offsets, preset values, saturation limits and breathing noise are design choices. This model does not solve for self-oscillation, collision forces, airflow separation or tissue stress.
- Glottal area integrates 32 strips along the vibrating span at five heights and takes the smallest total cross section at each of 512 phases. It excludes a separate posterior cartilaginous airway. The model open quotient counts phases above 0.001 mm². This geometric definition differs from thresholds used in image segmentation or electroglottography. The kymogram plots prescribed upper edge positions at the midpoint for three identical cycles. It is not sampled video. Audio jitter and drift are excluded from both geometric traces.
- The sound path interpolates this area pulse, shapes it as a flow proxy, adds seeded aspiration noise and small pitch perturbations and differentiates the smoothed signal. The optional tract filter uses five resonators and a parallel contribution to F2 and F3. Vowel F1–F3 values come from the throat page. F4 and F5 are fixed at 3500 and 4500 Hz. Relative loudness is pressure-dependent with peak limiting. Neither amplitude nor pressure-to-loudness mapping has acoustic calibration. Quiet breathing uses filtered noise and a fixed open posture.
- The waveform shows 50 ms of pre-volume samples. The spectrum uses a 4096-point Hann-windowed FFT at 44.1 kHz from the beginning of the same buffer, peak-referenced within the displayed band, with an −80 dB display floor. There is no microphone input. WAV files contain two seconds of mono 16-bit PCM before volume and playback fades. CSV files contain sample coordinates and values in the units given in their headers. All processing is local.

## Sources and review

The starting point is the site's [throat model and four reading levels](../../text/throat.txt), particularly *Making a voice*, *Vocal folds* and *Glottis*. Published background for review includes Fant, *Acoustic Theory of Speech Production* (1960), [Peterson & Barney, 1952](https://doi.org/10.1121/1.1906875) for vowel formants, [Titze, 1988](https://doi.org/10.1121/1.395910) for small-amplitude oscillation and [Zhang, 2016](https://doi.org/10.1121/1.4964509) for voice production and control. The empirical parameter mappings here have not been fitted to those papers.

Before considering clinical deployment, obtain expert anatomical review against reference imaging, compare phase-resolved motion with calibrated high-speed endoscopy and simultaneous acoustic and aerodynamic measurements, and assess synthetic vowels with blinded listeners. Define the intended clinical task and performance criteria in advance and validate on independent subjects across relevant anatomy, pitches and pathologies. No such testing has been performed here.

Run `node lab/tests/lab-check.mjs larynx` and `node tests/run-all.mjs --quick` from the repository root. The lab test checks browser controls, motion, audio pitch and bounds, downloads, mobile behaviour and rendering performance. These checks cover software behaviour only.
