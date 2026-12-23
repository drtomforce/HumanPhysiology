# Gut lab

Open index.html from disk. The whole tract and the wall close-up read the same inputs, which travel in the link between them.

- `simulation.js` copies the meal, day, ulcer and slow-wave models of `organs/gut.html` word for word between its marks. The lab's tests compare the two. `Sim.R` is the chosen gut minute by minute from 30 minutes before the meal to 12 hours after it, `Sim.H` the healthy one with the same meal. `vol` is in mL, `left` and `col` are percentages of the meal, `s1` to `s3` are kcal in the three stretches of small intestine. `tm` is minutes since the meal. Diabetic gastroparesis is the page's scenario: 35% of the pacemaker cells (ICC).
- `anatomy.js` holds the page's diagrams. `moveTracers(dt)` moves the markers once, in seconds of real time, and both panels draw them at the same share of the way along the stomach, small intestine or colon.
- `createTract()` returns `rebuild()` (after a change in volume or condition), `view("whole" | "open" | "neighbours")` and the usual lab API. The part IDs are the page's, plus `ulcer`.
- `createWall()` narrows each ring of the wall with the force of the slow-wave model a moment earlier, so the squeeze travels from left to right.

What is illustrative: all depths, the coils of the small intestine (the diagram draws a plain loop), the speed at which a squeeze crosses the piece of wall, and the stomach's girth. It runs from 0.72 empty to 1.14 at 900 mL, about the lesser curve, so that filling is visible. The diagram scales the whole stomach from 0.9 to 1.1.

The live page draws the acid dots outside the stomach's outline, because `animateTract()` subtracts the inward normal. The lab adds it. Correct the page when the model is promoted.

For review, compare healthy emptying with gastroparesis at 2 and 4 hours, first with Healthy comparison on, then with Open stomach. Look from behind at the duodenum round the head of the pancreas. Try cholera, coeliac damage at 100% and NSAID painkillers (gastric ulcer). In the wall, compare the stomach at 100% and 35% pacemaker cells, and the duodenum's faster beat.
