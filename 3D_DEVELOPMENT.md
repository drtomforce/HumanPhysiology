# 3D development

The plan for the organs' animated 3D models, written for interactive and scheduled runs by any LLM provider. Read all of it before you start.

Keep this file short: delete a queue item when it is done, and keep only what is still open. What was built goes in commit messages, not here.

## Aim

Animated 3D organs that show **physiology**: the model moves with the page's own state (the heartbeat, a blocked artery, a breath). It should be:
- **Aesthetic**: calm, clean and readable at a glance, in the site's colours, light and dark.
- **Functional**: every motion and colour means something the page explains. It is not decoration.
- **Resource-effective**: smooth on an old laptop and a mid-range phone, with no downloads.

It is **not** an anatomical replica. Simplify shapes freely where it helps the reader to see how the organ works.

The heart came first. Its 3D coronary model (`organs/heart.html`) settled the renderer, the contract, the budgets and the checks that every other organ follows. Four organs have no 3D model yet: blood, bones, glands and reproductive.

## Rules for every run

1. **Branch.** Work on `3Ddevelopment-<model>`, where `<model>` is your model id in lower case with dots as hyphens (`3Ddevelopment-claude-opus-5-5`, `3Ddevelopment-gpt-5`, `3Ddevelopment-gemini-2-5-pro`). Never work on `main` or `dev`, and never merge another provider's branch: work reaches other branches only through `main`.
2. **Start from main.**
   ```sh
   git fetch origin
   git checkout 3Ddevelopment-<model> 2>/dev/null || git checkout -b 3Ddevelopment-<model> origin/main
   git merge --ff-only origin/main || git merge origin/main
   ```
   If the merge conflicts outside `lab/`, stop and report. Don't resolve it.
3. **Stay in `lab/`.** Create, change and delete files only under `lab/`, plus the queue and status in this file. Never edit `rides/`, `organs/`, `explore/`, `index.html`, `tests/`, `tools/`, `fact-check/`, the shared engine blocks or other docs. Copying code *out of* a page into `lab/` is fine. Work on the rides happens in `lab/rides/`, a copy of the live `rides/`: see The rides, below.
4. **No dependencies.** Plain JavaScript and Canvas 2D, with no libraries, CDNs, npm packages, build step, WebGL or binary assets (models, textures). Geometry is generated in code. Each lab page opens straight from disk (`file://`) in a browser. Use WebGL only if this file is changed to allow it.
5. **Work through the queue continuously.** In both interactive and scheduled runs, complete as many items in order as time allows. After each item, run both checks in rule 8, verify its acceptance criteria, remove the completed item from the queue and commit it separately. Continue automatically without asking for confirmation.
   - If an item is too large, split it into independently testable parts. Reserve time to verify the last part, record what remains and leave the lab working.
   - Start with the first open development item. When a queue is absent, empty or ready for owner review, retain outstanding review notes and Fact lines in Status, then open the next organ the owner has chosen (see Queue) and begin setup in the same run if time permits. If none is chosen, stop: don't pick one yourself. Keep one active development queue. Owner review gates promotion only.
   - Stop on a blocker, a failed check (rule 8), or when no chosen organ remains. Never skip a prerequisite. Record progress for the next run when time runs out.
6. **Look before you claim.** Judge visual changes from the screenshots that `lab/tests/lab-check.mjs` saves, and look at them before and after the change. If you can't view images, say so in the commit message and claim no visual improvement.
7. **The live page is the baseline.** A promoted model lives only in its organ page, so compare a change with the page. The lab's copies of the live models were removed on 2026-12-30: `git show a0baa45:lab/<organ>/<file>` still shows them. The lab has held no model since.
8. **End by pushing to main, but only if everything passes.**
   ```sh
   node lab/tests/lab-check.mjs <organ>   # the organ under development
   node lab/copy-rides.mjs --check && node lab/rides/check.mjs --timing    # for work on a ride, instead of the line above
   node tests/run-all.mjs --quick        # proves nothing outside lab/ broke
   git push origin 3Ddevelopment-<model>
   git checkout main && git pull --ff-only origin main
   git merge --no-ff 3Ddevelopment-<model> -m "Merge 3D lab (<model>): <what> into main"
   git push origin main
   ```
   If a check fails, push only your branch, add a line `Blocked: <why>` under the item in the queue (on your branch), and stop. Never push a failing `main`. Only merge commits from these branches may touch `lab/` and this file's queue on `main`. One exception: `lab/stories/`, for reader-experience prototypes (none now, [IMPROVEMENTS.md](IMPROVEMENTS.md#11-lab-what-the-videos-teach), section 11), is built on other branches. 3D runs leave that folder alone.
9. **Commit messages.** Start them with `3D lab (<model>): `, then say what changed and why, and name any budget the change moved (ms per frame, faces). The owner compares providers by these.
10. **Facts.** The model shows what the corresponding organ page already says. If a change adds a physiological claim or number (a timing, a share, a size), add it to the queue item as `Fact: <claim>`. It is checked at promotion, not in the lab.

## Layout of `lab/`

The lab pages are on the public site but unlisted: `noindex`, not in the sitemap, `llms.txt` or any menu. The site's tools (`sync-engine`, `build-agent-files`, `run-all`) don't scan `lab/`, so keep the lab's tests in `lab/tests/`, never in `tests/`.

| Path | What |
|---|---|
| `lab/index.html` | The start page: link each new lab model from here, with `<meta name="robots" content="noindex">` |
| `lab/shared/r3d.js` | The lab's own small renderer: vectors, camera, mesh builders, depth sort, lighting, picking, canvas sizing. It is shared by the lab models, and is *not* the site's shared engine |
| `lab/shared/panel.js` | The view and layer controls and the labels of a lab model. No lab page uses it now |
| `lab/shared/stubs.js` | Stand-ins for what a model uses from its page (below), so a model runs on its own. No lab page uses it now |
| `lab/copy-rides.mjs`, `lab/rides/` | The script that copies the live rides into the lab, and the copy. The copy is there only while a ride is being worked on |
| `lab/<organ>/` | A model in development: `index.html`, `model.js` and a `README.md`; `closeup.html` where there is a microscopic model. Now: `lab/heart/`, the coronary simulator |
| `lab/tests/lab-check.mjs` | Headless checks and screenshots (Playwright, imported from `~/GitHubRepos/node_modules` or the runner's global install; add nothing to the repo) |

## The rides

The 3D rides are part of the main site, in `rides/`. Nothing on the site loads from `lab/` any more.

| Path | What |
|---|---|
| `rides/engine/` | The ride engine: the camera (`ride.js`), its controls, the joining of scenes, the frame a page shows a ride in (`ride-host.js`), the renderer (`r3d.js`) and the styles |
| `rides/gut/`, `rides/kidneys/` | The ride of a bite of bread, opened from `organs/gut.html`, and of a drop of water with its twin for little water, opened from `organs/kidneys.html`. `tests/organ-rides-check.mjs` checks them on the pages |
| `rides/liver/`, `rides/muscles/`, `rides/spleen/` | One ride each: cholesterol, calcium, an ageing red cell. Organ pages open these and the newer rides in the other folders with buttons (`tests/ride-buttons-check.mjs`) |
| `rides/heart/` | The rides through the heart: a red blood cell, carbon dioxide, an oxygen molecule, the electric current with its twin in complete AV block (all four open from `organs/heart.html`), and the test ride through the right heart |
| `rides/check.mjs` | The check of the rides beside it. `tests/rides-check.mjs` runs it with the site's checks, without the timing. `tests/heart-ride-check.mjs` checks the rides on the heart page |
| `rides/README.md` | How the engine works, what a new ride supplies, and what is illustrative |

**Work on a current copy.** Lab runs never edit `rides/`:

1. Merge `main`, then run `node lab/copy-rides.mjs`. It makes `lab/rides/`, or brings the one there up to date: what changed in `rides/` since is merged into the lab's version, and clashes are marked as git marks them. Do this at the start of every run. Commit the result before you change anything.
2. Build in `lab/rides/`: a new organ's ride in `lab/rides/<organ>/`, changes to the engine in `lab/rides/engine/`, and its entry in `lab/rides/check.mjs`. Don't use or change `lab/shared/r3d.js` for a ride. Link the ride from `lab/index.html`.
3. A change to the engine must leave the heart's rides as they are. Run `node lab/rides/check.mjs --timing` for all rides, not only the new one, and compare the heart's screenshots.

Promotion goes the other way (see Promotion).

## The contract: what the heart model must keep

When the owner moves a lab model into the page, it should be a swap, not a rewrite. The site's model is `Cor3D` in `organs/heart.html` (search for `3D CORONARY MODEL`). A lab model keeps:

- **API**: `Cor3D = { node, cam, step(dt, real), draw(), syncOccl(), focusPart(part), toggleVeins(on) }`, and `window.__cor3d` for debugging. The page calls `step` and `draw` only while the canvas is visible (`O.visible`).
- **Inputs it reads** (the stubs must provide them):
  - `Heart.S`: the beat (`el`, `Plv`, `Pla`, `Pa`, `Vlv`, `rhythm`), the coronary state (`occl`, `sten`, `dom`).
  - `Heart.supply`, `Heart.affected`, `Heart.transmural`: these darken the ischaemic segments and make them bulge.
  - From `OrganPage` (as `O`): `color`, `tip`/`untip`, `state`, `subscribe`, `set`, `select`, `bindParts`, `reducedMotion`, `visible`, `CONTENT` (the labels at the reader's level), `altered`.
  - Page helpers: `$`, `makeCanvas` (it reads `window.__exportDpr` and sets `node.__fit` for the export), `gauss`.
- **Its markup**: the canvas `#corCanvas` with its `role="img"`, `aria-label`, `data-export-name` and `tabindex`; the view chips in `#corViews` (views, Spin, Far side, Labels); the parts list `#corParts`.
- **Behaviour**:
  - Drag and the arrow keys turn it, and Reduce motion stops the spin.
  - The names stay the same: AHA segments 1–17 plus `"rv"`, and the vessel and part ids (`lm`, `lad`, `d1`, `lcx`, `om`, `rca`, `pda`, `gcv`, `cs`, `acv`, `myocardium`, `ra`, `la`, `aorta`, `pulmonaryTrunk`, `pulmonaryVeins`, `svc`, `ivc`).
  - Dominance (right, co-dominant, left) redraws the tree.
  - A blocked artery darkens its territory, which bulges in systole.

## Budgets

Apply these frame-time rules when deciding whether a run passes under rule 8. Functional checks and the quick suite must pass at every stage.

- **Lab setup.** Measure and record the unchanged site model at both speeds. Exceeding a frame-time target is informational. The initial Chromium run measured 3.82 ms/frame on desktop and 18.71 ms/frame at 4× slowdown.
- **Renderer extraction.** Require matching fixed-view screenshots and no significant slowdown at either speed. Compare repeated, warmed-up runs of both models on the same machine with identical views and quality. Block a repeatable slowdown beyond normal run-to-run variation.
- **Performance optimisation and all later work.** Enforce both absolute frame-time limits on the lab model. Keep the unchanged site model as a reference only. Complete optimisation before starting visual changes.

### Renderer budgets

- ≤ 4 ms per frame at full quality on a desktop, and ≤ 12 ms with the CPU slowed 4× (to stand in for a phone).
- ≤ ~5,000 faces at full quality, with a lower quality tier that the page picks on small or slow screens.
- No new arrays or objects in the per-frame loop beyond what the baseline makes, and nothing drawn while the canvas is off screen.
- ≤ ~60 KB of unminified JavaScript per organ model or ride, not counting `r3d.js` or the ride view (`ride.js` and `ride-controls.js`, ≤ ~33 KB) or the full view (`ride-full.js`, ≤ ~10 KB). War of the microbiome may use 80 KB, and its twin after antibiotics 85 KB, for their many kinds of scene (owner, 2026-12-31). The ride of the electric current may use 66 KB, for its last scenes with the S and T waves.

## Checks for each queue item

Run `node lab/tests/lab-check.mjs <organ>`. Every run checks each page for errors, drawing, API, model size, mesh limits and mobile behavior. It saves paired screenshots of fixed views and contrasting states outside the repo. Each organ runs in a separate browser. A failure is reported after that organ and the remaining checks still run.

Apply both frame-time limits to the named organs and any other changed `model.js`. An unchanged organ's timing does not block this work. Run `node lab/tests/lab-check.mjs` without arguments to benchmark every organ. The rides have a check of their own: `node lab/rides/check.mjs --timing`, run with nothing else beside it. Changes under `lab/shared/`, including the renderer, automatically require all benchmarks. The runner compares the working tree with the merge base of HEAD and `origin/main`, including new files. Fetch main before checking. If comparison is unavailable, all benchmarks are required.

Register each new organ in the runner's `checks`. It has one now, `heart`. Run `node --test lab/tests/scope.test.mjs` when changing benchmark selection.

Run both checks after each item or independently testable part. Merge the verified commits together at the end of the run under rule 8.

### Internal structures and disease signs

Use the organ’s 3D coordinates and deformation for internal features. Keep the entire feature inside its anatomical region throughout motion. A circle drawn around a projected surface point can protrude even when its centre touches the organ. Check that vessels and ducts remain connected at their junctions.

In the lab and again on the integrated page, activate each relevant condition. Inspect front, back, both sides and oblique views from above and below on desktop and phone. Rotate through a full turn at both extremes of motion. Check transparent, opaque and cutaway views where available. For example, emphysema bullae must stay inside their respective lungs at full inspiration and expiration and be hidden by opaque tissue. Add a regression check for containment or attachment wherever these features occur.

## Status

Each lab starts with a whole 3D organ showing its principal functions. Use the corresponding deep dive's simulation for controls, movement, pathology and readouts. Keep microscopic models as linked close-ups.

Thirteen organs are live, each in `organs/<organ>.html`. Review one on its page, and sustained drag separately. The [standalone coronary simulator](lab/heart/index.html) is in the lab. Timings are desktop / 4× slowdown in ms per frame.

| Organ | Page check | Open follow-up |
|---|---|---|
| Heart | `node lab/tests/lab-check.mjs heart` | [Arteries-only simulator](lab/heart/README.md) in development. Renderer 2.01 / 9.79 ms per simulation tick, 729 / 486 tapered spans. Check a real phone and sustained rotation before promotion. |
| Heart: conduction system | `node tests/conduction-views-check.mjs` | Compare Mobitz I with Mobitz II, and left with right bundle branch block, in 2D and 3D. `git show a0baa45:lab/conduction/README.md` lists what is illustrative. Drawn but not stated on the page: with a blocked bundle branch, that side's outer wall is reached about 0.1 s late. On the left this fits mapping in patients, where the wave breaks into the left ventricle 44–58 ms after the QRS starts and still has to cross it (PMID 6705167). No source was found yet for the right |
| Lungs | `node tests/lung-views-check.mjs` | None |
| Kidneys: kidney, nephron | `node tests/kidney-views-check.mjs` | Continuous rotation exceeded the budget in cloud tests. Transport markers illustrate relative changes |
| Brain: brain, neuron, cognition | `node tests/brain-views-check.mjs` | None. Cognition facts and sources: `experiments/FACTS.md` |
| Liver: liver, lobule | `node tests/liver-views-check.mjs` | Both lab models exceeded 12 ms at 4× slowdown in cloud tests. Benchmark the page with Spin on |
| Pancreas | `node tests/organ3d-views-check.mjs` | In software rendering, turning takes up to twice as long as the live brain on a desktop |
| Spleen: spleen, slits | the same | The slits are the slowest of the pancreas, spleen, ear, eye and gut figures at 4× slowdown |
| Ears: ear, travelling wave | the same | As the pancreas: up to twice as long as the brain |
| Eyes: eye, visual pathway | the same | As the pancreas: up to twice as long as the brain |
| Gut: digestive tract, gut wall | the same | Awaits owner review: compare healthy emptying with diabetic gastroparesis, and open Bile and pancreatic ducts before and after a meal. `git show a0baa45:lab/gut/README.md` lists what is illustrative |
| Muscles: whole muscle (section Anatomy), one sarcomere (section Contraction) | `node tests/muscle-figures-check.mjs`, `node tests/organ3d-views-check.mjs muscles` | 2,850 and 3,019 faces cut open. One redraw takes about 3.5 ms while it spins and 17 ms at 4× in cloud tests. At 30 redraws a second that is half as much per frame. [Notes](#notes-on-the-muscles-pages-models) list what is illustrative. Checked for it: each thick filament lies among six thin ones and each thin one among three thick ones ([PMC9199101](https://pmc.ncbi.nlm.nih.gov/articles/PMC9199101/), [PMC8253822](https://pmc.ncbi.nlm.nih.gov/articles/PMC8253822/)), and a muscle keeps nearly the same volume as it shortens, so it gets thicker ([Dick 2017](https://doi.org/10.1152/japplphysiol.01050.2016), abstract) |
| Muscles: biceps, pectoralis major, quadriceps (section Levers) | `node tests/muscle-joints-check.mjs` | One 3D figure with a switch between the muscles, on the page's own training, bed rest, junction and recruitment model. 3D only: no 2D figure shows the same subject. [Notes](#notes-on-the-muscles-pages-models) list what is illustrative. How the two parts of the pectoralis share a movement across the chest is an assumption, and the page says so. The knee also has a side view of the kneecap's leverage. Its tendon arm is about the right size, but it peaks with the knee straight and not near 45° ([Krevolin 2004](https://doi.org/10.1016/j.jbiomech.2003.09.010)), and the pull is the same above and below the kneecap, which it isn't in a knee ([Huberti 1984](https://doi.org/10.1002/jor.1100020108)): the page says both. A new muscle is another entry in the page's `MUSCLES` |
| Skin: a block of skin (section Anatomy) | `node tests/skin-figure-check.mjs`, `node tests/organ3d-views-check.mjs skin` | Turning is over the budget (below). 1,415 / 1,042 faces. The two magnified insets, the nerve endings and the cells are in 2D only. [Notes](#notes-on-the-skin-pages-model) list what is illustrative. |
| Throat: one swallow (section Swallowing) | `node tests/throat-figure-check.mjs`, `node tests/organ3d-views-check.mjs throat` | Turning is over the budget (below). Find a source for the tip of the tipped epiglottis: it points down behind the arytenoids, which is not checked. [Notes](#notes-on-the-throat-pages-models) list what is illustrative. |
| Throat: the voice box (section Voice) | `node tests/larynx-figure-check.mjs`, `node tests/organ3d-views-check.mjs throat` | No expert on the larynx has seen it or the voice experiments. Turning is over the budget (below). 4,412 / 2,420 faces. It opens without turning, because the folds move. From above, with the front at the top, the person's left is on the viewer's left in 2D, in 3D and in the simulator. [Notes](#notes-on-the-throat-pages-models) list what is illustrative. |

The skin, cognition and voice experiments are live in `experiments/`, with their source, tests and open review points ([README](experiments/README.md)). The [coronary simulator](lab/heart/index.html) is the only model in the lab.

The rides are on the main site, in `rides/`. Notes still open for the owner:

| Ride | Check | To review |
|---|---|---|
| Ride view: right heart | `node rides/check.mjs --timing` | 1.3 / 8.6 at the slowest frame in cloud tests, 454 faces. Play it once, scrub back, look around inside the right ventricle, and try Reduce motion. Judge whether the speed is comfortable. `rides/README.md` lists what is illustrative. Fact: much of the blood in a ventricle stays behind for a later beat |
| Ride: a red blood cell | `node rides/check.mjs --timing` | 3.0 / 12.0 at the slowest frame in cloud tests, 477 faces. It sits at the limit: on a slower cloud machine the same code measured 11–17 at 4×. Play it once and watch the cell wait at each valve and turn red in the lung. Look around inside the left ventricle, open Outside, and try Reduce motion. Judge the size and number of cells, and whether the lung scene is clear. `rides/README.md` lists what is illustrative. Fact: venous blood from an arm is about 68% saturated at rest. Fact: blood takes about 5 s to cross the lungs. Fact: a red cell loads its oxygen in about the first third of the lung capillary |
| Ride: an oxygen molecule | `node rides/check.mjs --timing` | 1.3 / 7.8 at the slowest frame in cloud tests, 562 faces. Play it once. Check that the steps in scale are clear, that the blood stalls in the coronary artery while the ventricle squeezes, and that the molecule is easy to follow through the membranes. Judge the pace of the close-ups, and the turn into the septal branch, where the cell is out of view for about a second. `rides/README.md` lists what is illustrative. **Live on the heart page** (section Coronary arteries). Checked for it: coronary venous oxygen pressure is about 15–28 mmHg (pigs, PMID 30073416), and heart muscle cells hold about 10 mmHg at rest and have myoglobin (PMC4181958). Fact, still an estimate and shown only as the clock: oxygen crosses an air sac in about 0.25 ms and the barrier in about 0.1 ms, and reaches a mitochondrion some hundredths of a second after leaving the blood; blood in the left coronary artery averages about 14 cm/s; a red cell spends about 0.6 s in a heart muscle capillary |
| Ride: the electric current | `node rides/check.mjs --timing` | 2.6 / 10.9 at the slowest frame in cloud tests, 368 faces. The twin, complete AV block: 1.9 / 10.6. Play both once. Check that the pause at the AV node feels like a pause, that the first card makes clear nothing travels but the wave, and that the close-up of the membrane is clear. Judge whether the inside of the node, the bundle and the wall read as fibres, and whether the wait in the block is too long. `rides/README.md` lists what is illustrative. **Live on the heart page** (section Conduction system). Its facts are checked: sodium rushes in first (OpenStax A&P 2e, 19.2), and connective tissue insulates the bundle of His (PMC6221866). The turn of the cells through the wall, +60° to −60°, is a picture and not a stated number: one study measured +66° to −41° |
| Ride: a bite of bread | `node rides/check.mjs --timing starch` | 3.00 / 18.90 at the slowest frame on a slow cloud machine, where the live red cell's ride measured 3.50 / 17.40 (12.0 at 4× on the usual one). Measure again on the usual machine. **Live on the gut page** (section Anatomy). Play it once. Check that the way through the lower sphincter, the wait at the pylorus and the change of scale from bowel to villus, microvillus and membrane are clear, and judge the pace and the length (about 2½ minutes). Look at Outside and the map. `rides/README.md` lists what is illustrative. If it is liked, a twin with diabetic gastroparesis, where the stomach lets the bite wait, is a good second ride. To decide: the gauge lets saliva cut 30% of the starch before the stomach is left. A laboratory model of the stomach found up to 80% of bread starch cut in 30 minutes (PMID 29260815), so 30% may be too low. Checked for it: a microvillus is about 1 µm long (OpenStax A&P 2e, 23.5), and SGLT1 takes in two sodium ions with each glucose (PMID 8599647). Fact: no starch is left at the brush border, only short chains. Fact: about 35 minutes after a small meal the pylorus lets out food between the waves of the antrum, and is shut when each arrives |
| Ride: a drop of water, with a twin for little water | `node rides/check.mjs --timing water water-little` | 3.9 / 17.5 at the slowest frame on a slow cloud machine, where the live red cell's ride measured 4.8 / 28.4. That is over 12 ms at 4×, so measure again on the usual machine. **Live on the kidney page** (section Anatomy). Play both once. Check that the filter, the way round the glomerulus into the tubule, and the choice in the collecting duct are clear, and judge the pace and the length (just under 3 minutes). Look at Outside: the kidney and the enlarged nephron stand side by side. `rides/README.md` lists what is illustrative. Checked for it: the windows in the glomerular capillary are 60–100 nm wide (PMC4411276), the basement membrane is about 290 nm thick (PMID 35012461), and the slit between foot processes is about 33 nm wide in mice (PMID 14605274) and 45 nm where nephrin spans it (PMID 27430022). In the principal cell water enters through aquaporin-2 and leaves through aquaporins 3 and 4 in the opposite membrane (PMID 19096775) |
| Ride: War of the microbiome, with a twin after antibiotics | `node rides/check.mjs --timing microbiome microbiome-antibiotics` | 2.3 / 11.1 at the slowest frame in cloud tests, 567 faces. After antibiotics: 2.2 / 10.5, 462 faces. **Live on the gut page** since 2027-01-01, from its figure of the colon’s microbes, at all four reading levels ([script](lab/microbiome-ride-script.md)). Play both once on a phone: is the crowd smooth, the traveller easy to follow, the mucus clear, the damaged lining readable? Facts looked up ([results](lab/microbiome-ride-script.md#evidence)) and the pictures corrected. The words are in the fact-check ledger (page `gut`, `sections.axis`); their look-ups still need an independent verification in a fresh session. No source found for the size of the spore and of a lining cell: the introductions say that they are estimates. Seen on the way, on the live rides too: in Outside, choosing a stop in another scene shows a second, stretched gut for half a second (`dissolve` in `ride-controls.js`) |

Measure Spin on a real phone for pancreas, spleen, eyes, ears, gut, muscles, skin and throat. On an idle cloud machine, turning takes 9 ms per frame on a desktop and 38 ms at 4× for the skin, 6 and 30 for the swallow, and 11–15 and 25–47 for the voice box: over the budget. Not turning, all three are within it (the voice box 1.0–2.6 and 2.5–9.4). They carry the same `3D FIGURE JS` block (renderer, labels, toggle, camera): change it in all eight, and the check compares the copies.

The faster turning view of the [rotation trial](lab/rotation/README.md) is **live on these eight pages**. It has the still view's light and sharpness, and coarsens in two steps only when frames stay slow. `node tests/turning-view-check.mjs` compares each step with the still figure. Every figure drew faster than before in cloud tests, but most still exceed the budget at 4× slowdown while turning. To do: try the first turn on a real phone.

## Queue

The owner has selected the heart for the next model.

Work on one ride at a time in the current lab copy (see The rides). Keep the full view, Outside, map, scrubbing, reading time and reduced motion. Reuse the body journey's wording and the existing 3D models. Show the traveller's form and location at each change of scale. Check each route in both directions and on a phone.

### In development — coronary arteries and synchronised 12-lead ECG

Keep the [simulator](lab/heart/index.html) standalone like the voice box, with only coronary arteries in the 3D space. Compare with [the heart page](organs/heart.html) at matching times. See [the anatomy and checks](lab/heart/README.md).

- **Anatomy review.** Compare both ostia, the courses and taper of the named branches, internal septal paths and each dominance variant with reference imaging. Check the atrial endpoints, crux and apex through shortening and twist.
  - Fact: An intermediate ramus can arise from the left main. The SA nodal artery can arise from proximal RCA or LCx. The example AV nodal supply arises near the crux from proximal right PL, distal RCA or LCx. Check the posterior septal perforators from PDA and the co-dominant example with PDA from RCA and PL from LCx.
- **Flow and disease.** Verify marker speeds, residual lumen, collateral supply and electrical and mechanical delays against references during changes of heart rate and contractility. Check the nodal response when the arterial source changes.
- **[PCI prototype](lab/heart/PCI-plan.md).** Review branch openings and the distinction between temporary balloon occlusion and continued flow through a covered opening after deflation. Check the [simulator](lab/heart/coronary-pci.html) with `node lab/heart/pci-source/check.cjs`. Compare the illustrative timing, pressure and tissue supply against reference observations of balloon inflation and release. Check the direction, onset and recovery of ST changes before promotion.
  - Fact: A balloon can temporarily interrupt forward flow during expansion. A side branch crossed by stent struts may remain open. The example assumes uncomplicated deployment. Its 4, 8 and 12 second holds are playback examples. The existing 2.5 second ischaemia time constant has not been calibrated for PCI.
  - [Catheter lab](lab/heart/coronary-pci.html?mode=catheter). Check with `node lab/heart/pci-source/cath-check.cjs`. Review the right radial route, catheter curve after wire removal, projection geometry and contrast fill against reviewed cases. The root, contact thresholds and damping are schematic.
  - Fact: A right radial approach can pass via the brachial, axillary, subclavian and brachiocephalic arteries into the arch and ascending aorta. The RCA commonly originates in the right aortic sinus. Contact with the wall or deep engagement can damp catheter pressure. Selective coronary contrast can outline the artery and its branches.
  - Contrast and image review. Run `node lab/heart/pci-source/exposure-check.cjs`. Compare earlier and final images, nonselective and selective injections, the warning and the running case totals through handoff.
  - Fact: New contrast injections add to case volume even if engagement fails. Reviewing a recorded image requires no further injection or X-ray exposure. The two eGFR scenarios, 100 and 40 mL targets, 2 and 6 mL injections, and 0.2 mGy/s and 4 mGy/run air kerma examples are simulation choices pending clinical review. They cannot establish patient limits.
  - Blocked: The unchanged base heart renderer measured 13.85 ms per frame at 4× against the 12 ms target in `node lab/tests/lab-check.mjs heart`. Desktop measured 2.69 ms, 729 spans. The benchmark stopped before screenshots. All three PCI checks and all nine quick checks passed. Repeat before merging the ECG panel and withdrawal exercise.
- **Owner review.** Try the separate ECG panel and rotation on a real phone. Review saved settings, shared links and exports. Keep one simulation and one set of controls. Run `node lab/tests/lab-check.mjs heart`, `node tests/heart-ecg-check.mjs` and `node tests/scenario-check.mjs heart`. Leave promotion and any launch button to the owner.

### Owner review — the promoted rides

All rides are in `rides/`; `rides/README.md` lists them and what is illustrative. `lab/rides/` is gone until the next ride starts.

1. Judge the buttons for the twelve newer rides on the seven organ pages. Those rides have one reading level: decide whether they should get the other three.
2. Try the rides on a real phone, both ways round, forwards and back.

Facts checked before the promotion, against the site's own pages and models, and these for what no page says:
- Hepatic lipase helps turn IDL into LDL ([1988](https://doi.org/10.1016/s0022-2275(20)38410-8), abstract).
- LDL crosses the lining of an artery in vesicles ([Huang 2019](https://doi.org/10.1038/s41586-019-1140-4), abstract), and proteoglycans hold it by apoB-100 ([Skålén 2002](https://doi.org/10.1038/nature00804), abstract).
- About 90% of a propranolol dose is recovered in urine, and twelve metabolites make up 91% of that ([1985](https://doi.org/10.1016/s0090-9556(25)08146-2), abstract).
- P-glycoprotein secretes digoxin in the tubule ([1992](https://doi.org/10.1016/s0022-3565(25)10423-0), abstract).
- Band 3 carries one ion at a time, one in for one out ([Jennings 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8714990/)). The open pore in the CO₂ ride is schematic: the real protein faces one side at a time.
- A squeeze of the calf opens the vein valve above and shuts the one below ([2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4676919/); OpenStax A&P 2e, 20.2).
- The vocal folds stay apart in a breath out, closer than in a breath in ([Brancatisano 1983](https://doi.org/10.1152/jappl.1983.54.5.1269), abstract).

### Next — rides in existing models

No ride is on the list. When the owner has chosen some, work down the list one ride at a time. Use the corresponding body journey for captions. Mark any skipped circulation or change of scale on the map. At a fork, let the reader predict the destination before revealing the two routes.

## Blueprint for the other organs

Open one development queue at a time under rule 5. Use the same sequence of setup, performance, shading, shape, motion and owner review. Reuse the shared renderer from the start.

1. Copy the reference view into an unlisted `lab/<organ>/index.html`. Run the reference and model from identical inputs. Where the page has no 3D view, keep its existing diagram as the reference. Use side-by-side views in the lab to check feature and configuration parity before promotion.
2. In `lab/<organ>/model.js`, build resting meshes once with `R3D.scene`. Cache deformation data and reuse projection buffers. Keep physiology in the page and supply matching inputs from lab stubs. Document units, selection IDs and the page's update calls before coding.
3. Return `node`, `cam`, `step(dt, real)`, `draw()` and `focusPart(id)`. Preserve page-specific controls, labels, keyboard navigation, reduced motion, export sizing and visibility checks.
4. Extend `lab/tests/lab-check.mjs` with that page's API, paired views and contrasting states. Apply the same desktop, throttled, phone, mesh and size budgets. Check that the motion follows the page and list changes for owner review.

Once the owner has chosen an organ, pick one observable process from its page and define its state mapping and comparison cases before opening its queue.

## Promotion (owner only)

**A ride** goes to the main site like this, in a normal session on `dev`:
1. Run `node lab/copy-rides.mjs`, then `node lab/rides/check.mjs --timing`, and check the ride's `Fact:` lines (`FACTUAL_CHECK.md`).
2. Commit, then run `node lab/copy-rides.mjs --promote`. It puts the lab's version in `rides/` and removes `lab/rides/`, so the next run starts from a fresh copy. Look at the diff: it takes everything in the copy, also changes to the engine.
3. Open the ride from the organ's page, as `organs/heart.html` does (search for `RIDE ALONG`), and give the page a check like `tests/heart-ride-check.mjs`. `organs/gut.html` has the code to copy (`RIDE ALONG JS`), and `tests/organ-rides-check.mjs` takes a new page as one more entry. A ride that keeps its own words takes a `rideButtons` line instead (`RIDE BUTTONS JS`) and an entry in `tests/ride-buttons-check.mjs`.
4. Run `node tests/run-all.mjs`, and `node rides/check.mjs --timing` by itself.

**The skin, cognition and voice experiments** have their source in `experiments/src/`. Changes and checks: [experiments/README.md](experiments/README.md).

**A model** goes into its organ's page as follows.

In a normal session, on `dev`:
1. **Preserve the live deep dive.** Before editing, record the page-wide controls and which panels open by default in Simple and Full on desktop and phone. Integrate the figure in the page’s own code. Leave the shared engine unchanged.
   - Keep each page-wide scenario or condition selector in one place outside the numbered sections. Apply it across all affected sections. Keep figure controls local to their figure.
   - Preserve section order and initial visibility unless the owner requests a change. Simple can fold every child after the first beneath a section heading. Keep panels that must open together in one body so a new control cannot displace them into “More about this”.
2. Wherever 2D and 3D show the same subject, give them a single display area with a keyboard-accessible **2D / 3D** toggle. Show exactly one view at a time on desktop and mobile. Keep the inactive view out of keyboard navigation and pause its rendering.
3. Require **the same features and configuration in both views** before promotion. Use one set of controls and one simulation state. Match conditions, interventions, selectable structures, labels, layers, readouts, units, defaults and parameter ranges. Switching views changes only the presentation. Preserve all settings, selections, simulation time, playback speed and pause state.
   - Register the figure with `O.figureView({...})` (documented in `organs/_template.html`). Scenarios, "Reset all", links, settings files and the Export menu then handle both projections, the cutaway and the camera angle. A model that already moves by itself opens without spinning (`still: true` in `figure3D`). Keep the spin on the model's `cam.spin`, where the checks look for it.
   - A scenario keeps the reader's projection and opens only the section or overlay it needs (`wants()`). Draw every sign of a condition in both projections.
   - Use the same short names on both figures, from one table where they differ from the inspector's names. Name exports "<Figure>, 2D" and "<Figure>, 3D".
   - Labels have no box behind them: text with a thin outline in the surface colour, and a line that stops at the text. Only the selected name is highlighted.
   - Camera buttons are Front, Left, Right, Back, Above, Below, Spin, in that order, in a labelled group. A single cell with no front (the neuron) uses Side, End, Spin.
   - The model follows the pointer: dragging right increases `yaw` and dragging down increases `pitch` (the top tips towards the reader). The arrow keys do the same. Use `R3D.turnable(node, { turn, start, tap, hover })` for it, never handlers of your own: it is the one gesture of all live, lab and ride views (one finger turns the model both ways at 0.45° for each pixel, up to 85° up or down, a tap selects without turning, a second finger does nothing). `tests/touch-view-check.mjs` and the lab check try it with real touches.
4. Test switching both ways on desktop and mobile. Change a setting and select a structure in each view, then switch back. Verify that both views reflect the changes and give the same readings at the same simulation time. Check that only the active view is visible, interactive and exported.
5. **Verify the integrated page before merging.** Add or extend the organ’s browser test. Load Simple and Full separately with clean storage on desktop and phone. Before clicking anything, assert selector count and scope and check that every expected panel is rendered outside collapsed containers. Apply a scenario, switch views and reset. Verify the affected sections update together and reset restores the initial layout. Repeat the internal structure checks above.
   - A figure that now opens in 3D hides its 2D twin. Search `organs/guide-paths.json` for the 2D figure's id: a tour step must accept both views, and `has` with `.is-sel` follows a part selected in either.
   - For lungs, run `node tests/lung-views-check.mjs`. Require one page-wide condition selector and all nine panels in sections 1–4 visible on load (1, 3, 3 and 2 respectively).

   Run the following checks, substituting the promoted organ ID for `heart`.
   - `node tests/scenario-check.mjs heart`
   - `node tests/focus-check.mjs --page=heart`
   - `node tests/run-all.mjs`
   - `node tests/export-check.mjs heart`
   - `node tests/a11y-check.mjs heart`
   - `node tests/organ-mobile-check.mjs`
   - `node tests/guide-check.mjs`
   - `node tests/touch-view-check.mjs heart`

   `run-all` includes them. On a busy machine the rides and `show-change-check` can fail for lack of time: run a failed check again by itself.
6. Check the queue's `Fact:` lines (`FACTUAL_CHECK.md`).
7. Merge to `main` only after the page, geometry and automated checks pass.
8. Mark the promoted organ live and clear its review notes. Preserve any other active queue.

## Notes on the muscles page's models

The code is in `organs/muscles.html`: `meshTools` builds and draws the shapes of all its models, `createMuscle` and `createSarcomere` are driven by the state of the 2D figure beside them, and `steady` limits them to 30 redraws a second, because nearly every part moves.

**Whole muscle, illustrative:** each step out of the cut is drawn larger than the last. The numbers of fascicles, fibres and myofibrils are far too small. The bones and all widths are drawn freely. The muscle keeps its volume and pulls one bone along as it shortens, where the 2D figure keeps both bones still.

**One sarcomere, illustrative:** 100 units are one micrometre along the filaments, but widths are stretched about ninefold. Seven thick filaments stand for hundreds. The swing of a head is enlarged. The eight heads of the 2D figure are repeated along all filaments, and that figure's slide is mapped to 2.85–2.3 µm, the lengths of the Anatomy figure. The thin filaments of the two halves lie side by side, so that they can pass each other. Cut open, the nearest thin filaments and the heads that would be out of sight are left out. The DHPR isn't drawn. The pumps don't fade without ATP, as they do in the 2D figure.

**Joints (Levers), illustrative:** a half cosine slows each movement at its ends, and playback speeds are chosen freely. The load's moment is balanced by one pull along the tendon, ignoring acceleration, the limb's weight and other muscles. Each belly scales across by √(mass × resting length / length).

- Biceps: the hand is 32 cm from the elbow. The 600 N reference pull and the effort factors 1, 1.15 and 0.75 are not measurements. The forearm has two end positions, and the radius crosses the ulna in pronation. The hand and shoulder girdle are simplified.
- Quadriceps: an ankle weight at 38 cm, or a load per leg at the hip at 40 cm. These distances, the kneecap's arc and the 3 kN reference are schematic. Removing the leverage does not simulate an operation. The kneecap's facets, ridge and taper are schematic, and the space between the bones is exaggerated. The arc sets the tendon's path independently of the joint-facing surface.
- Pectoralis major: the control is the shoulder's sweep from the chosen start. A resistance acts 28 cm down the arm. All geometry, the 900 N scale and the relative effort of the two parts are illustrative. The ribs show one side and omit the spine and cartilage.

## Notes on the throat page's models

**One swallow (Swallowing):** `createThroat` in `organs/throat.html` is posed by the page's `swallow()` and `swallowFrame()`, like the 2D figure. X runs from face to neck and Y down, as in that figure, and s to the person's left. `throatAt(y)` and `tubeAt(y)` give the room inside the pharynx and the food pipe. What is swallowed must stay in it, and `throat-figure-check` tests this.

Illustrative: all widths and depths, the size of the bolus, and how far the walls squeeze in. The squeeze follows the page's pressure map, but only above the bolus. The epiglottis bends as it tips, where the 2D figure turns it stiffly (not checked against a source: that its tip then points down behind the arytenoids). The vocal folds close with the airway, which the page says in words and the 2D figure doesn't draw. A drink splits in two round the larynx and joins again below it, and bread goes down the middle, as filmed during normal eating (PMID 8978345). The colours of drink and bread, the drink's tail and the lumps in the bread only tell them apart. Left out: the nose, the spine, the muscles, the adenoids and the thyroid gland.

**The voice box (Voice):** `foldsNow()` gives the position of both folds to the 2D figure and, through `foldPose()`, to `createLarynx`. x runs to the person's left, y up and z to the front, in millimetres. The model paints its own pixels with a depth buffer and keeps two pictures, one of what never moves and one that adds what moves with the arytenoids, so that a vibrating fold repaints only itself. While it turns, near surfaces are painted first, and it is painted coarser only when frames stay slow.

Illustrative: all shapes and thicknesses, one size for a man, a woman and a child, how far the folds move, the layers in the cut (exaggerated), and the paths of the nerves. The lower lip of a fold runs 12% of a cycle ahead of the upper one, to show the mucosal wave. A muscle is drawn redder when the page's voice or breathing would use it, which is a direction and not a measured activity. Left out: the hyoid, the vessels, the joints' ligaments and the sensory nerves.

## Notes on the skin page's model

**A block of skin (Anatomy):** `createSkin` in `organs/skin.html` follows `skinNow()`, `P.barrier` and `P.stype`, like the 2D figure. The inside of the box is drawn first, then its contents, then the outside walls. The tissue is kept as a picture until something changes, and the drops and cells move over it.

Illustrative: all lengths, thicknesses, relief and colours, the number and size of the markers, and how far the hair rises. Water markers (5, 8 or 14) stand for a water loss of 6, 10 and 16 g/m²/h. Skin type changes only the caps of pigment over the nuclei. No individual complexion or response to a product is predicted.
