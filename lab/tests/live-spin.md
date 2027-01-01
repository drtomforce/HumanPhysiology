# 3D performance and QA

Checked main commit `407f468` with Chromium 156.0.8078.79 on a two-CPU cloud instance. All nine quick checks and nine selected browser checks passed. The browser checks covered the shared views on eight organ pages, larynx, swallowing, skin, whole muscle and sarcomere, joints, organ rides, ride buttons and ride panels.

## Spin at 1280 × 900

Mean synchronous milliseconds per visible animation tick, including label work and ticks skipped by the model’s redraw limiter. Targets are 4 ms and 12 ms respectively. Three figures met the first target. None met the second in this run.

| Figure | Desktop | 4× slowdown |
|---|---:|---:|
| Skin | 15.86 | 96.49 |
| Swallow | 2.33 | 31.07 |
| Voice box | 18.87 | 165.44 |
| Pancreas | 11.90 | 45.55 |
| Spleen | 4.17 | 24.96 |
| Splenic slits | 13.26 | 72.48 |
| Ear | 14.56 | 55.91 |
| Travelling wave | 3.98 | 17.83 |
| Eye | 15.01 | 96.42 |
| Visual pathway | 10.23 | 60.58 |
| Digestive tract | 17.02 | 89.24 |
| Gut wall | 5.62 | 30.97 |
| Whole muscle | 4.32 | 32.70 |
| Sarcomere | 3.74 | 51.76 |

## Priority figures

Each pair gives normal CPU speed followed by 4× slowdown, in milliseconds. Repeat and compact use Spin at desktop width. Compact forces the existing small-screen detail settings in memory. Drag uses 30 synthetic touch moves after six warm-up moves at 390 × 900 with the page’s usual mobile settings. Drag times cover the pointer handler’s rotation and draw work only.

| Figure | Repeat | Compact | Drag |
|---|---:|---:|---:|
| Skin | 13.67 / 76.14 | 11.86 / 62.09 | 14.17 / 56.01 |
| Swallow | 3.16 / 26.88 | 2.40 / 15.96 | 3.99 / 25.88 |
| Voice box | 19.62 / 174.71 | 12.36 / 133.39 | 11.10 / 74.27 |

## How to read the results

The timer excludes deferred browser paint, compositing and the rest of the simulation. Each Spin sample follows one second of warm-up and covers about 2.5 seconds of rotation. The camera travels less when frames stall, so samples need not cover identical angles. The gut wall had only seven ticks under slowdown. Compare repeated runs on the same machine before judging a change. These measurements do not establish a regression or predict physical phone performance.

The voice box spent 18.28 of 18.87 ms per tick inside the model in the first desktop run. Skin spent 14.11 of 15.86 ms there. Profile the voice box’s mesh construction and pixel rendering during camera changes first, then skin’s layer redraws. Check the digestive tract and eye alongside skin. Keep physical phone checks open.

## Reproduce

Run each benchmark separately with Playwright and Chromium available. The lab test instruments browser responses without writing to the organ pages.

```sh
node tests/run-all.mjs --quick
node tests/run-all.mjs -j 3 organ3d-views skin-figure throat-figure larynx-figure muscle-figures muscle-joints ride-buttons ride-panels organ-rides
node lab/tests/live-spin.mjs skin throat pancreas spleen ears eyes gut muscles
node lab/tests/live-spin.mjs --mobile --drag skin throat
node lab/tests/live-spin.mjs --compact skin throat
node lab/tests/live-spin.mjs skin throat
```
