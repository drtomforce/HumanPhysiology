# Rotation results

Baseline and lab candidate built from main commit `b99d64a`. Chromium 156 on the same two-CPU cloud instance. Each benchmark ran alone. These samples measure synchronous JavaScript and canvas work. They exclude later browser painting and compositing. No physical phone was available.

Seven figures met the desktop target, up from three. Swallowing and the spleen met both targets. The travelling wave was essentially unchanged on desktop (3.30 to 3.32 ms). At 4× the largest remaining costs were the splenic slits, ear and eye. No new organ pages were published.

## Spin

1280 × 900. Means in milliseconds per visible tick, including rate-limited ticks. The desktop target is 4 ms and the 4× target is 12 ms. Short Spin runs cover different arcs when a page stalls. See the [timing data](timings.tsv) for sample counts, redraw counts, angles and 95th percentiles.

| Figure | Original | Trial | Original 4× | Trial 4× |
|---|---:|---:|---:|---:|
| Swallow | 3.39 | 1.43 | 25.09 | 10.04 |
| Voice box | 13.07 | 2.48 | 148.19 | 22.79 |
| Skin | 12.89 | 4.16 | 57.84 | 20.81 |
| Eye | 13.63 | 6.04 | 84.24 | 36.85 |
| Visual pathway | 10.49 | 3.09 | 54.87 | 15.12 |
| Digestive tract | 15.73 | 6.72 | 121.69 | 26.65 |
| Gut wall | 3.55 | 2.21 | 21.60 | 12.22 |
| Pancreas | 10.10 | 5.08 | 45.02 | 20.22 |
| Ear | 14.14 | 6.05 | 113.17 | 38.83 |
| Travelling wave | 3.30 | 3.32 | 22.39 | 17.84 |
| Spleen | 6.10 | 2.07 | 24.54 | 11.23 |
| Splenic slits | 12.41 | 5.73 | 70.90 | 40.98 |
| Whole muscle | 11.43 | 5.29 | 71.58 | 31.29 |
| Sarcomere | 4.63 | 3.35 | 90.97 | 32.26 |

## Sustained drag

390 × 900 with simulated touch input. Mean synchronous rotation and draw time in milliseconds per pointer move after six warm-up moves. Both versions use the same path and 30 measured moves.

| Figure | Original | Trial | Original 4× | Trial 4× |
|---|---:|---:|---:|---:|
| Swallow | 6.54 | 4.03 | 31.31 | 8.31 |
| Voice box | 13.37 | 3.34 | 54.97 | 15.42 |
| Skin | 7.05 | 2.97 | 56.19 | 8.80 |

## Verification

The staging copy passed all nine quick checks after regenerating the ledger with changed renderer functions left unchecked. Six browser suites passed, covering shared 3D views, muscle figures, muscle joints, the larynx, swallowing and skin. With controlled starting positions, all 42 stationary comparisons matched exactly. The comparison includes each figure at its initial angle, after a 28° turn and at double resolution. Rotating frames use simplified shading and may show faceting, particularly on the skin and voice box.
