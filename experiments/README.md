# Hands-on: the 3D experiments

Readers see these as **Hands-on**. The skin and cognition experiments, opened from one button in the Anatomy section of `organs/skin.html` and `organs/brain.html`. They were built in `lab/skin/` and `lab/brain/`, whose READMEs say what is illustrative.

- **One button on each page.** The 12 skin and 18 cognition experiments share a menu inside the frame, so the page itself does not grow with them. A figure whose topic has an experiment gets one line of text below it, which opens that experiment (`experimentButton` with a question): signals, sleep and blood on the brain page, heat and sun on the skin page.
- **Nothing loads before it is asked for.** The button puts an experiment in a frame. Closing removes the frame and everything in it. A skin experiment is a page of its own (at most 56 KB, with the renderer and styles), so only one is in memory. The cognition experiments share one page (120 KB, its limit) and one brain model.
- **The page behind rests.** `O.set({ paused: true })` stops the page's clock, but its figures are still redrawn. While the frame is open the page's `main` therefore has `content-visibility: hidden`, at the same height, so it keeps its place.

## Files

- `skin/`, `brain/`, `shared/` and `whole.js` are written by `node tools/promote-experiments.mjs` from the lab. Lines that hold only a comment are left out of the scripts and styles. Don't edit them: change the lab and run it again. `--check` lists what the lab has changed since. The menu of the skin experiments is in that script.
- **The reader's settings come along.** `experimentSettings()` on each page lists what the reader has changed that an experiment also has: staying up all night, the hour and sleep stage, a run or a meal; SPF, minutes in the sun and skin type. `host.js` sets those controls when the experiment opens and says so in a line below the title. Reset goes back to the usual start. US units come along too.
- `host.skin.js`, also by hand, is what only the skin pages need: their menu, and one View menu that presses the row of view buttons, which it hides.
- `host.js` and `host.css` are written by hand: the bar with the menu and Close, the headings in the style of the site, and the messages between an experiment and its page. A link to a section of the page behind closes the frame and goes there. Links to other pages of the site leave the frame, and other websites open in a new tab.
- The pages open them with `EXPERIMENTS JS`, the same code in both. Change it in both.

[FACTS.md](FACTS.md) lists the sources behind what the experiments say, and which statements still rest on memory.

`node tests/experiments-check.mjs` checks all of this on a desktop and a phone. The models' own behaviour and frame times are checked in the lab: `node lab/tests/lab-check.mjs skin` (or `brain`).

The experiments have one reading level. The skin lab's *Barrier and anatomy* is left out: it is a 3D view of the page's own figure, and belongs there as a 2D / 3D switch (see Promotion in [3D_DEVELOPMENT.md](../3D_DEVELOPMENT.md)).
