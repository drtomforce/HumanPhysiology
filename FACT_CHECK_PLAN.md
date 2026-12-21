# Fact-check plan: more look-ups

How to raise the share of ledger rows checked against a source that was actually opened. The rules are in [FACTUAL_CHECK.md](FACTUAL_CHECK.md); this file holds the tools, the recipes and what is still open. When an item is done, delete it here and say what it did in the commit message. The history up to 2026-12-03 (the step-by-step write-ups, the per-paper narrowing table, the 2026-11-19 open-textbook notes and the 2026-11-29 local-copy plan) is in git: `git show b06dc5b:<file>` for `FACT_CHECK_PLAN.md`, `fact-check/improving-lookups.md` and `FUTURE-local-and-subscription-lookups.md`.

## Where things stand (2026-12-03)

22,757 ledger rows. Of the rows with sources: 229 `lookup`, 802 `partial` (some sources looked up, the rest recalled), 15,256 `memory`. `node fact-check/scan.mjs` gives today's numbers.

The count is low for two reasons:
- **Textbooks no one can open.** Guyton (~8,300 recalled citations), Boron (~6,000), Kandel and West are behind subscriptions, and no API carries textbook text. Open textbooks, local copies and institutional access are the only ways in.
- **Blanket citations.** Earlier bulk marks cited a section's whole reading list on every row, so a paper usually bears on one row in five or ten of those that cite it. Narrowing them makes the citations honest, but yields tens of look-ups per paper, not hundreds.

## Built

| Step | Tool | What it does |
|---|---|---|
| 1 | `fact-check/net.mjs` | Node's `fetch` through the cloud proxy (`NODE_USE_ENV_PROXY=1`), and a host the environment blocks reported as "not checked", not dead. |
| 2 | `fact-check/ids.mjs` | `doi`, `pmid` and `pmcid` in `sources.json`: `--write` only what is certain, `--search` for candidates to confirm by hand. |
| 3 | `fact-check/fetch.mjs`, `epmc.mjs` | Read a paper through Europe PMC (abstract, or `--full` if open access), `--find` an excerpt and print the `--lookup`/`--url`/`--quote`, `--audit` for retractions, corrections and `access`. Cached in `fact-check/cache/` for 30 days. |
| 4 | `scan.mjs --mark`, `--check-quotes` | Refuse a quote that isn't in the linked paper, a link to a different paper, and a retracted paper. |
| 7 | `scan.mjs --verify-sample` | The claim-by-claim verification prompt and the `partial` result. |
| 6 | `scan.mjs --uncite` | Take a recalled source off rows it doesn't bear on (logged in `narrowed.jsonl`). |
| Next priorities 3 | `fact-check/pages.mjs` | The same quote check for OpenStax, Klabunde and Neuroscience Online pages; `fetch.mjs <page url> --find` prints a text-fragment link. |

Things learned that still matter:
- **Use Europe PMC, not publisher pages.** PubMed, PMC and NCBI Bookshelf serve scripts a reCAPTCHA page, and several publishers are blocked. Crossref has metadata but rarely abstracts.
- **A Crossref-only retraction isn't proof.** A publisher once deposited one notice against several papers by mistake (it named `livingston2020`, which PubMed doesn't record as retracted). `fetch.mjs` counts a Crossref retraction only when Retraction Watch recorded it or the notice names that paper alone.
- **Free to read isn't always machine-readable.** `fullTextXML` serves only Europe PMC's open-access subset. For a paywalled paper, a number from inside it stays `--memory`.

## Recipes

**Re-cite a paper by look-up**
1. `node fact-check/scan.mjs --via memory --cites <id> --list --all --full`
2. `node fact-check/fetch.mjs <id>` (`--full` if open access), and read it.
3. For each row it bears on: `fetch.mjs <id> --find "<excerpt>"`, then re-mark with the printed `--lookup … --url … --quote …`, plus `--memory` for whatever it doesn't cover.
4. Take it off the rows it doesn't bear on with `--uncite`, after reading each one. Where in doubt, leave it.

**Re-cite an open-textbook section**: list the section's rows (`--prefix`), fetch the OpenStax or Klabunde page once, and re-mark the rows it supports with `fetch.mjs <page url> --find`. One page usually covers a part's four reading levels and its glossary entry (10–20 rows). Drop the recalled textbook only where the open page supports every claim; otherwise the row becomes `partial`.

## Next priorities

1. **Narrow the remaining blanket citation sets**, largest first (`--sources`), re-citing rows by look-up where the abstract supports them. 1,819 citations removed so far. `levick2010` is done (21 recalled rows left, all on oedema mechanisms its abstract does not reach) and `hoffman2001` is done (10 left). Papers with no abstract in Europe PMC (`melmed2020`, `vonandrian2003`, `drachman1994`, `bohadana2014`, `camaschella2015`) or none that bears on numbers (`stricker2006`, `yadlapati2021` closed) can't be re-cited this way; `mebius2005`'s abstract is too general to re-cite rows (taken off its vignette and hypothesis rows). `victora2022`'s abstract supports only the selection framing (90 recalled rows left), `charkoudian2003`'s only the rows already looked up (37 left, none of them match forms), `coyle1986`'s only the carbohydrate-feeding rows. `hoffman2001`'s abstract supports only the cell-based model's three stages (thrombin on the platelet surface); `gurtner2008`'s is too general to re-cite rows, and `gold1996` has no abstract. `rathore2003` is done (4 left: the DIG analysis bears only on the serum level and its outcomes) and `amanna2007` is done (5 left, on how long antitoxin and B-cell memory last); `cyster2012` is done (5 left: its abstract reaches only the S1P-egress and FTY720 rows). `sterns1981` is done (112 left, on potassium thresholds and insulin's action, which its abstract on internal potassium balance does not reach; its citations on the ketoacidosis vignette's title, setting and question rows were taken off). `riddell2017` is now the largest recalled set (155) but cannot be re-cited: its abstract is a general consensus summary with no numbers, and it carries an erratum (item 7). Next by size: `holick1981` (21 left: its abstract supports only the plateau and pigment rows; the thermal-isomerisation rows may rest on its full text, which is closed), `diffey2002` (its abstract supports only the solar-elevation and ozone rows), then `reuning1973` and `cryer2013`, which have no abstract in Europe PMC and can't be re-cited this way.
2. **The nightly quota**: every fact-check run re-cites at least 10 rows by look-up via `fetch.mjs`, most-cited papers first (step 3b of the nightly instructions). Not a to-do; kept so the numbers below stay stable.
3. **Re-cite the open textbooks**, section by section. Done: the heart's conduction system; its chambers, valves, great vessels, wall layers and coronary vessels (OpenStax 19.1, Klabunde BF001); its cardiac cycle and heart sounds (OpenStax 19.3, Klabunde HD002 and CF pages). The body view's blood topic at rest (OpenStax 20.1, 20.2, 18.1) and its vessel and plasma glossary terms are done; the heart page's pulse section is re-cited to the PPG papers it names (Charlton 2022 full text and abstracts); the body view's circulatory pins and the heart's valve-disease sounds and pulse rows (Klabunde HD004, HD005, HD008); the heart's coronary section text, occlusion ECG rows and glossary (Klabunde BF001, BF004, CAD001, CAD007, CAD011, CAD012). The lung-circuit pin is done (OpenStax 19.1, 20.5, 22.4), and the other circulatory pins as far as open sources reach (the brain's share, the hepatic arterial buffer and pulmonary recruitment stay recalled: OpenStax gives the brain ~20% and the Colloquium books are behind a robot check); the respiratory pins' titles, ms and hs rows (OpenStax 22.1–22.4); the digestive and urinary pins as far as OpenStax 23 and 25 reach (the phd rows, the titles and the bladder volumes stay recalled). Next: the respiratory pins' college and phd rows (West, from memory: narrow their blanket `west11` and `guyton14` locators), then the heart's coronary model rows (`const:ST_SIG`, `OWN`, `STEN_LOSS`) and occlusion college rows, which the Klabunde pages don't reach. Klabunde (~1,070 recalled citations) and OpenStax (~550) are the biggest open sources.
4. **Local copies and subscription sources** (local sessions only; the cloud nightly can't see `local-sources/`):
   - `local-sources/Guyton-and-Hall-Textbook-of-Medical-Physiology.pdf` (git-ignored) is the 12th edition (2011). It gets its own id, `guyton12`, with a new `access: "local"` and a `local` field naming the file. Cite it only for what the 12th edition says; keep `guyton14` as memory where the claim could have changed.
   - A new `fact-check/local.mjs`, modelled on `fetch.mjs`: `--search`, `--page`, `--find`, printing the book's page numbers from its running heads. Text extracted with `pdftotext` into `fact-check/cache/` (never committed); reuse `locate()` from `epmc.mjs`.
   - `scan.mjs`: a `local` look-up has a page locator and a quote but no URL, and the quote is checked against the file. It's refused when the file isn't on this machine, and left out of `--check-links` and of `--verify-sample` unless `--local` is given with the file present.
   - Subscription platforms (ClinicalKey, AccessMedicine, journals) through the owner's logged-in Chrome: cite the platform's chapter URL (never a session URL) with the page in the locator.
   - Document `local` in FACTUAL_CHECK.md (Sources, Links, Independent verification) and show it in `fact-check.html`, with tests using a fixture cache rather than the PDF.
   - Start with the rows that carry the most weight: the consistency-registry values, the clinical thresholds and the model-code rows.
6. **Test NCBI's open-access literature archive** (`ftp.ncbi.nlm.nih.gov/pub/litarch/`) for Endotext, Purves, Janeway 5 and the Colloquium Series, whose Bookshelf pages show scripts a reCAPTCHA. If the books download, a reader like `fetch.mjs` unlocks several hundred recalled citations.
7. **Read 16 corrections by hand.** These cited papers have a published correction that no API serves; check that it doesn't touch what the rows cite: `esh2023` (J Hypertens 2024;42:194), `riddell2017` (Lancet Diabetes Endocrinol 2017;5(5):e3), `sjoding2020` (NEJM 2021;385:2496), `pivkin2016` (PNAS 2017;114:E4521), `dutoit2015` (NEJM 2016;375:398), `slominski2000` (Endocr Rev 2002;23:364), `williams2016` (Cell 2025), `herold2019` (NEJM 2020;382:586), `mcdonald2021` (Cell 2021;184:1940), `cummings2009` (NEJM 2009;361:1914), `janssen2000` (J Appl Physiol 2014;116:1342), `livingston2020` (Lancet 2023;402:1132), `agrawal2009` (Arch Intern Med 2009;169:1419), `hofer2005` (J Neurosci 2006;26:722), `muller2003` (Exp Eye Res 2003;77:253), `russell2017` (Lancet 2017;390:848). `--cites <id> --list` gives the rows.
8. **Network**: add hosts only when a step needs them: `eutils.ncbi.nlm.nih.gov` if Europe PMC proves unreliable, `api.openalex.org` to find open copies of closed papers, `clinicaltrials.gov` if trial protocols become a source, and optionally `europepmc.org` so its reading links pass the link check.

9. **Verify `factcheck-2026-12-18c`'s look-ups.** Two of its `bergman1979` citations (`const:GL.TRT`, `const:GL.EXD`) failed verification on 2026-12-21, and both rows are back to `unchecked`: draw its batch with `--verify-sample 20 --batch 2026-12-18` before more of its look-ups are recorded, and re-check the two rows against `ada2026` and `riddell2017`. `homeostasis organ-content:alter.notes.tempFluid.ms` and `spleen organ-content:questions.0.hypotheses.0.text.ms` also failed and need re-checking.

Each change to `scan.mjs` lands with a test in `tests/`.
