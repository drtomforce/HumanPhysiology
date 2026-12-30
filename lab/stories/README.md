# Reader-experience prototypes

Ideas from section 11 of [IMPROVEMENTS.md](../../IMPROVEMENTS.md#11-lab-what-the-videos-teach), tried on the site's own pages without changing them.

## 1. Tap to enlarge a panel

`index.html` shows the obesity or exercise page in a frame and adds `enlarge.js` to it. On a screen up to 640 px wide, tapping a panel of the figure (`obFig`, `mapFig`) fills the width with it; ‹ and › go to its neighbours, *Whole figure* or Escape goes back. Wider screens are unchanged. The site itself now has a different *Enlarge*, on every figure with small labels: it draws the whole figure wider, to swipe across. This prototype asks whether one panel at a time suits these figures better. *As it is* / *Enlarge* switches between the page today and the idea.

- **Open it** on the site at `lab/stories/`, or locally with `python3 -m http.server` in the repository's folder, then `http://localhost:8000/lab/stories/`. It needs http: from `file://` a browser won't let one page add to another, and the page says so.
- **Links**: `?fig=obesity|exercise&mode=now|enlarge`.
- **Check**: `node lab/stories/check.mjs`.
- **Ask a reader**, once in each mode, with the figures swapped between readers: "What is her liver fat now?" (obesity) and "How much oxygen are the muscles using?" (exercise), then "Why?".

Before it moves into the shared engine: an export made while a panel is enlarged shows only that panel, so the export must restore the whole view first.
