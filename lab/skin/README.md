# Skin • surface and barrier

Open index.html from disk. Compare healthy, eczema and eczema with emollient
at noon, then during the run at 18:00. The anatomy figure and the model use
the same skinNow() snapshot from organs/skin.html's dayState(hour). P.barrier
sets TEWL (g/m²/h) and the number and speed of water markers. P.stype (I–VI)
changes the pigment caps in the basal layer. Skin blood flow (sbf, L/min)
tints the dermis and changes flow. Sweat (sw, L/h) fills the duct and bead.
The day slider samples the day, not the separate heat experiment.

Call step(dt, real) in seconds and draw() while visible. On input, update
the snapshot and draw even when paused. focusPart uses page IDs corneum,
basale, reticular, collagen, follicle, sebaceous, eccrine, capillary,
hypodermis. The reference keeps additional detail in its two insets.
Lengths, relief, colours and marker sizes are illustrative. No individual
complexion, wrinkle depth or response to a product is predicted.
