# Pupil comparison

Use the paired eyes in buildPath() and renderPath() from organs/eyes.html. Keep #pathFig, export name The visual pathway, and the retina target on both eyes. The remaining pathway is outside the pupil comparison. Keep the page’s L and R orientation and torchChoice values off, L and R.

For each torch or lesion change set Sim.S.pu = pupils(P, V.torch). Both views read L and R as diameters in mm. The reference radius in SVG units is clamp(diameter * 1.4, 2, 11.5). The page advances swingT with real seconds in O.onTick(dt, real) and switches sides after 2.5 seconds. Use visible-only drawing and manual torch changes under reduced motion.

Compare defaults and lesion lon with the light off and on each side. Run node --test lab/tests/eyes-inputs.test.mjs to verify the six input cases.
