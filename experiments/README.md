# Hands-on: the 3D experiments

Readers see these as **Hands-on**. The skin and cognition experiments, opened from one button in the Anatomy section of `organs/skin.html` and `organs/brain.html`, and the voice experiments, from the Voice section of `organs/throat.html`. The READMEs in `src/skin/`, `src/brain/` and `src/larynx/` say what is illustrative.

- **One button on each page.** The 12 skin and 19 cognition experiments share a menu inside the frame, so the page itself does not grow with them. A figure whose topic has an experiment gets one line of text below it, which opens that experiment (`experimentButton` with a question): signals, sleep and blood on the brain page, heat and sun on the skin page, voice on the throat page.
- **Nothing loads before it is asked for.** The button puts an experiment in a frame. Closing removes the frame and everything in it. A skin experiment is a page of its own (at most 56 KB, with the renderer and styles), so only one is in memory. The cognition experiments share one page (120 KB, its limit) and one brain model. The voice experiments are two pages (at most 145 KB): the simulator with its quest, and the studio with three activities.
- **The page behind rests.** `O.set({ paused: true })` stops the page's clock, but its figures are still redrawn. While the frame is open the page's `main` therefore has `content-visibility: hidden`, at the same height, so it keeps its place.

## Files

- `src/` is the source: the pages, models, styles and their tests. Each page opens straight from disk.
- `skin/`, `brain/`, `larynx/`, `shared/` and `whole.js` are written from it by `node tools/build-experiments.mjs`. Lines that hold only a comment are left out of the scripts and styles. Don't edit them: change `src/` and run it again. `run-all.mjs --quick` fails if they are out of date. The menu of the skin experiments is in that script.
- **The reader's settings come along.** `experimentSettings()` on each page lists what the reader has changed that an experiment also has: staying up all night, the hour and sleep stage, a run or a meal; SPF, minutes in the sun and skin type; nodules or a still left fold, the push and the vowel. `host.js` sets those controls when the experiment opens and says so in a line below the title. Reset goes back to the usual start. US units come along too.
- `host.skin.js`, also by hand, is what only the skin pages need: their menu, and one View menu that presses the row of view buttons, which it hides. `host.larynx.js` and `host.larynx.css` do the same for the voice pages, which are dark in both themes.
- `host.js` and `host.css` are written by hand: the bar with the menu and Close, the headings in the style of the site, and the messages between an experiment and its page. A link to a section of the page behind closes the frame and goes there. Links to other pages of the site leave the frame, and other websites open in a new tab.
- The pages open them with `EXPERIMENTS JS`, the same code in all three. Change it in all three.

[FACTS.md](FACTS.md) lists the sources behind what the experiments say, and which statements still rest on memory. The Go deeper notes are in the site's fact-check ledger instead (page `experiments`).

`node tests/experiments-check.mjs` checks all of this on a desktop and a phone. The models' own behaviour is checked on the source: `node tests/experiments-src-check.mjs` (`skin`, `brain` or `larynx`, with `--timing` for the frame times).

The experiments have one text for every reader, in plain words. Each experiment also has a closed **Go deeper** note for the mechanism, the model's equation, the evidence and the limits. The page passes the reading level along, and `host.js` opens the note (`<details class="deeper">`) by itself at College and PhD / MD. A skin note and the note of the voice simulator are in their page, and those of Voice studio in `src/larynx/studio.js`. The cognition notes are in `src/brain/deeper.js`, which `cognition.js` loads when a reader first opens one, so that the shared page stays within its size. Put terms and numbers in the note, and keep them out of the text above it.

## Changing an experiment

1. Change `src/`. Check any new factual statement (`FACTUAL_CHECK.md`) and add it to [FACTS.md](FACTS.md). After changing a Go deeper note, run `node fact-check/scan.mjs --update` and check its row again.
2. Run `node tests/experiments-src-check.mjs`, then `node tools/build-experiments.mjs`, and look at the diff.
3. Run `node tests/experiments-check.mjs`, then `node tests/run-all.mjs`. A new skin experiment needs a line in the script's menu and a new count in that check.

An experiment whose facts are not checked yet can be left out of the menu: remove it from `SKIN` in the script, or its `option` from `src/brain/cognition.html`.

## Open for the owner

**Voice**: no larynx expert has seen it. In the [simulator](src/larynx/voice.html), compare the upper and lower margins in section, left hypomobility on the kymogram, muscle activation and the tract controls. Play Voice quest with and without sound, then exit and check that the earlier settings return. In the [studio](src/larynx/studio.html), check flow reversal, the motor nerve illustration, that the microphone stops, and the three fictional cases. 4,412 faces at rest, with less detail while it turns. Assumptions: `src/larynx/README.md`.

Times are ms per frame, on a desktop and at a 4× slowdown.

| Experiment | To review |
|---|---|
| Age and sun exposure | [Beneath the surface](src/skin/index.html). Compare the same age with different UV histories, then change age at low exposure. Check that hydration changes fine texture without altering the dermis. Try side lighting and turn both patches. Paired rotation 0.25 / 1.67 ms. See `src/skin/README.md` for assumptions. |
| Eye and cheek | [Beyond the surface](src/skin/face.html), 3,840 / 2,808 faces and 1.73 / 7.84 ms per frame. Compare Deeper hollow with More pigment under overhead and frontal lighting. Turn each dissection window in profile. Verify the simplified anatomy and omitted structures in `src/skin/README.md`. |
| Skincare | [Virtual skincare lab](src/skin/care.html), 12 box faces with generated maps, 0.02 / 0.17 ms per paired frame. Compare water held inside corneocytes with water escaping between them. Switch from an emollient to intact skin. Test zero, partial and complete sunscreen coverage from above. Review the uniform lamp and constant film assumptions in `src/skin/README.md`. |
| Menopause | [Skin through menopause](src/skin/hormones.html). Compare years 0 and 15, with and without a hot flush. Turn on Drier surface and look from above. Check the independent controls, illustrative linear indices and difference between elapsed time and treatment effects in `src/skin/README.md`. 504 / 360 faces and line segments, 0.11 / 0.45 ms per frame. |
| Pores and acne | [Pores, sebum and acne](src/skin/acne.html). Compare the clear follicle with both types of comedone at higher androgen stimulation. Inspect the inflamed example from above and from the front. 468 / 260 faces, 0.39 / 1.38 ms per frame. See `src/skin/README.md` for assumptions and sources. |
| Pigmentation | [Pigmentation and uneven skin tone](src/skin/pigment.html). Keep starting tone fixed and compare the pigment above cell nuclei after UV and acne. Turn to Above and compare the patch with melasma. Six mapped faces, 0.03 / 0.09 ms per frame. See `src/skin/README.md` for assumptions. |
| Ingredients | [Skincare ingredients](src/skin/ingredients.html). Compare the five topical mechanisms with Show mechanism and Separate layers. See `src/skin/README.md` for evidence and limits. 18 faces, 0.02 / 0.11 ms per frame. |
| Facial support | [Facial ageing beneath the skin](src/skin/support.html). Match the faces, vary each control on B and compare all windows in profile. Check the original eye and cheek page after sharing head.js. 4,992 / 3,200 faces, 1.79 / 7.87 ms per paired frame. Review the simplified anatomy in `src/skin/README.md`. |
| Expression lines | [Facial expressions and wrinkles](src/skin/expression.html). Compare relaxed and contracting brows and lids with and without lines at rest. Check both muscle overlays and the schematic limits in `src/skin/README.md`. 4,320 / 2,400 faces including caps, 1.80 / 7.90 ms per frame. |
| Elasticity | [Elasticity and firmness](src/skin/elasticity.html). Compare equal pull in Firmness with equal lift in Ageing and Sun exposure. Pause during recoil and compare the graph with both fold heights. 644 / 388 faces, 0.21 / 0.93 ms per paired frame. See `src/skin/README.md` for illustrative curves. |
| Radiance | [Radiance and texture](src/skin/radiance.html). Turn both patches under one lamp. Copy B to A, change only oil and check the matching profile. Compare Dry and shiny under grazing and overhead light. At most 294 / 198 faces, 0.79 / 3.73 ms per paired frame. See `src/skin/README.md` for optical assumptions. |
| Redness | [Redness and sensitive skin](src/skin/redness.html). Compare the three cheeks with heat off. Check that tone changes visibility while flow stays fixed. Hide the epidermis and rotate. 202 faces and segments, 0.04 / 0.11 ms per frame. See `src/skin/README.md`. |
