# Rotation trial, ninth pass: turning quality

Most figures spin by themselves, so the turning view is the one a reader sees first. Earlier passes drew it with flat faces, hard edges and at most one pixel per CSS pixel, which was plainly rougher than the live page on a sharp screen. The turning view now has the light, edges and resolution of the still view, and gives them up only when frames stay slow. The simplified sarcomere mesh is gone: on a phone it saved nothing.

## Turning frames against the live figure at rest

`check.mjs`, device pixel ratio 2, 14 figures at 1280 and 390 px. The highest value of any figure: share of drawn pixels that differ by more than 24 of 255 levels, and mean shift of a colour channel.

| Tier | Pixels that differ | Mean shift |
|---|---:|---:|
| 1, normal | 0.8% | 1.2 |
| 2, slower | 19.5% | 3.0 |
| 3, slowest | 25.1% | 4.8 |

The splenic slits, with their thin tubes, set the values of tiers 2 and 3. Tier 2 looks slightly soft and tier 3 softer, with visible corners on the eye.

## Time per redraw

Milliseconds at fixed angles, with a pixel read back after each draw so that the canvas work the live page puts off is counted. Mean of two runs of eight redraws, Chromium without a GPU on a cloud machine. The tier adapts during the run.

| Figure | 1280 px, ratio 2, live | Trial | 1280 px, 4× slowdown, live | Trial | 390 px, 4× slowdown, live | Trial |
|---|---:|---:|---:|---:|---:|---:|
| Swallow | 12.7 | 5.6 | 24.5 | 10.9 | 33.4 | 12.4 |
| Voice box | 24.6 | 16.9 | 70.2 | 28.7 | 34.8 | 29.1 |
| Skin | 20.4 | 11.4 | 36.1 | 19.6 | 45.6 | 19.4 |
| Whole muscle | 21.4 | 7.2 | 39.4 | 17.1 | 52.1 | 14.5 |
| Sarcomere | 34.3 | 9.1 | 51.3 | 19.6 | 75.4 | 16.0 |
| Pancreas | 23.0 | 8.2 | 48.1 | 18.1 | 42.8 | 12.5 |
| Spleen | 12.2 | 4.6 | 20.9 | 9.1 | 26.6 | 9.8 |
| Splenic slits | 16.0 | 5.9 | 40.4 | 12.3 | 38.3 | 10.8 |
| Ear | 30.8 | 11.3 | 60.1 | 22.8 | 58.9 | 20.5 |
| Travelling wave | 7.7 | 3.7 | 13.5 | 7.8 | 14.1 | 7.7 |
| Eye | 36.2 | 10.3 | 69.0 | 18.3 | 65.2 | 17.2 |
| Visual pathway | 20.2 | 7.7 | 40.3 | 19.2 | 42.5 | 15.7 |
| Digestive tract | 28.0 | 10.0 | 68.9 | 21.2 | 66.3 | 19.1 |
| Gut wall | 13.4 | 5.9 | 24.8 | 11.3 | 32.6 | 12.0 |

Every figure is faster than live, but slower than in pass eight, and most miss the 4 and 12 ms targets. The 4× columns at 1280 px use a pixel ratio of 1. In Spin at 1280 px and ratio 2, the eye, sarcomere and digestive tract drew 60 times a second, against 25 to 32 live, and 15 to 20 at 4×, against 6 to 7. Synchronous time alone, as in the passes below, puts several live figures ahead, because it leaves out their deferred painting. A physical phone is still needed.

## Verification

All fixed and export views matched the live page at both widths, the voice box after the documented label refresh. All 672 label comparisons and the depth order checks passed. Both quick suites passed all nine checks, and the six browser suites passed on the staged site. Drag was not timed again.

# Rotation trial, eighth pass

The sarcomere still exceeds the 12 ms target for drag at 4× slowdown. The two muscle figures now reuse projected face bounds for picking and sort faces and markers in depth bands before resolving their exact order. The moving mesh has the same 1,873 faces at 390 px, down from 2,406 at rest.

## Sarcomere drag at 390 × 900

Both builds used the organ pages from `0a4c4ed` and Chromium 156.0.8078.79 on the same cloud machine. Pass seven used the adapter from `e91cddf`. Each row covers 30 pointer moves over 78.3° after six warm-up moves. All 180 measured moves drew a frame. The first pointer move is shown separately. The page can start spinning before the test stops Spin, so this first move may reuse an existing mesh.

| Pass in run order | First move (ms) | Mean handler (ms) | Handler p95 (ms) | Total draws | Total model time per move (ms) |
|---|---:|---:|---:|---:|---:|
| 7 | 54.0 | 34.06 | 56.8 | 31 | 26.99 |
| 8 | 85.9 | 14.77 | 35.2 | 30 | 7.92 |
| 8 | 14.0 | 30.32 | 77.3 | 31 | 23.80 |
| 7 | 43.8 | 25.04 | 47.1 | 30 | 15.67 |
| 7 | 32.7 | 26.70 | 42.7 | 30 | 16.40 |
| 8 | 14.4 | 12.51 | 17.3 | 30 | 7.31 |

The mean synchronous handler time fell from 28.60 to 19.20 ms. Times varied widely. Pass seven averaged 16.37 ms in the earlier environment, so compare builds within this run. Total model time includes intervening animation draws and excludes the label overlay. It overlaps the handler time. Neither includes deferred compositing. A physical phone is still needed for the first turn and sustained drag.

## Matched turns and Spin

With simulation time held constant at 390 px and 4× slowdown, the paired test forced 40 draws per turn after warm-up, alternating build order. The mean per redraw fell from 16.02 to 8.35 ms. The four pass-seven means were 17.46, 14.34, 14.63 and 17.63 ms. Pass eight measured 5.39, 8.55, 8.48 and 10.99 ms. All 320 frames recalculated labels. This isolates rendering from page updates and gesture handling.

At 1280 × 900, Spin includes ticks skipped by the redraw limiter. Both figures met the 4 ms target at normal speed and exceeded 12 ms at 4×.

| Figure | Normal speed (ms/tick) | Draws / ticks | 4× (ms/tick) | Draws / ticks |
|---|---:|---:|---:|---:|
| Whole muscle | 1.29 | 75 / 149 | 14.93 | 50 / 63 |
| Sarcomere | 1.73 | 74 / 148 | 18.43 | 43 / 47 |

## Review

All 672 label comparisons passed at 390 and 1280 px across the 14 figures. For the muscle and sarcomere, the reference used an exhaustive polygon search. All 96 depth comparisons matched a stable sort of the same faces and markers. The staged muscle figure suite and the Simple and Full muscle view checks passed. Both sites passed all nine quick checks. The standard lab runner has no registered model.

Of 104 fixed and export comparisons, 103 matched the live page directly. The narrow voice box matched after the documented refresh of the live labels. On the narrow travelling wave, the red annotations near the peak overlap in both the live and trial turning views.

The desktop and narrow turning images of the muscle and sarcomere matched pass seven byte for byte. Compared with the live page, the moving sarcomere still has angular edges and changes which labels are visible. The staged ledger differs from pass seven only in the tracked copies of `scene` and `modelLabels`. Compared with live, the whole trial marks 40 entries unchecked, including the three previously checked models `createSarcomere`, `createSkin` and `createLarynx`. Leave these for review at promotion.

# Rotation trial, seventh pass

The sarcomere and whole muscle can now skip one animation redraw after a pointer move. The simulation still advances. The next pointer move or animation tick displays the updated pose. A rebuild, canvas reset, Spin or export bypasses reuse.

## Sarcomere drag at 390 × 900

Chromium 156.0.8078.79 ran at 4× CPU slowdown. Each build ran three times with six warm-up moves and 30 measured moves over 78.3° per run. See the [raw measurements in run order](drag-timings.tsv). The previous build is `d8a4a8f`.

| Measurement | Pass six | Pass seven |
|---|---:|---:|
| Pointer moves drawn | 90/90 | 90/90 |
| Model draws including animation | 134 | 90 |
| Mean total model time per move | 20.24 ms | 10.76 ms |
| Mean pointer handler time | 19.91 ms | 16.37 ms |

Model time fell 47% across the sampled runs. It covers model drawing between moves and excludes the shared label overlay. Handler time includes labels and only the synchronous work inside each pointer event. These measurements overlap. Both exclude deferred compositing. Handler times varied from 14.16 to 19.77 ms in pass seven, above the 12 ms target. Physical phone performance remains unverified.

The comparison check exercises a move followed by a simulation step, a stationary hold, a cleared canvas and release for both muscle figures. The sarcomere turning captures matched pass six byte for byte at both widths.

# Rotation trial, sixth pass

This pass isolates the cost of placing labels. The previous renderer is `cd799bd`. Both timing builds used organ source `110398c`. The package incorporates `8945640`, which changed experiment settings on the skin and throat pages and left the tested renderer intact. The lab now groups the projected faces for each label when the mesh changes. It recalculates anchors and checks visibility on every turn. Large scenes start using the existing spatial index at the first visibility query during motion.

## Paired timings at 4× CPU slowdown

Chromium ran two rounds of four 40° turns per build and viewport after warm-up, alternating build order. The [paired test](paired.mjs) forces one redraw per degree at fixed simulation time. Each mean covers 320 redraws. Layout time includes finding visible anchors and positioning text. Total time also includes drawing the model, text and leader lines. Neither includes deferred compositing. See [individual turns](label-timings.tsv) for variation.

| Width | Figure | Previous layout (ms) | New layout (ms) | Layout time saved | Previous total (ms) | New total (ms) |
|---|---|---:|---:|---:|---:|---:|
| 390 | Sarcomere | 2.35 | 1.70 | 27.5% | 11.08 | 10.25 |
| 390 | Eye | 1.05 | 0.73 | 30.8% | 9.18 | 7.72 |
| 1280 | Sarcomere | 3.42 | 1.95 | 42.9% | 16.53 | 11.94 |
| 1280 | Eye | 0.88 | 0.87 | 1.8% | 11.64 | 10.16 |

## Simulated drag

The separate 390 × 900 pointer test used 30 moves after six warm-up moves with 4× CPU slowdown. Each sample covers 78.3°. These are end-to-end synchronous handler measurements. See [the raw log](timings.tsv) for the `pass5-repeat` and `pass6` rows.

| Figure | Previous mean (ms) | New mean (ms) | Previous p95 (ms) | New p95 (ms) |
|---|---:|---:|---:|---:|
| Sarcomere | 13.21 | 14.90 | 21.8 | 30.3 |
| Eye | 10.08 | 9.85 | 21.1 | 20.0 |

The sarcomere missed the 12 ms drag target despite faster label placement. A reverse-order repeat measured 14.74 ms for the sarcomere and 9.66 ms for the eye in the new build. The previous build ran during other workspace activity in that repeat, so use the first comparison above. The desktop eye layout difference is small relative to run-to-run variation.

## Verification

The [label check](check.mjs) compares the original and optimized layouts on identical projected meshes. Across 14 figures at 390 and 1280 px, all 672 comparisons matched for visible labels, text, anchor coordinates and text bounds. Each figure completed a 360° turn in 24 steps with changing pitch and a model rebuild halfway through where supported. This checks placement parity, including any pre-existing crowding.

All 36 fixed views of the eye, visual pathway, muscle and sarcomere matched the live source. The nine quick checks passed on both sites. The muscle figure suite passed in light and dark modes. Physical phone validation remains open.

# Rotation trial, fifth pass

The baseline is lab build `aebaf35`. Both versions use organ source `110398c`. Tests ran in Chromium 156 on one cloud machine. The final change applies to moving eyes and sarcomeres on screens up to 700 CSS pixels wide. Both figures keep the previous desktop geometry and the original stationary and export views.

## Matched mobile turns at 4× slowdown

The [paired test](paired.mjs) alternated the order of the builds at 390 × 900. Each 40° turn forces one redraw per degree after warm-up with simulation time held constant. The four samples are means in milliseconds per redraw. They exclude gesture handling and deferred browser paint.

| Figure | Build | Moving faces | Mean ms | Four turns |
|---|---|---:|---:|---|
| Eye | Previous | 1596 | 18.93 | 24.62, 17.11, 23.37, 10.60 |
| Eye | Current | 1090 | 13.74 | 19.76, 10.86, 11.89, 12.45 |
| Sarcomere | Previous | 2406 | 25.73 | 30.89, 23.27, 25.98, 22.79 |
| Sarcomere | Current | 1873 | 22.42 | 24.88, 21.96, 17.92, 24.91 |

## Automatic Spin and simulated drag

Spin samples at 1280 × 900 include rate-limited ticks. The drag test at 390 × 900 measures 30 pointer moves over the same 78.3° arc. The [timing log](timings.tsv) gives redraw counts, angles and 95th percentiles. The table compares `pass4-repeat` and `pass5`. A separate baseline repeat at 4× ranged from 7.23 ms for eye Spin to 22.67 ms for sarcomere drag. Desktop results vary with load.

| Figure | Test | Previous | Trial | Previous 4× | Trial 4× |
|---|---|---:|---:|---:|---:|
| Eye | Spin | 2.67 | 2.59 | 13.28 | 13.92 |
| Eye | Drag | 2.52 | 1.78 | 15.66 | 9.81 |
| Sarcomere | Spin | 1.63 | 2.77 | 14.04 | 26.49 |
| Sarcomere | Drag | 3.74 | 3.54 | 19.97 | 15.90 |

At 4× both mean drag times fell. Only the eye met 12 ms for drag. Neither model met 12 ms in the separate matched turns. Both desktop Spin samples were slower than the previous build, particularly the sarcomere. These runs do not establish a desktop improvement.

## Verification and tradeoffs

The moving sarcomere uses fewer intermediate rings along straight filaments and fewer faces on pumps, channels and the reticulum. Moving edges appear more angular. Each narrow-screen model now keeps a second mesh after the first turn. This increases memory use and adds work to the first turn, which the warmed timings exclude.

An earlier prototype applied the additional sarcomere simplification to desktop and changed label lookup across the renderer. At 4× its desktop sarcomere Spin averaged 16.11 and 20.91 ms, above both baseline samples. The final build drops those changes. The prototype rows are retained in the timing log.

All 36 fixed views matched the live source across desktop and simulated mobile, covering the eye, visual pathway, whole muscle and sarcomere. With simulation time frozen, the tests checked eye part names, mesh counts per sarcomere part, and myosin head identities and tip positions through turns, selection, rebuilding and export. The compact eye uses the existing mobile zonule count. All nine quick checks passed on the checkout and staged site. Both pages passed the Simple and Full view checks at 390 and 1240 px. The muscle figure suite passed in light and dark modes. The lab checker has no registered model. Physical phone validation remains open.

# Rotation trial, fourth pass

The trial uses the same organ pages as `4334f4c`, from `110398c`. Both versions ran in Chromium 156 on one cloud machine. These samples cover the eye and sarcomere. The other 12 figures still need a full retest.

## Automatic Spin and simulated drag

Mean synchronous milliseconds per visible tick at 1280 × 900 or per pointer move at 390 × 900. Spin includes rate-limited ticks, so the two builds can cover different angles. Drag covers the same 78.3° arc. The [timing log](timings.tsv) includes redraw counts, angles and 95th percentiles under `pass3-repeat` and `pass4`. Neither test includes deferred browser paint.

| Figure | Test | Previous | Trial | Previous 4× | Trial 4× |
|---|---|---:|---:|---:|---:|
| Eye | Spin | 2.75 | 3.19 | 13.54 | 19.58 |
| Eye | Drag | 2.33 | 2.38 | 13.77 | 11.45 |
| Sarcomere | Spin | 1.96 | 2.25 | 27.97 | 14.88 |
| Sarcomere | Drag | 3.61 | 3.16 | 16.76 | 19.10 |

Both figures met 4 ms on desktop in this sample. At 4× slowdown, only eye drag averaged under 12 ms. On a second 4× run in reverse build order, eye Spin took 12.55 ms in the previous version and 12.39 ms in the trial. Timing variation makes a sustained improvement hard to establish.

At 4× slowdown the initial sarcomere drag took 18.68 ms versus 16.76 ms previously. A second run took 21.20 ms versus 13.82 ms. I restored the original normal calculation for canvases up to 420 CSS pixels wide. The table uses the final drag results. The sarcomere still missed its target and remained slower than the previous sample. Desktop timings precede that narrow-screen adjustment. The previous narrow trials are logged under `pass4-initial` and `pass4-retest`.

## Identical camera turns

The [paired test](paired.mjs) forces 40 redraws at one-degree intervals, holds the simulation still and alternates the order of the two builds. The table combines two runs of four measured turns per build after warm-up at 4× slowdown. This isolates rendering work. It does not measure continuous playback or phone performance.

| Figure | Version | Moving faces | Mean ms per redraw | Four turns, first run | Four turns, repeat |
|---|---|---:|---:|---|---|
| Eye | Previous | 1596 | 15.57 | 16.74, 10.50, 11.71, 10.58 | 19.20, 22.02, 17.75, 16.04 |
| Eye | Trial | 1090 | 11.78 | 13.26, 8.55, 10.43, 8.22 | 10.84, 18.13, 12.00, 12.82 |
| Sarcomere | Previous | 3019 | 20.51 | 24.58, 17.66, 17.60, 18.59 | 25.54, 20.29, 16.36, 23.45 |
| Sarcomere | Trial | 2406 | 17.14 | 14.57, 12.41, 15.38, 13.46 | 32.00, 20.10, 11.71, 17.50 |

## Verification and limits

At rest the eye has 3,154 opaque mesh faces and the sarcomere has 3,019. The moving eye shows more angular curves, particularly around the lens and vessels. The sarcomere retains the same number of myosin heads. The second mesh costs memory and the first turn builds it on demand. A trial that filled four-sided faces by walking both edges together made both 4× Spin samples slower and was discarded.

All 36 fixed canvas captures for the eye, visual pathway, whole muscle and sarcomere matched live at both widths. Both quick suites passed all nine checks. Before the narrow-screen adjustment, the staged eye and muscle view tests passed in Simple and Full at both widths. The muscle figure suite passed in light and dark modes. The standard lab checker has no registered model. Physical phone validation and owner review remain open.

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
