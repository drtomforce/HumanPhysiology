# Rotation trial, third pass

The third pass covers the whole muscle and sarcomere. Chromium 156 ran the trial and then the previous adapter from `510c0f1` on the same machine, one browser at a time. Both use organ source `110398c`. The table shows synchronous milliseconds per visible Spin tick or simulated touch move. Spin includes rate-limited ticks. Neither measurement includes deferred browser paint. The [raw data](timings.tsv) labels these runs `pass3` and `pass2-repeat`. Earlier rows marked `current` belong to the second pass.

| Figure | Test | Previous | Trial | Previous 4× | Trial 4× |
|---|---|---:|---:|---:|---:|
| Whole muscle | 1280 px Spin | 3.14 | 1.41 | 41.74 | 9.10 |
| Whole muscle | 390 px drag | 5.85 | 3.48 | 26.89 | 10.26 |
| Sarcomere | 1280 px Spin | 3.68 | 2.28 | 42.79 | 23.62 |
| Sarcomere | 390 px drag | 4.45 | 3.73 | 25.55 | 18.05 |

Both figures averaged under 4 ms on desktop. At 4× slowdown the whole muscle averaged under 12 ms for both interactions, but its 95th percentiles were 22.3 ms for Spin and 21.1 ms for drag. The sarcomere remained above target for both interactions. The other 12 figures were not timed again. Physical phone validation remains open.

## What changed

Both models interleave circular markers with mesh faces in depth order. Previously a single marker sent the entire frame through separate Canvas fill and stroke calls for each face. During turns these markers now use the same pixel buffer as the faces. The camera still projects every filament and head. At slower speeds wide canvases use 70% of the width and height for this buffer. Label placement skips tracking the previous anchors when a turn already requires a fresh layout.

## Verification

All 20 fixed images matched the live source pixel for pixel across desktop and simulated mobile. Each model was checked at startup, at rest after turning, at double resolution, during an export after selection and rebuild with Spin enabled, and after stopping again. The test also verified that both models drew markers in the moving buffer. The turning images show more angular edges and simplified marker outlines. The standard lab checker has no registered muscle model, so these checks run against generated pages.

All nine quick checks passed on both the checkout and the staged site. Both staged browser suites for muscle figures and joints passed in sequence.

# Rotation trial, second pass

The live source is commit `110398c`. The previous lab adapter was `1e8db6f`. All three versions used the same organ page source. Timing runs used Chromium 156 on the same cloud instance, one browser at a time. These means cover synchronous work including labels. They exclude deferred paint and compositing. [Full timing data](timings.tsv) gives redraw counts, 95th percentiles and arc lengths. A physical phone is still needed for device validation.

## Findings

Thirteen of 14 figures met the desktop target in the full run. The ear took 4.34 ms. Five met both targets. Slits were just inside the slower limit at 11.93 ms. The ear measured 3.33 ms and the eye 3.19 ms in an earlier run of the same candidate, so allow for run-to-run variation near each threshold.

Compared with the first lab trial, all three priority figures improved at both speeds in Spin. The visual pathway and travelling wave took longer on desktop. The largest remaining 4× costs were the sarcomere and whole muscle.

## Spin at 1280 × 900

Milliseconds per visible tick, including rate-limited ticks. Each 2.5-second sample follows one second of warm-up. A stalled page rotates through a shorter arc. Targets are 4 ms and 12 ms with 4× CPU slowdown.

| Figure | Live | Previous | Current | Live 4× | Previous 4× | Current 4× |
|---|---:|---:|---:|---:|---:|---:|
| Splenic slits | 8.62 | 4.44 | 2.52 | 45.79 | 25.88 | 11.93 |
| Ear | 14.67 | 5.52 | 4.34 | 67.03 | 35.68 | 19.26 |
| Eye | 14.53 | 6.03 | 3.59 | 95.02 | 34.53 | 23.61 |
| Spleen | 4.43 | 2.42 | 2.15 | 21.73 | 10.31 | 8.13 |
| Travelling wave | 3.45 | 2.78 | 2.95 | 21.87 | 23.91 | 10.88 |
| Visual pathway | 9.70 | 3.10 | 3.95 | 61.59 | 21.70 | 20.18 |

## Drag at 390 × 900

Milliseconds per synthetic touch move. Both CPU speeds cover the same arc, with 30 measured moves after six warm-up moves.

| Figure | Live | Previous | Current | Live 4× | Previous 4× | Current 4× |
|---|---:|---:|---:|---:|---:|---:|
| Splenic slits | 15.25 | 4.75 | 1.66 | 62.32 | 29.45 | 9.35 |
| Ear | 13.87 | 3.47 | 2.29 | 76.75 | 11.52 | 9.18 |
| Eye | 11.93 | 3.36 | 2.51 | 102.00 | 32.53 | 10.93 |
| Spleen | 4.60 | 0.66 | 1.04 | 17.84 | 7.02 | 4.56 |
| Travelling wave | 1.25 | 0.77 | 0.87 | 15.20 | 4.14 | 3.07 |
| Visual pathway | 9.07 | 2.35 | 1.86 | 60.30 | 11.30 | 6.43 |


All six means were under 12 ms at 4×. The ear, eye and slits still had 95th percentiles above 15 ms. The ear averaged 14.88 and 13.08 ms in two trials with the new edge routine. Retaining the previous routine on narrow canvases brought it to 9.18 ms. The desktop measurements preceded this narrow-canvas change.

## Other figures using the same renderer

Current Spin results in milliseconds per visible tick at 1280 × 900.

| Figure | Desktop | 4× slowdown |
|---|---:|---:|
| Swallow | 1.37 | 7.68 |
| Voice box | 2.75 | 21.15 |
| Skin | 2.63 | 13.21 |
| Digestive tract | 3.98 | 19.54 |
| Gut wall | 1.88 | 9.13 |
| Pancreas | 3.14 | 14.13 |
| Whole muscle | 2.64 | 36.42 |
| Sarcomere | 3.02 | 43.10 |

## Image checks

All 48 desktop comparisons and 47 of 48 narrow-screen comparisons matched the live source directly. On the narrow screen, the stationary voice box had different label positions after a turn. Refreshing the live label layout gave a pixel match with the untouched trial frame. The checks include startup, rest after a 28° turn and double resolution for 14 figures. For the eye, ear and splenic slits, selection and a model rebuild during rotation were followed by a double-resolution render while Spin was enabled and a final stationary view. During rotation the reduced surfaces have softer edges and visible facets. The small cell images use 4° camera increments during motion.

## Functional checks

All nine quick checks passed on both the unchanged checkout and staged site. The staging command regenerated the trial ledger and left changed functions unchecked. All six browser suites passed sequentially on the final staged build. In an earlier run with concurrent browser activity the desktop muscle joint test missed the end of a movement. It passed in isolation and in the final run with unchanged assertions and time limits.
