# Factual check

A plan for checking that every physiological claim in the app is correct, and for keeping it correct as the nightly build adds organs, body systems and journeys.

The README promises values that are "typical for a healthy adult and simplified for teaching". This check holds the app to that promise: simplifying is fine, being wrong is not.

## Why this has to be ongoing

The app has about half a million words of text, counting all four reading levels (`ms`, `hs`, `college`, `phd`), plus the numbers that drive the animations. Every approved row in the ledger now cites a source, but about four in five rest on sources recalled from memory ([FACT_CHECK_PLAN.md](FACT_CHECK_PLAN.md) has the counts and the plan to raise the share looked up).

New content arrives every night. The nightly Claude build works through `IMPROVEMENTS.md` (its issues carry the `question` label) and adds pages, systems, journeys and glossary terms. A one-off audit would be out of date within days. So the check works in two parts:
1. **Backlog**: check what exists today once, highest exposure first.
2. **Delta**: after each nightly merge, check only what is new or changed since the last check.

A third part keeps the first two honest:
3. **Re-check**: each run also re-checks a small random sample of items that were already approved (see [Random re-checks](#random-re-checks)).

A ledger records what has been checked, and against which source (see [Keeping up with nightly builds](#keeping-up-with-nightly-builds)).

## The standard

| Severity | Meaning | Example |
|---|---|---|
| **Error** | The claim is wrong or outdated. | A wrong normal range, a reversed mechanism, a mislabelled structure. |
| **Misleading** | Each word is true, but the simplification leaves a false picture. | "The heart pumps blood to the lungs" with no mention of the second circuit. |
| **Imprecise** | Right in spirit, but it needs a qualifier, a range or a unit. | "Heart rate is 70" rather than "about 60–100 at rest". |
| **Style** | Not a factual problem: wording, a level mismatch in tone. | Note it, but don't hold up a page for it. |

**Acceptable simplification**: a lower level may leave out detail, but it may not say something the level above contradicts. `ms` → `hs` → `college` → `phd` should read as the same story told with more detail.

**Reading levels must agree** with each other, with the numbers the model uses, and with the other pages.

## What gets checked

The scope is defined by pattern, not by a list of today's pages, so new pages and systems are covered automatically.

0. **The shared organ engine**: the `ORGAN ENGINE JS` block of `organs/_template.html` is scanned once as page `engine` (phase vitals, schedule, the beat and breath loop), because the organ pages' copies are skipped.
1. **Text**: every string and number in every `<script type="application/json">` block in `index.html` and `organs/*.html`, except `organs/_template.html`:
   - `#body-content`, `#body-glossary` and `#body-hours` in `index.html`, with the rest of their text in `static/body-text.js`;
   - `#organ-meta`, `#organ-content` and `#organ-glossary` on each organ page.
2. **Model numbers in `index.html`** (tracked as code items, see [The ledger](#the-ledger)):
   - the `PHYSIO` keyframes (vitals across the day);
   - `VOIDS`, `SLEEP_CYCLES`;
   - the journey arrays `IMPULSES` (fibre types, conduction speeds, synaptic delays), `CASCADES` (hormone timings), `MOLECULES` and `BREATHS` (partial pressures), `BITES` and `URINES`, and every journey array a new system adds;
   - the values `Physio.at()` derives: cardiac output, Fick venous O₂ and the organ flow split;
   - the numbers inside the animation modules (`Rhythm`, `Scene`, `Nerves`, `Digestion`, `Urinary` and the rides).
3. **Organ-page models**: the parameters of each "how it works" simulation (the page's constants and functions), the `alter.scenarios` values and `look` lines (JSON; does the figure really do what the line says?), and the healthy references passed to `OrganPage.delta()`.
4. **Text drawn outside the JSON**: hero stats, fact pins, figure labels and the part-inspector text.
5. **`README.md`**: each new page adds a row of claims to the organ table.
6. **The Hands-on experiments**: their Go deeper notes, as ledger page `experiments`. The rest of their text is checked by hand, in [`experiments/FACTS.md`](experiments/FACTS.md).
7. **The words of *War of the microbiome***, a gut ride still in `lab/`, as ledger page `microbiome`. What only its pictures show is checked by hand, in [the ride's script](lab/microbiome-ride-script.md#what-only-the-pictures-show).

## Keeping up with nightly builds

### The ledger
A committed file, `fact-check/ledger.json`, holds one row per checkable item, grouped by page (`body` for `index.html`, otherwise the organ page's id), one row per line (the example wraps one row to fit):

```json
"heart": {
 "organ-content:anatomy.parts.sa.phd": {"hash":"a3f9…","status":"ok","checked":"2026-11-17","by":"tf","via":"lookup",
   "src":[{"id":"guyton14","at":"ch. 10, p. 123","url":"https://…/chapter-10","quote":"The sinus node is a small, flattened, ellipsoid strip","by":"tf","verified":"2027-01-09","verifiedBy":"claude-verify-2027-01-09"}]},
 "organ-content:pleth.phd": {"hash":"…","status":"ok","checked":"2026-11-17","rechecked":"2027-02-03","by":"claude-nightly-2026-11-17","via":"memory","mem":["rowell1993"]},
 "const:STEN_LOSS.lm": {"hash":"…","status":"issue #41","checked":"2026-11-18","by":"tf","via":"lookup","src":[{"id":"gould1974","at":"fig. 3","url":"https://doi.org/…","quote":"…","by":"tf"}],"note":"10% too high for left main"}
}
```

- **Text keys** use the same format the in-app reporter uses (`<block id>:<json path>`), so a reader report, a fact-check issue and a ledger row all point to the same place.
- **Code keys**:
  - `const:<NAME>` for a top-level `UPPERCASE` constant, split into `const:<NAME>.<id>` for arrays of `{ id: … }` entries and `const:<NAME>.<prop>` for objects (for example `const:PHYSIO.heartRate`, `const:IMPULSES.kneeJerk`);
  - `mod:<Name>` for a PascalCase module such as `mod:Physio`, as one item;
  - `const:<NAME>` also for a numeric `UPPERCASE` constant (`const HB = 150, N_HILL = 2.7;`), one item per statement, keyed by its first name;
  - `fn:<name>` for a top-level function, declared or as an arrow function in a lowercase `const` (`const makeLung = () => { … }`), which catches the organ models and the numbers inside drawing code. Code between two declarations that is not itself one (an `App.registerTopic({ … })` call, say) goes with the declaration before it.
  When a code item changes, look at its `git diff` to see whether a physiological number or rule changed.
- **Note keys**: page `experiments` holds the Go deeper notes of the Hands-on experiments, one item each, as `note:<skin|brain|larynx>/<experiment>` (`note:brain/stress`). `fact-check/notes.mjs` reads them from `experiments/src/`, and stops the scan if one is missing. The rest of the experiments' text isn't scanned: its record is [`experiments/FACTS.md`](experiments/FACTS.md).
- **Ride keys**: page `microbiome` holds the words of *War of the microbiome*, as `ride:<stop>.<name|ms|hs|college|phd>` (`ride:wake.phd`), read from `lab/microbiome-words.js`. When the words move into `organs/gut.html`, move the rows to page `gut` under their new keys: the hashes stay the same as long as the texts do.
- **Ignore list**: `ledger.ignore[<page>]` names the constants, modules and functions that are only drawing, layout or UI. The scan leaves them out. Add a name there when a new page brings one.
- **Status** is one of `unchecked`, `ok`, `fixed`, `n/a` (no factual claim: a button label, an id) or `issue #<n>`.
- **Sources** record what the check was made against, and **how**: see [Looked up or from memory](#looked-up-or-from-memory).
  - `src`: sources that were **opened and read** during this check. Each is an object: `id` (from `sources.json`), `at` (the locator, for example `ch. 9, table 9-1`), `url` (a [working link](#links) to the passage), `quote` (a short verbatim excerpt from it), `by` (who looked it up), and, once [independently verified](#independent-verification), `verified` and `verifiedBy`.
  - `mem`: sources the checker **recalled from memory** without opening them, as `<source id>` with an optional locator.
  - `via`: `lookup` when every cited source was looked up, `partial` when some were looked up and the rest recalled, `memory` when none was looked up. It always follows the row's `src` and `mem` (`--update` brings older rows into line). A row with no `via` was approved before this was recorded, and counts as `unknown`.

  Every id must be in [`fact-check/sources.json`](#sources). Look-ups recorded before links were required, as plain `"<id>:<locator>"` strings, are listed by `--sources` to be re-cited. `ok`, `fixed` and `issue #<n>` rows must cite at least one source; `n/a` and `unchecked` rows cite none.
- **`by`** is who set the current status: a person's handle, or an agent run such as `claude-nightly-2026-11-18`. It is what makes [verification](#independent-verification) independent.
- **`checked`** is the date the current status was set. **`rechecked`** is the date of the last [random re-check](#random-re-checks) that confirmed it.
- **The hash** is of the text or code. When it changes, the row goes back to `unchecked`, remembering its old status in `was` and keeping its `note`, `src` and `mem` (but not `via`) as a lead for the next check. An approved row also keeps the approval's date and method in `wasChecked` and `wasVia`, so that a re-check that failed can still be logged against its batch after the text has been fixed. New keys arrive as `unchecked`. Keys that no longer exist are dropped.

### The scan
A small Node script, `fact-check/scan.mjs`, keeps the ledger up to date. Like `tests/*.mjs`, it needs no build and no dependencies.
- `node fact-check/scan.mjs` prints a table per page: items, counts by status, and how many are new, changed or removed since the ledger.
- `--update` writes new and changed items into the ledger as `unchecked` and drops removed ones.
- `--status` writes `fact-check/status.js`, the per-section counts (no keys or row text) and the ranked reference list (each source in `sources.json` with its citations, look-ups, recalls, verifications, re-checks, removals, fixed and issue rows, and its DOI / PubMed / PMC / website links) that the reader-facing overview `fact-check.html` draws. `--update`, `--mark` and `--verify` rewrite it too, and `--check` fails while it is out of date. Sections are found by pattern (`<block>:<first path segment>`, with each page's glossary, code and organ header as one section each), so a new page or system shows up without editing the overview; give a new section a readable name in `SECTION_LABELS` in `scan.mjs`.
- `--list` prints the unchecked items with their text; add `--all` for every item, or `--full` for untruncated text.
- `--mark <status>` sets the status of the selected items, with an optional `--note "…"`. `--mark ok`, `fixed` and `"issue #<n>"` need `--by <who>` (or the `FACT_CHECK_BY` environment variable) and at least one source:
  - `--lookup <id>:<locator> --url <link> --quote "<excerpt>"` for a source opened and read. Each `--lookup` needs its own `--url` and `--quote`, given in the same order. The script fetches every link first and refuses the whole mark if one is dead (see [Links](#links)).
  - `--memory <id>[:<locator>]` for a source recalled.

  Both are repeatable, and `via` is set from them. It only touches items whose hash is current. Add `--unchecked` to leave rows that already have a status (`ok`, `fixed`, an issue) alone; without it, a broad `--prefix` overwrites them.
- `--check` exits non-zero if any selected item is unchecked or the ledger is out of date, for use as a gate.
- `--sample <n>` prints `n` approved items picked at random for a re-check, with their text, sources and note (see [Random re-checks](#random-re-checks)). `--seed <s>` (default: today's date) makes the pick repeatable; `--min-age <days>` (default 60) skips items checked or re-checked more recently.
- `--recheck`, with `--mark` and `--key`, records the result of a re-check: it sets `rechecked`, keeps the original `checked` date when the item passes, and appends the outcome to `fact-check/rechecks.jsonl`.
- `--verify-sample <n> --by <verifier>` prints `n` look-up citations picked at random for [independent verification](#independent-verification), leaving out any the verifier made. `--verify <result> --page <page> --key <key> --cite <id> --by <verifier>` records the result.
- `--check-links` fetches every look-up link in the selection that hasn't been checked in the last 30 days (`--max-age <days>`) or was broken last time, tries one that gives no answer or a server error twice, and lists dead ones with the rows that use them. It exits non-zero if any are dead. Results are kept in `fact-check/links.json`.
- `--check-quotes` checks every look-up linked to a paper in Europe PMC, PubMed or PMC, or to an open textbook page (OpenStax, Klabunde, Neuroscience Online): is the quote in that text, and is it the paper or site the source id names (see [Links](#links))? It exits non-zero on a missing quote or a wrong paper or source; a quote that differs only in case or punctuation is listed as a warning. When the site doesn't answer, the quote is counted as **not checked**, not as missing, and doesn't fail the check: run it again later. (`--mark` still refuses a new quote it couldn't check.)
- `--uncite <id> --by <who> --note "<why>"`, with `--key`, `--keys-from <file>` (one key per line) or `--prefix`, takes a **recalled** source off rows it doesn't bear on (see [Cite what supports the row](#looked-up-or-from-memory)). It is a provenance fix, not a re-check: status, `checked` and `by` stay, the row's note says who removed what and why, and every removal goes into `fact-check/narrowed.jsonl`. It never removes a look-up citation, and never leaves an approved row citing nothing; `via` becomes `lookup` if only looked-up sources remain.
- `--recheck-stats` prints re-check failure rates by page, approval batch and method, and verification failure rates by checker, page and result.
- `--sources` lists each source with the number of rows that looked it up and that recalled it, its `access`, guidelines due for review, sources with no `access` recorded, unknown ids, and approved or filed rows that cite nothing (`--full` lists them). The summary table counts approved rows per page by `lookup`, `memory` and `via?` (unknown).
- Select with `--page <id>`, `--prefix <key prefix>` and `--key <exact key>`, each repeatable, then narrow with `--batch <date>` (rows whose `checked` date is that day), `--cites <source id>` or `--via <lookup|partial|memory|unknown>`. For example:
  `node fact-check/scan.mjs --page body --prefix body-content:topics.heart. --mark ok --by tf --lookup "guyton14:ch. 9" --url <link> --quote "…"`.

### The routine
1. After each nightly merge, run `node fact-check/scan.mjs --update`, and commit the ledger with the checks that follow.
2. Check the unchecked items, using the [method](#method) below. Work through new pages and systems first, then the edited strings.
3. Fix or file each finding (see [Recording findings](#recording-findings)), and set each row's status, date and sources.
4. Re-check 10 approved items: `node fact-check/scan.mjs --sample 10 --seed <today>` (see [Random re-checks](#random-re-checks)).
5. Run `node fact-check/scan.mjs --sources`, `--check-links` and `--check-quotes`, and deal with anything they flag. Once a month, also run `node fact-check/fetch.mjs --audit --cites-only` for new retractions and corrections of cited papers; `--write-access` fills in `access` for papers added since.
6. Separately, and not by whoever did steps 2–4: verify 10 look-up citations (see [Independent verification](#independent-verification)).
7. Update the [status table](#status): the row's date and open issues, or a new row for a new page. The details of the run go in the commit message.

### The gate for new pages
Add a line to "What a finished deep-dive page includes" in `IMPROVEMENTS.md`:

> 11. **Facts checked**: the page's numbers agree with the [consistency registry](FACTUAL_CHECK.md#consistency-registry), the PhD / MD text names its key sources, its approved rows cite sources from `fact-check/sources.json` with an honest `--lookup` (with a working link and a verbatim excerpt) or `--memory`, and `node fact-check/scan.mjs --page <id>` reports nothing unchecked, or the page is listed as unchecked in `FACTUAL_CHECK.md`.

This lets the nightly build check its own work, or at least leave the new page clearly marked as not yet checked.

## Method

For each item:
1. **Check the PhD / MD level first**, against a standard source:
   - textbooks: Guyton & Hall, Boron & Boulpaep, Ganong, West's *Respiratory Physiology*, Kandel's *Principles of Neural Science*;
   - current guidelines where clinical thresholds appear: ESC/AHA, GOLD, KDIGO, ADA;
   - review papers for anything newer than the textbooks.
2. **Check each lower level** against the level above it: same story, less detail, no contradiction.
3. **Check numbers**: the value and the range, the units, and the order of magnitude. Compare the text with the model number that animates it and with the hero stat that shows it.
4. **Check glossary entries**: the definition is right, and its match forms don't link the wrong word (for example "CO" for cardiac output vs carbon monoxide).
5. **Spot-check the animations** against their text. Examples:
   - gastric waves about 3/min after a meal;
   - the migrating motor complex about every 90–120 min when fasting;
   - the timing of the six voids;
   - sleep cycles of about 90 min, with N3 early in the night and more REM toward morning;
   - conduction speeds per fibre type.
6. **Don't rest a claim on a retracted paper.** Before approving or fixing a row that cites a paper, look at what `node fact-check/fetch.mjs <id>` says about it: a retraction, withdrawal or expression of concern means finding another source, and a correction means checking that it doesn't touch the claim. (`--mark` refuses a look-up of a retracted paper by itself; a `--memory` citation it can't check.)
7. **Record the source** in the ledger row, with `--lookup` or `--memory` as it actually happened, and add a "Key sources" line to the `phd` text of a section when it has none. See [Sources](#sources).

## Sources

Every correction has to say where the right value came from, so that a later reader can check the check. Sources live in one registry, `fact-check/sources.json`, and everything else refers to them by id:

```json
"guyton14": {"kind": "textbook", "access": "subscription", "cite": "Hall JE, Hall ME. Guyton and Hall Textbook of Medical Physiology. 14th ed. Elsevier; 2021."},
"esh2023":  {"kind": "guideline", "access": "open", "cite": "Mancia G, et al. 2023 ESH Guidelines … J Hypertens. 2023;41(12):1874-2071.", "review": "2027-11-01"},
"kandel6":  {"kind": "textbook", "access": "none", "cite": "Kandel ER, et al. Principles of Neural Science. 6th ed. McGraw-Hill; 2021."}
```

- **One id per edition.** Values move between editions, so `guyton14` and a later `guyton15` are different sources. Name ids `<first author or body><edition or year>`.
- **`kind`** is `textbook`, `guideline`, `review`, `primary` or `internal`. Prefer them in that order for settled physiology; for clinical thresholds the current guideline wins over a textbook.
- **`access`** says whether a verifier can follow a link into the source:
  - `open`: free online, so anyone can follow the link;
  - `subscription`: online behind a login (ClinicalKey, AccessMedicine, a journal), so the link works for a verifier with access. For a paper, it also means "not free in Europe PMC": `fetch.mjs --audit --write-access` sets `open` or `subscription` from Europe PMC, and a script can't see past publishers' robot checks to find papers that are free on the journal's own site. Change it to `open` when you find one;
  - `print`: only on paper, so there is no link to the passage;
  - `none`: no copy available.

  `--lookup` is refused for `print` and `none`: these can only be cited with `--memory`, unless an online edition is found. A source with no `access` yet shows as `?` in `--sources`; fill it in the first time it is cited.
- **`review`** (guidelines only) is the date by which to look for a newer edition. When it passes, `--sources` flags it; check for an update, and if there is one, add the new id and run `--cites <old id> --list --all` to re-check every row that relied on the old one.
- **`internal`** is for consistency fixes: the value was brought into line with the [consistency registry](#consistency-registry) or another key, named in the locator (`internal:registry/cardiac-output`, `internal:liver/fn:metab`). Its link is a GitHub permalink to that line at the current commit (`https://github.com/<owner>/<repo>/blob/<commit>/FACTUAL_CHECK.md#L130`). An internal source is only as good as the registry row it points to, so registry rows must cite real sources. A commit that has not been pushed yet has no working permalink (the link check sees a 404), so cite the registry with `--memory` until it is pushed, naming the row in the note.
- **The locator** after the colon is a chapter, page, table or figure: enough to find the number in under a minute. A DOI or PMID alone is fine for a paper.
- **`doi`, `pmid` and `pmcid`** (papers, reviews and guidelines, optional) identify the paper for the open APIs: `doi` as `10.xxxx/…`, `pmid` as digits, `pmcid` as `PMC…`. With them, a checker can fetch the abstract (and the full text, if open access) from Europe PMC instead of the publisher's page, with `node fact-check/fetch.mjs <id>`; see [FACT_CHECK_PLAN.md](FACT_CHECK_PLAN.md). When you add a paper, run `node fact-check/ids.mjs --write --id <id>`: it takes the DOI from the `cite` and adds the PMID and PMCID when Europe PMC's record for that DOI matches the title and year. For a paper whose `cite` has no DOI, `node fact-check/ids.mjs --search --id <id>` lists candidates from Crossref and Europe PMC. Check the authors, title, journal and year against the `cite` before you add one by hand: a wrong identifier is worse than none.

What does **not** count as a source: Wikipedia, AI output (including the nightly build's own text), a lecture slide, or "standard knowledge". Use them to find a real source, then cite that.

### Open sources to look up first

The standard textbooks (Guyton, Boron, Ganong, West, Kandel) are behind subscriptions, so an AI checker can only cite them from memory. These open sources can actually be opened and quoted, so try them first for a `--lookup`, then confirm or extend with the standard textbook from memory. An optional `home` in `sources.json` gives the place to start.

| Topic | Open source (id) |
|---|---|
| Any system, at ms / hs / college level | `openstax-ap2e` (OpenStax *Anatomy and Physiology 2e*) |
| Heart and circulation, pressures, ECG, the cardiac cycle | `klabunde-web` (Cardiovascular Physiology Concepts) |
| Brain, nerves, conduction velocities, sleep circuits | `byrne-nsonline` (Neuroscience Online); `purves2` (Purves *Neuroscience* 2nd ed.) |
| Hormones: thyroid, cortisol, insulin and glucagon, growth hormone | `endotext` (Endotext) |
| Immune system | `janeway5` (Janeway *Immunobiology* 5th ed.; for basics, prefer `janeway10` where they differ) |
| Cerebral, hepatic, gut circulation; capillaries, interstitium and lymph | `cipolla2009`, `lautt2009`, `kvietys2010`, `scallan2010` (Colloquium Series on Integrated Systems Physiology) |
| CKD stages, eGFR, albuminuria | `kdigo2024` |
| COPD, spirometry and its reference values | `gold2027`, `graham2019`, `quanjer2012` |
| Blood pressure categories and targets | `esc2024-htn` (and `esh2023`; say which one the app follows where they differ) |
| Blood glucose and diabetes thresholds | `ada2026` |

- The NCBI Bookshelf books (`purves2`, `janeway5`, `endotext` and the Colloquium Series) are free but some are "searchable, not browsable": find the passage with the Bookshelf search, and give the section's own `NBK…` page as the `--url`.
- **Papers: use the APIs, not the publisher's page.** For a paper with a PMID, DOI or PMCID in `sources.json`, run `node fact-check/fetch.mjs <id>` and read the abstract it prints (`--full` adds the full text when the paper is in Europe PMC's open-access subset). Don't WebFetch `doi.org`, journal sites, `pubmed.ncbi.nlm.nih.gov` or `pmc.ncbi.nlm.nih.gov` to check a paper: they serve robot checks and cookie walls to scripts. Confirm the excerpt with `--find "<excerpt>"`, which prints the `--lookup`, `--url` and `--quote` to give `scan.mjs`, and cite that Europe PMC link. **An abstract supports only what it says**: if the claim needs a number, dose or sub-group from inside a paper whose full text isn't open, cite the paper with `--memory`. A paper not yet in `sources.json` can be read as `PMID:<n>`, `DOI:<doi>` or `PMC<n>`; add it, then run `node fact-check/ids.mjs --write --id <id>`.
- NCBI Bookshelf pages and several publishers show scripts a robot check. The link check accepts that (see [Links](#links)), but a WebFetch may get the check page instead of the text. Then try the publisher's page. If none opens, cite the source with `--memory`.
- StatPearls is open too, but its quality varies by chapter. Use it to find a primary source or guideline, not as the source.

### Looked up or from memory

A check made from memory is worth something, but much less than one made with the book open, and the ledger has to say which it was. Every citation is recorded one way or the other:

- **`--lookup <id>:<locator> --url <link> --quote "<excerpt>"`**: during this check, you opened the source at the link, read the passage at the locator, and it says what the row claims. The locator, the link and the excerpt are all required, because together they let someone else repeat the look-up in a minute. Reading the same source in an earlier check, or a summary of it, is not a look-up.
- **`--memory <id>`**: you are confident the source says this but did not open it this time, because no copy is to hand, the source's `access` is `print` or `none`, or it was not worth the trip for a well-known value. Add a locator if you remember one.

Rules:
- **Cite what supports the row, not the section's reading list.** Each source on a row should bear on that row's claim. A bulk `--mark --prefix` that cites every paper used for a section puts, say, a myasthenia gravis review on rows about muscle glycogen. That misstates where the claim came from, and a verifier or reader following it finds nothing. When marking a section in bulk, cite the textbook (or other general source) that covers it all, and add a paper only to the rows it supports. On 2026-11-27, 437 such citations of six papers were removed with `--uncite` (see [FACT_CHECK_PLAN.md](FACT_CHECK_PLAN.md), step 6).
- **When in doubt, it is memory.** Never upgrade a recall to a look-up because you are sure. A row is `via: lookup` only if every source it cites was looked up; one that cites a looked-up source and a recalled one is `partial`. `partial` shows where the reading was done, but it isn't a look-up of the whole row: the recalled sources are still the weak part, and the next look-up should replace them.
- **AI checkers**, including the nightly build, record a source as `--lookup` only if they fetched and read the passage during the session, give that page as the `--url`, and copy the `--quote` from the fetched text. Everything else they cite is `--memory`. An AI must never write a quote it did not just read. For a paper, the fetched text is what `fetch.mjs` printed, and the `--url` is the Europe PMC link it gave.
- **A memory check can approve a row** (`ok`) or fix it (`fixed`), so the backlog can move without a library. But it is the first thing a re-check looks at: re-check `memory` rows by look-up when a copy becomes available (`--via memory --cites <id> --list --all`), and a confirming look-up turns the row into `lookup`.
- **Fixes on clinical thresholds** (guideline cut-offs, drug doses, diagnostic criteria) should be looked up. If the guideline can't be opened, file an issue rather than fixing it from memory.
- **Rows approved before this was recorded** have no `via` and count as `unknown`. Treat them like `memory`.

### Links

A look-up is only as good as the next person's ability to repeat it. So every `--lookup` carries a link, and the link has to work.

- **Point to the passage, as closely as the site allows.** In order of preference:
  - a stable URL for the section or page: an NCBI Bookshelf section, a PMC article with a `#section` anchor, a guideline PDF with `#page=<n>`;
  - an HTML page with a text fragment, `…#:~:text=<start of the excerpt>`, which jumps to and highlights the excerpt in most browsers;
  - for a paper, its DOI link (`https://doi.org/…`), with the locator naming the page, table or figure;
  - for a subscription textbook, the chapter URL on the platform (ClinicalKey, AccessMedicine), with the page in the locator.
- **Never a link to**: a search results page, an AI chat, Wikipedia, a personal drive or a local file, a URL that only works in your own session (a signed or tokenised link), or a private network address. The script refuses the obvious ones.
- **The excerpt** (`--quote`) is 8–300 characters copied verbatim from the passage, enough to find it with Ctrl-F. For a table or figure, quote its title and the value. Don't paraphrase it.
- **Checked when recorded.** `--mark` fetches each link and refuses a dead one (a 404, a DNS failure, a timeout). A link that answers with a login or a robot block (401, 403, 429) is accepted, because a verifier with access can still follow it. Many publishers block scripts, so check those once by hand. `--no-link-check` skips the fetch for offline work; run `--check-links` afterwards.
- **Behind a proxy.** In a cloud session, outbound requests go through an HTTPS proxy that Node's built-in `fetch` ignores by default. `scan.mjs` re-runs itself with `NODE_USE_ENV_PROXY=1` when it needs the network (Node 22.21+ or 24.5+). If the environment's network policy doesn't allow a link's host, the link is reported as **not checked**, not as dead: the mark goes ahead with a warning, and `--check-links` leaves the link due until it runs from an environment that allows the host. This matters because WebFetch runs outside the container, so a checker can read a page the container itself can't reach.
- **Quotes checked against the source.** The same check runs for a link to an open textbook page that serves its text to scripts (OpenStax, Klabunde's cvphysiology.com, Neuroscience Online): the quote must be on that page, and the link must be on the source's site (its `home` in `sources.json`, and for OpenStax the same book), so a quote from one textbook can't be filed under another. `node fact-check/fetch.mjs <page url> --find "<excerpt>"` checks an excerpt first and prints the `--lookup`, a `--url` with a text fragment pointing at the passage, and the `--quote`.
- **Quotes checked against the paper.** When a `--lookup` links to a paper in Europe PMC, PubMed or PMC, `--mark` fetches that paper's text from Europe PMC and refuses the mark if the `--quote` isn't in it (after folding dashes, quotes and spaces), if it is there only with different case or punctuation (copy the source's wording, which the message shows), if the link is to a different paper than the source id names, or if the paper is retracted. For an abstract link, the quote must be in the abstract; for a full-text link, in the abstract or the open full text. When the full text isn't open, the quote can't be checked and the mark goes ahead with a warning. `--no-quote-check` skips this (as `--no-link-check` does); `--check-quotes` runs it over the ledger's existing look-ups.
- **Checked again later.** Links rot. `--check-links` re-fetches them. Fix a dead link by re-citing the row (`--mark … --lookup … --url <new link>`); if the source is gone, move it to `--memory`.

### Independent verification

Random [re-checks](#random-re-checks) ask "is this claim right?". Verification asks a narrower question about the ledger itself: "does this look-up say what it claims to?". A verifier follows the recorded link and checks that the source, the locator and the excerpt are there and support the claim. It catches look-ups that were never made, invented quotes, wrong pages and dead links.

- **Independent** means the verifier is not whoever made the look-up or set the row's status: the script refuses a `--by` that matches either. An AI verifier must run in a fresh session, with no access to the checker's conversation, and record itself under its own run name (for example `claude-verify-2027-01-09`). The person or agent who checks content is never the only one who verifies it.
- **Every run**, verify 10 citations: `node fact-check/scan.mjs --verify-sample 10 --by <verifier> --seed <today>`. The pick is uniform over look-up citations on current, approved rows that the verifier didn't make and that haven't been verified in the last 60 days. For each one it prints the claim, the full citation, the locator, the link (with its last link check) and the excerpt.
- **For each citation**, open the link (don't search for the source some other way first), find the excerpt at the locator, and decide whether it supports the claim as written. For a link to a paper in Europe PMC, PubMed or PMC, `node fact-check/fetch.mjs <id> --find "<excerpt>"` counts as opening it: it reads the same record and says where the excerpt is. Read the passage around it, then judge with only the claim and the passage in front of you:

  > List the factual claims in the row. For each, answer SUPPORTED, CONTRADICTED or NOT IN PASSAGE, quoting the sentence that decides it. Flag any mismatch of drug, dose, number, unit, population, direction of effect or structure name.

  Any CONTRADICTED claim makes the citation `not-supported`; all SUPPORTED makes it `confirmed`; a mix of SUPPORTED and NOT IN PASSAGE makes it `partial`. `--verify-sample` prints this prompt. Then record the result:
  `node fact-check/scan.mjs --page <page> --key <key> --cite <id> --by <verifier> --verify <result> [--note "…"]`.

| Result | Meaning | What happens to the row |
|---|---|---|
| `confirmed` | The link works, the excerpt is at the locator, and it supports the claim. | The citation gets `verified` and `verifiedBy`. |
| `partial` | As for `confirmed`, but the passage supports only some of the row's claims and says nothing against the rest. Needs a `--note` naming what it doesn't cover. | As for `confirmed`, and the citation gets `partial` (the note), which is added to the row's note too. Not a failure: the rest of the row stands on its other sources, or is the next thing to look up. |
| `link-broken` | The link is dead, or leads somewhere else. | The citation moves to `mem`, so the row becomes `via: memory` (or `partial` if other looked-up sources remain). The status stays. |
| `wrong-locator` | The link works, but the excerpt isn't where the locator says, or isn't in the source at all. | As for `link-broken`, with the verifier's note. |
| `not-supported` | The excerpt is there but doesn't support the claim. | As for `link-broken`, and the row goes back to `unchecked` (its old status in `was`) to be checked again. |

- Every result goes into `fact-check/verifications.jsonl`. `--recheck-stats` gives failure rates by checker (`partial` is counted, but not as a failure). A checker with more than one failure in 10 verified citations, or any excerpt that isn't in the source at all, has all their look-ups verified (`--verify-sample` with `--cites`, `--batch`, or a large `n`) before they record more.

Where the id appears:
- the ledger row's `src` or `mem` (`--mark … --lookup <id>:<locator>` or `--memory <id>`);
- the consistency registry's Source column;
- the commit message for a fix (`Sources: guyton14 ch. 20 (looked up); boron3 ch. 34 (from memory)`), and the issue body for a filed finding, written out in full from `cite`;
- the "Key sources" line in the `phd` text, written out as a short citation, since readers don't see the ids.

## Random re-checks

The ledger holds more than 23,000 approved rows, many set in bulk with `--prefix`. A bulk approval is only as good as the attention behind it, and a mistake approved once is never looked at again unless its text changes. A small random re-check measures how good the approvals are and catches what slipped through.

- **Every run**, sample 10 items: `node fact-check/scan.mjs --sample 10 --seed <today>`. The pick is uniform over approved rows (`ok`, `fixed`, `n/a`) not checked or re-checked in the last 60 days, so the failure rate is a fair estimate of the error rate in the ledger. `n/a` rows are included, because a factual string wrongly marked `n/a` is never checked otherwise.
- **Check each item from scratch**, by the [method](#method), as if it were new: don't read the old note or source first, and look at it only to compare afterwards. Look sources up where you can: a re-check by look-up is what upgrades a `memory` or `unknown` row.
- **Record each result** one key at a time, with `--lookup` or `--memory` as it actually happened:
  `node fact-check/scan.mjs --page <page> --key <key> --recheck --mark ok --by <you> --lookup "<id>:<locator>" --url <link> --quote "…" --seed <today>`.
  A pass adds the new citations to the old ones; a source looked up replaces the same source recalled. Mark the item `fixed` or `issue #<n>` if it fails. If you corrected the text before recording, run `--update` and then `--recheck --mark fixed` as usual: the row's `was`, `wasChecked` and `wasVia` stand in for the approval it had. Every result goes into `fact-check/rechecks.jsonl` with the batch it was approved in (its old `checked` date). A key can be re-checked once a day, and `--mark` and `--verify` refuse to write anything while the selected pages have changes the ledger hasn't recorded (run `--update` first).
- **When an item fails**, look at its batch: `node fact-check/scan.mjs --page <page> --batch <its checked date> --sample 20 --min-age 0`. If 2 or more of those 20 also fail, re-open the whole batch: `node fact-check/scan.mjs --page <page> --batch <date> --mark unchecked --note "batch re-opened after re-check"`. It then goes back through the routine like new work.
- **Watch the rate** with `--recheck-stats`, which also splits it by how the approval was checked (`lookup`, `partial`, `memory`, `unknown`). If any page's failure rate goes above 5% over at least 20 re-checks, raise its sample size and add a row to the [status table](#status) to re-check it in full. If `memory` approvals fail clearly more often than `lookup` ones, stop approving from memory on that page, and re-check its `memory` rows with `--via memory`.
- **To work through memory rows on purpose**, add `--via memory` (or `--via unknown`) to `--sample`. Keep these targeted samples separate from the uniform 10, because they don't estimate the overall rate.

## Consistency registry

One canonical value per shared quantity. Every page uses these values or explains why it differs (for example, a scenario that changes it). This stops a page built tonight from contradicting a page built last week.

| Quantity | Rest value | Range / exercise | Used on | Source |
|---|---|---|---|---|
| Heart rate | ~70 bpm awake, ~52–55 asleep | ~150 in the run | body, heart | `guyton14` ch. 9, 21 |
| Stroke volume | ~70 mL (EDV ~120–125, ESV ~50–55 mL) | ~105 mL upright running (+~50%) | body, heart | `guyton14` ch. 9; `rowell1993`; `klabunde-web` HD002e, CF010 (looked up 2026-12-10: SV ~70 mL, EDV 120, ESV 50); `openstax-ap2e` 19.3 (looked up 2026-12-10: SV 70–80 mL) |
| Cardiac output | ~5 L/min (~4 asleep) | ~16 L/min at VO₂ 2 L/min; >20 possible | body, heart, lungs, kidneys, liver | `guyton14` ch. 20, 21 |
| Blood pressure | ~118/76 awake, ~10–15% lower asleep | SBP ~165, DBP flat in the run | body, heart | `esh2023` (dipping); `acsm11` |
| O₂ uptake (VO₂) | ~250 mL/min awake, ~210 asleep | ~2.0 L/min in the run, a fast jog (~8 METs, about the ventilatory threshold for an average adult) | body, lungs | `acsm11` (3.5 mL/kg/min = 1 MET) |
| SpO₂ / SaO₂ | 97–98% awake, ~96% asleep | ~97% in the run | body, heart, lungs | `west11` ch. 6 |
| PaO₂ / PaCO₂ | ~94 / 40 mmHg awake; PaCO₂ +3–7 asleep | ~94 / 40 in the run (a fast jog, below respiratory compensation); pH ~7.37 | body, lungs, brain | `west11` ch. 5, 6, 9 |
| Mixed venous O₂ saturation | ~70% | ~30–35% in the run | body, heart, lungs | `guyton14` ch. 41 (Fick) |
| Tidal volume, breathing rate, dead space | ~500 mL × 14/min (~7 L/min); dead space ~150 mL (VD/VT ~0.3), so alveolar ventilation ~4.9 L/min | Fast jog: 26/min × 1.85 L ≈ 48 L/min (VE/VO₂ ≈ 24), dead space ~0.3 L (VD/VT ~0.16) | body, lungs, engine | `west11` ch. 2, 10; `wasserman-pet5` |
| GFR, renal blood flow | ~125 mL/min; RBF ~1.1–1.2 L/min (~20–25% of CO) | GFR −15% asleep, −25% in the run, up to +20–25% after a protein meal (the pages disagree: body 20–40%, kidneys 10–20%; Guyton gives ~20–30% after a high-protein meal, from memory; see #52) | body, kidneys | `boron3` ch. 34 |
| Glucose filtered and SGLT2 inhibition | ~160–180 g of glucose filtered a day, all of it reabsorbed, ~90% by SGLT2 | with an SGLT2 inhibitor at a normal plasma glucose, 50–80 g a day in the urine (30–50% of the filtered load; the kidneys page's model gives 59 g) | kidneys, pancreas | `liu2012` (full text looked up 2026-12-24) |
| Urine output per day | ~1.2–1.5 L in six voids; bladder ~450 mL | osmolality ~530 by day, ~900–1000 overnight | body, kidneys | `boron3` ch. 38 |
| Body water, osmolality and ADH | total body water ~42 L (ICF 28, ECF 14, plasma ~3.5 = a quarter of the ECF); plasma osmolality ~287 mOsm/kg, sodium 135–145 mmol/L; solute load ~800 mOsm/day (~300 as sodium salts); ADH rises ~0.5 pg/mL per mOsm/kg above a threshold near 284, osmotic thirst a few mOsm/kg higher (~290); urine 60–1,200 mOsm/kg, so maximal water excretion ~13 L/day and obligatory urine ~0.7 L/day; aquaporin-2 trafficking lag ~20 min, aldosterone lag ~90 min | habitual intake 2.6 L/day; desmopressin 2 µg IM concentrates the urine by >50% in central and <10% in nephrogenic diabetes insipidus; a deprivation test is stopped at 3–5% of body weight lost | homeostasis (`const:WB`), body, kidneys | `guyton14` ch. 29, 30; `boron3` ch. 38, 40; `openstax-ap2e` 26.2 (looked up 2026-12-20: osmoreceptors, posterior-pituitary ADH, aquaporins, aldosterone); `fenske2018` (abstract looked up 2026-12-20: the deprivation test was right in 76.6%, copeptin after hypertonic saline in 96.5%) |
| Fasting and after-meal blood glucose | 4.7–5.1 mmol/L | peaks ~6.9–7.2 mmol/L, 30–60 min after a meal | body, pancreas, liver | `ada2026` |
| Hypoglycaemia: the order of the responses | insulin secretion falls below ~4.5 mmol/L; glucagon, adrenaline, cortisol and growth hormone are released at ~3.8; level 1 hypoglycaemia is <3.9 and level 2 <3.0 | autonomic symptoms at ~3.0–3.5 (3.2), neuroglycopenia below ~2.8; recent hypoglycaemia lowers these thresholds, reversed by 1–3 weeks without it | pancreas, homeostasis (`msgs.gHypo`, `msgs.gSevere`) | `bengtsen2022` (full text looked up 2026-12-28); `ada2026`; `cryer2013` |
| Liver glycogen | ~50–110 g (0.45–0.95 of ~110 g); ~5 g/h overnight | ~20 g used in the ~1 h run (HGO ~5 mg/kg/min) | body, liver | `rothman1991`; `wasserman2009` |
| Fasting: fuels by the day | gluconeogenesis ~50% of glucose output after 14 h, ~2/3 by 22 h, 82% at 22–36 h, >90% after 42 h, so liver glycogen is almost gone by the middle of the second day; ketones 2–3 mmol/L on day 3, 4–5 on day 7, 7–8 after weeks; urinary nitrogen ~12 g/day early, 4–5 after weeks | ketones supply ~a quarter of the brain's energy after 3.5 days and about two-thirds after 5–6 weeks (the fasting page's model gives 42% on day 3: #165); kidneys ~20% of glucose output overnight, ~half after 5–6 weeks; children under six make ~7 mg/kg/min of glucose (adults ~2.3) and after 30 h average ~2.9 mmol/L glucose, 3.7 ketones | fasting (`const:FM`, `fn:run`), liver, kidneys, pancreas, brain | `landau1996`, `rothman1991`, `hasselbalch1994`, `owen1969`, `bier1977`, `haymond1982` (abstracts looked up 2026-12-23); `cahill2006`, `owen1967` |
| Insulin and glucagon timing | insulin peaks with or just after glucose: ~12 min after it at each meal in the model (`PHYSIO.insulin`; its code comment says ~20–30 min) | insulin falls and glucagon rises in the run | body, pancreas, liver | `boron3` ch. 51 |
| Sleep architecture | ~5 cycles of ~90 min in 7.5 h | N1 ~4%, N2 ~49%, N3 ~20%, REM ~26%; first REM after ~80 min | body, brain | `aasm3`; `carskadon2017` |
| Gastric emptying, transit times | Water t½ ~10–20 min; solids lag, then ~2–4 kcal/min; fatty meals 3–4 h in the stomach | Small intestine 3–5 h; colon ~20–40 h; whole gut ~10–70 h | body, gut | `guyton14` ch. 64; `lewis1997`; `marathe2013` (full text looked up 2026-12-26: 1–4 kcal/min in health) |
| Conduction velocities (Aα, Aβ, Aδ, B, C) | Aα / Ia 70–120 m/s (clinical motor 45–60 in the legs, ~55–65 in the arms); Aβ 35–75; Aδ 5–30; B 3–15; C 0.5–2; corticospinal ~60 (fastest); synaptic delay ~0.5–1 ms; along the muscle fibre itself ~3–5 m/s (measured 2.6–5.3, mean 3.7) | knee jerk ~21 ms; tibial nerve to cortex ~40 ms (P40); cortex to quadriceps ~25 ms | body, brain, muscles | `kandel6` ch. 9; `purves2`; `guyton14` ch. 47; `andreassen1987` (abstract looked up 2026-12-28: the muscle fibre) |
| Lymph flow (thoracic duct) | ~1–1.5 mL/min; ~8 L/day of afferent lymph, ~4 L/day reach the veins | ~3× in the run (model); intestinal lymph up several-fold after a fatty meal | body, spleen (`fn:dayAt`: 1.2 mL/min awake, ×0.8 lying still, up to +60% with chyle, ×3.2 in the run) | `guyton14` ch. 16; `levick2010` (the hs text's "20 L filtered, a few litres left" is the classic view: #17) |
| Blood neutrophils, lymphocytes | neutrophils ~3.2 (early morning) → ~4.1 ×10⁹/L (afternoon); lymphocytes ~2.6 (midnight) → ~1.8 ×10⁹/L (late morning) | run: neutrophils ~5–5.6, lymphocytes ~3.1 then ~1.5 an hour after | body, spleen (`const:LYMPHO_KF`) | `haus1999`; `campbell2018` |
| Lymphocyte recirculation | ~1–2 circuits a day; ~30 min in the blood each circuit; ~12–24 h inside a lymph node (T cells shorter than B cells), a few hours in the spleen; only a few per cent of the recirculating pool is in the blood | fingolimod (S1PR1 functional antagonism) traps naive and central-memory cells in the nodes and cuts blood lymphocytes to ~25–30% of baseline, reversible over 1–2 months | spleen (`const:TN`, `const:KN`, `const:E_OUT`, `fn:recircAt`, `fn:lcAt`) | `janeway10`; `vonandrian2003`; `cyster2012`; `pappu2007` |
| Germinal centre | forms ~4–7 days after a protein antigen, peaks in the second week; founded by tens to a few hundred B cells; dark-zone cell cycle ~6–12 h; hypermutation ~10⁻³ per bp per division; naive B-cell Kd ~1 µM | mean affinity ~10–100-fold better in a primary response (model: ~15× by day 14, ~50× by day 21); memory B cells early, plasma cells later and of higher affinity; lower antigen doses select higher affinity; no germinal centres without CD40L, giant ones without AID | spleen (`const:P_MUT`, `const:DIV`, `const:G_DAYS`, `const:SEED_W`, `const:EF_TOT`, `const:SW_GC`, `fn:gcRun`; checked 2026-12-07) | `victora2022`; `janeway10`; `gitlin2014`; `weisel2016`; `eisen1964`; `revy2000` (abstracts of `gitlin2014`, `weisel2016`, `revy2000` looked up 2026-12-07); `turner2021` (abstract looked up 2026-12-07: human germinal centres for at least 12 weeks after mRNA vaccination) |
| Immune response timing | neutrophils at a wound within hours; dendritic cells in the draining node in ~1–2 days; primary IgM ~day 5–7, IgG peak ~2 weeks; contraction of the clone by 90–95% | secondary response within 1–3 days, 10–100× more antibody, mostly IgG; flu incubation 1–4 days (~2), shedding 5–7 days in adults | body (infection ride) | `janeway10`; `amanna2007`; `krammer2018`, `carrat2008` (flu) |
| Cerebral blood flow | ~700–750 mL/min (~14–15% of CO), autoregulated: the brain page uses 50 mL/100 g/min × 1.4 kg = 700 (grey matter ~80, white ~20), the body model 0.75 L/min | +~15% in the run (PaCO₂ 40); ~−20% in N3, about waking in REM; over-breathing to a PaCO₂ of 22 mmHg takes it to ~410 mL/min (−41%) in the brain page's model | body, brain | `guyton14` ch. 62; `cipolla2009`; `hoiland2019` (abstract looked up 2026-12-25: PaCO₂ the most potent regulator) |
| Blood gases at altitude | 2,400 m (cabin): PIO₂ ~110, PaO₂ ~55–60 mmHg; 4,000 m: PaO₂ ~45, PaCO₂ ~32 | Everest summit, acclimatised: PB ~253, PaO₂ ~25–30, PaCO₂ ~7–13 mmHg, SaO₂ ~70%, pH ~7.5–7.7 | lungs, altitude (4300 m in the model: PaO₂ ~41, PaCO₂ ~33, SaO₂ ~80% on day 1; ICAO atmosphere, #156) | `west11` ch. 9; `west1983`; `grocott2009` |
| Coronary dominance | ~85% right, ~8% left, ~7% co-dominant (the shares differ between populations) | the artery to the AV node comes from the right coronary in ~90% (96% of branches in one dissection series, 73% of hearts in another); the artery to the SA node from the right coronary in ~60–70% and the circumflex in ~20–40% (68% and 22% pooled) | heart | `wu2024` (full text looked up 2026-12-24); `kawashima2018` (abstract looked up 2026-12-24); `vikse2016` (abstract looked up 2026-12-27) |
| Haemoglobin P50 and 2,3-BPG at altitude | P50 ~27 mmHg at sea level | 2,3-BPG and the standard P50 rise within a day (+4 mmHg at 4,559 m); in the body alkalosis offsets much or all of it there, and takes P50 down to ~19 mmHg on the summit of Everest; the lungs page's model gives 29.4 after a week at 4,000 m and 20.4 on the summit | lungs, altitude | `lenfant1968`, `mairbaurl1990`, `winslow1984` (abstracts looked up 2026-12-24); `west11` ch. 6, 9 |
| Gait loading | running: ~168 steps/min (a stride 1.4 times a second), peak vertical ground-reaction force ~2.5 × body weight (2–3), foot on the ground ~38% of the stride; walking ~110 steps/min, ~1.2 × body weight | peak leg-bone strain ~30 µε in bed, ~450 an ordinary day on your feet, ~700 walking, ~1,000 running (the bones page’s `STRAIN`); disuse remodelling below ~100 µε (`frost2003`, from memory); Achilles tendon ~6–8 × body weight in running | body, bones, muscles | `cavanagh1980`; `burr1996`; `komi2000`, `ker1987` (Achilles) |
| Skeletal muscle blood flow and O₂ use | ~1 L/min (~20% of CO), ~60 mL O₂/min, a–v O₂ ~60 mL/L; ~0.8 L/min and ~45 mL/min asleep | ~11 L/min and ~1.7 L O₂/min in the run (a–v O₂ ~150 mL/L, ~70% of CO) | muscles | `guyton14` ch. 21, 85; `rowell1993` |
| Sarcomere and filament lengths | thick filament ~1.6 µm (1.65) in every muscle; human thin filament ~1.27 µm (1.19–1.37 between biopsies), set by nebulin and, in slow fibres, leiomodin-2; sarcomere ~2.3–3.3 µm in use | the muscles page: 2.85 µm relaxed, 2.3 working; optimum ~2.6–2.8 µm | muscles | `gokhin2012`, `kiss2020` (abstracts looked up 2026-12-28); `llewellyn2008`; `boron3` ch. 9 |
| Neuromuscular safety factor | end-plate potential ~3–5 × threshold in mammals, ~2 in humans (the muscles page states both; its model keeps 3.5 ± 20% between junctions) | ~1.4 in the model's myasthenia gravis; a decrement over 10% at 2–5 Hz is abnormal | muscles (`fn:safety`) | `wood2001` (abstract looked up 2026-12-25); `juel2007` (full text looked up 2026-12-25); `slater2017` (full text looked up 2026-12-28) |
| Muscle fibre types and motor units | vastus lateralis ~50% type I, ~35% IIa, ~15% IIx by area (measured type I: 45% in men, 52% in women); twitch contraction ~90 ms in slow units, ~30 ms in fast ones (measured 59–146 and 33–57 ms in a hand muscle) | fused tetanus ~4× the twitch (twitch–tetanus ratio 0.22 in human toe extensors); early strength gains mostly neural | muscles (`const:NU`, `fn:muPool`, `fibres`) | `james2025`, `stephens1977`, `macefield1996`, `skarabot2021` (abstracts looked up 2026-12-29); IIa and IIx shares from `guyton14` |
| Muscle glycogen | ~420 g (~15 g/kg × 28 kg of muscle; the body text says 400–500 g); ~25% more when endurance-trained, ~60% more after carbohydrate loading | the 1-h run at ~67% VO₂max uses ~a third of the leg muscles’ glycogen; at marathon pace it runs out after ~2.5 h without carbohydrate; afterwards it refills slowly until carbohydrate is eaten (~1–2 mmol/kg/h), then fast (~5, at most ~8 mmol/kg/h): after the 1-h run ~85% is back by morning and all of it within ~24 h | body, muscles | `guyton14` ch. 85; `ivy1988`; `jentjens2003` |
| Blood calcium, PTH, vitamin D | total Ca ~2.4 mmol/L (2.2–2.6), ionised ~1.2 (about half); PTH ~3.4 pmol/L (~1.6–6.9) from Brown's curve 0.8 + 24.2 ÷ (1 + (Ca²⁺ ÷ 1.09)²²); calcitriol ~100 pmol/L; phosphate ~1.1 mmol/L; urine Ca ~5 mmol/day (~200 mg), ~35% of ~900 mg/day absorbed; ~7.5 mmol/day in and out of bone; protein-bound 1.0 mmol/L at albumin 40 g/L and ~10% more per 0.1 rise in pH, complexed 0.2 | UK adjusted calcium = total + 0.02 × (40 − albumin); SACN's reference intake is 10 µg/day of vitamin D **throughout the year**, with the autumn-and-winter supplement the public advice drawn from it; deficiency below 25 nmol/L 25(OH)D (a risk marker, not a diagnosis), EFSA and many European guidelines aim for ≥50 | homeostasis (`const:CA`), body, bones | `boron3` ch. 52; `guyton14` ch. 80; `openstax-ap2e` 17.5, 6.7 (looked up 2026-12-21: PTH's three actions, the parathyroid calcium receptor, bone as the store, hypo- and hypercalcaemia); `sacn2016` (looked up 2026-12-21: the year-round RNI and the 25 nmol/L threshold); `fraga2026`, `kometas2025` (abstracts looked up 2026-12-21: PTH inappropriate for the calcium; the tumour as the source of PTHrP) |
| Bone turnover | ~10% of the skeleton a year (cortical ~3–5%, trabecular ~25%); a remodelling unit resorbs for ~3 weeks and refills over ~3 months; CTX peaks in the early morning (~05:00) and falls ~50% after meals; a day's fast cuts the rhythm to about a quarter (`qvist2002`, `bjarnason2002`, abstracts looked up 2026-12-23) | breastfeeding for six months: spine density −5–10%, regained after weaning (`kovacs2025`, looked up 2026-12-23); menopause: about 1.5–2% a year for 5–7 years, starting 2–3 years before the last period, slower at the hip than the spine (`recker2000`, abstract looked up 2026-12-23; the lifespan model uses 2% a year for six years from the last period); bed rest and space ~1–1.5% a month at the hip (`lang2004`, abstract looked up 2026-12-23: 1.4–1.5% in space; the bones model uses ~1.1%), and with heavy resistive exercise, enough energy and vitamin D in space the hip's density is largely kept, though not its trabecular bone (`smith2012`, `sibonga2019`, abstracts looked up 2026-12-28); ~42 billion osteocytes with ~3.7 trillion processes making ~23 trillion connections (`buenzli2015`, abstract looked up 2026-12-23) | body, bones | `guyton14` ch. 80; `openstax-ap2e` 6.4 (looked up 2026-12-23: 5–10% of the skeleton remodelled a year) |
| Growth | birth ~50 cm, +25 cm in the first year, ~8 cm a year at three falling to ~5 at ten; peak height velocity ~9.3 cm/yr at 13.7 (boys), 8.0 at 11.7 (girls); adult 176.7 and 163.2 cm; growth takes ~40% of energy needs at 1 month, 3% at 12 months | plates fuse ~3 years after the peak; height lost by 70 ~3 cm (men), ~5 cm (women), by 80 ~5 and ~8 | lifespan (`const:GROW`, `fn:growth`, `fn:shrink`), bones, glands | `karlberg1989`, `butte2005`, `sorkin1999` (abstracts looked up 2026-12-23); `freeman1995`; `cole1995` |
| The switch at birth | near term, per kg: combined ventricular output ~450 mL/kg/min (measured median 425), of which ductus ~45%, foramen ovale ~25% (measured 33%), lungs ~15% (measured 11%), placenta ~30%; umbilical venous blood ~80% saturated; lung blood flow ~70 → ~390 mL/kg/min at its peak in the first minutes (about five-fold; 8–10-fold is the lamb), ~270–300 after the first day | pre-ductal SpO₂ ~89% at 5 min in healthy term babies (the model ~93%); duct functionally closed by 1–2 days in the model (2–3 days in most term babies); ductus venosus closes at ~4 days on average at term; foramen ovale patent in ~25% of adults; inhaled nitric oxide 5–20 ppm | lifespan (`const:NB`, `fn:nbConfig`, `fn:nbRun`) | `mielke2001`, `kondo2001`, `mariani2007`, `hagen1984`, `clark2000` (abstracts looked up 2026-12-23); `rudolph2009`; `kiserud2004`. Not `dawson2010`: it is under an expression of concern (2026) |
| Ageing reserves | at 25: V̇O₂max 45 (men) / 38 (women) mL/kg/min, FEV₁ 4.3 / 3.3 L, GFR 120 mL/min/1.73 m² | V̇O₂max −3–6% a decade in the 20s–30s, >20% in the 70s; HRmax 208 − 0.7 × age; FEV₁ −30 mL/yr (−80 in a susceptible smoker); GFR −0.75 mL/min/yr on average (0.9 from 35 in the model), none in a third; leg strength −2.5–4% a year in older adults, ~3× the loss of lean mass; the least V̇O₂max for independent living at 85 is ~18 in men and ~15 in women (the page draws 18 for both: #169) | lifespan (`fn:vo2`, `fn:fev1`, `fn:gfr`, `fn:muscle`), exercise, lungs, kidneys, muscles | `fleg2005`, `paterson1999`, `tanaka2001`, `fletcher1977`, `lindeman1985`, `goodpaster2006` (abstracts looked up 2026-12-23); `janssen2000` |
| Haemoglobin and blood cell production | Hb ~150 g/L (the lungs page’s O₂ content), haematocrit ~44% (the blood page’s Hb ÷ 340 g/L), blood volume ~5 L; ~2 million red cells/s; red cells live ~120 days, platelets ~9, neutrophils hours in the blood; EPO ~10 IU/L | one 470 mL donation −14 g/L, 80% back in ~1 month with iron, ~2½–5 months without | body, lungs, bones, blood | `guyton14` ch. 33; `kiss2015`; `openstax-ap2e` 18.1, 18.3 (looked up 2026-11-30: 5–6 L in men, >2 million cells/s, up to 120 days) |
| Platelets and haemostasis | count 150–400 × 10⁹/L, life ~9–10 days, ~2–3 µm across; ~10¹¹ made a day, 1,000–3,000 from one megakaryocyte; about a third of them pooled in the spleen; bleeding time ~4 min; a plug in minutes, fibrin in ~5–10 min, retraction over ~1 h, the fibrin gone in 1–2 weeks; aspirin acts for the platelet's whole life of 7–10 days | fibrinogen below ~1.5–2 g/L gives a weak clot in major bleeding; the blood page's cut loses 25 mL/min with no clotting at all | body, blood | `guyton14` ch. 37; `boron3` ch. 18; `hoffman2001` |
| Bilirubin and red cell breakdown | ~250–350 mg (~4 mg/kg) of bilirubin made a day, ~80% from red cells at the end of their ~120 days; ~6–7 g of haemoglobin broken down a day; ~20–25 mg of iron recycled a day against 1–2 mg absorbed; serum total bilirubin below ~21 µmol/L, mostly unconjugated; ~10–20% of urobilinogen reabsorbed, 1–4 mg a day in urine | Gilbert's syndrome in ~5–10% of Europeans | body | `guyton14` ch. 33, 71; `boron3` ch. 18, 46 |
| Oral drug handling (propranolol, digoxin) | propranolol: >90% absorbed, hepatic extraction ~0.7, F ~25%, ~90% bound, V ~4 L/kg (~280 L), t½ ~3–4 h, <1% excreted unchanged; digoxin: F ~0.75–0.8, hepatic extraction ~2%, V ~5–7 L/kg (~390 L), 6–8 h to distribute, t½ ~40 h, about two-thirds cleared unchanged by the kidneys; hepatic blood flow ~87 L/h; paracetamol: Fabs ~1, hepatic extraction ~0.25, F ~75%, V ~66 L (~0.95 L/kg), t½ 1.5–2.5 h, ~15% bound; phenytoin: absorbed almost completely, ~90% bound, V ~45 L, saturable metabolism (Vmax ~400 mg/day, Km ~4 mg/L total at fu 0.1), so no single half-life | digoxin target ~0.5–1.0 µg/L, toxicity above ~2 µg/L (sooner with low K⁺); phenytoin usual range 10–20 mg/L total, nystagmus above ~20, ataxia above ~30, drowsiness above ~40; paracetamol has no monitored range (10–20 mg/L is the antipyresis figure) and its limit is ~4 g/day; the pharmacology page's model gives digoxin a terminal t½ of ~50 h (two-compartment) against the ~40 h quoted above, and uses GFR 100 mL/min as its healthy reference (#166); its cirrhosis setting is hepatic flow ×0.6, enzyme capacity ×0.5 and a 30% portosystemic shunt, within the range the liver page derives from portal pressure (up to 0.65), and its enzyme inducer is ×2.5 | body, pharmacology | `rowland2011`; `goodman13` ch. 2, 12, 29; `shand1972`; `rathore2003`; `wilkinson1975`, `sheiner1979`, `prescott1980` (abstracts looked up 2026-12-23: hepatic clearance from flow, intrinsic clearance and binding; the effect compartment; paracetamol's availability ~75% and t½ 1.5–2.5 h, absorption set by gastric emptying); `richens1975` (abstract looked up 2026-12-23: the dose–level nomogram); `anderson2014` |
| Capillary pressures and fluid exchange | mean arterial ~90 mmHg → ~35 at the start of the capillaries → ~15 at their venous end (the blood page’s calf, lying: 34 → 14); plasma oncotic pressure ~25–28 mmHg, mostly albumin; steady filtration along most capillaries, returned as lymph (revised Starling principle) | standing adds ~80 mmHg to the calf’s arteries and veins alike; walking with working valves brings the ankle venous pressure to about a third of the standing value (blood page: 83 → 27 mmHg) | body, blood | `openstax-ap2e` 20.3 (looked up 2026-11-30: ~35 mmHg at the arterial end); `levick2010` (abstract looked up); `guyton14` ch. 16 |
| Oxygen delivery and the critical threshold | DO₂ ~1,000 mL/min at rest (CO 5 L/min × Hb 150 g/L × 1.34 mL/g × SaO₂ 0.98) against V̇O₂ ~250 mL/min, so extraction ~25% | as delivery falls, extraction rises to a critical point: in critically ill adults critical DO₂ is about 4 mL/kg/min, critical extraction ~0.6 and maximal extraction ~0.75, below which lactate rises (the shock page's model uses a higher clinical threshold, 694 mL/min at extraction 0.36, for uneven regional flow: #161) | body, lungs, exercise, shock (`const:SH.VO2`, `const:SH.ERMAX`) | `ronco1993` (abstract looked up 2026-12-23: critical DO₂ 3.8–4.5 mL/min/kg, critical extraction 0.59–0.61, maximal 0.74–0.80); `vincent2013`; `west11` ch. 6 |
| Thermoregulation: core, skin, skin blood flow, sweat | at rest (23 °C, 1 clo): core ~36.9 °C, mean skin ~33 °C, skin blood flow ~0.2–0.25 L/min, insensible skin water ~300–500 mL/day; the body’s run (~690 W for 60 min at 20 °C): core plateau ~38.2 °C, mean skin ~31 °C, skin flow ~1 L/min, sweat ~0.5 L/h; 2,426 kJ per litre of sweat evaporated. Heat balance (the skin page’s `thermo()`, which the body’s heat channels follow): at rest ~90 W made, lost as radiation ~44, convection ~30, evaporation from the skin ~8–11, breathing ~8 W; in the run evaporation ~360, convection ~200, radiation ~55, breathing ~70 W; asleep in bed skin ~34.5 °C, skin flow ~0.3 L/min | skin flow up to ~6–8 L/min in severe heat stress (levels off at ~38 °C core in exercise); sweat up to ~2–3 L/h acclimatised; exertional heat stroke ≥40 °C; hypothermia <35 °C (mild 32–35, moderate 28–32, severe <28) | body, skin | `guyton14` ch. 74; `rowell1993`; `charkoudian2003`; `gagge1971` |
| UV dose and vitamin D | UV index 1 = 25 mW/m² erythemally weighted, so 1 h at UVI 1 = 0.9 SED (100 J/m²); MED (SED) by skin type I ~2.5, II ~3, III ~4, IV ~5, V ~7, VI ~10; whole-body 1 MED ≈ 250 µg (10,000 IU) vitamin D₃, previtamin D₃ levels off within a fraction of an MED | UK: no useful synthesis October–March; SACN 2016's reference intake is 10 µg/day throughout the year, and the autumn-and-winter supplement is the public advice drawn from it; EFSA AI 15 µg/day | skin, bones | `diffey2002`; `holick1981`; `webb1988`; `sacn2016`; `phe2016` |
| Blood pressure over the years and its treatment | from 120/80 at 45: ~136/79 at 70, ~146/71 at 85 (systolic rises, diastolic falls after 50–60); hypertension ≥140/90 in the clinic, ≥135/85 at home (ESC 2024; 120–139/70–89 is "elevated", ESH 2023 calls 120–129/80–84 normal: #171); aortic pulse wave velocity ~7.2 m/s at 40–49, ~11 at 70 and over with normal pressure | per 10 mmHg lower systolic: stroke −27%, coronary disease −17%, heart failure −28%, renal failure not significant (#172); per 20 mmHg higher at 40–69, more than twice the stroke deaths; one standard-dose drug −9.1 mmHg from 154; salt −4.4 g/day: −5.4 mmHg in hypertension, −2.4 without; weight −1 mmHg per kg; endurance training −8 mmHg in hypertension; SPRINT compared <120 with <140 | hypertension (`const:HT`, `fn:run`), heart, blood, lifespan | `esc2024-htn`, `ettehad2016`, `lewington2002`, `franklin1997`, `he2013`, `neter2003`, `cornelissen2013`, `sprint2015` (looked up 2026-12-23); `rvasc2010`, `law2009` (full text looked up 2026-12-23) |
| Photoreceptors | ~92 million rods (78–107) and ~4.6 million cones (4.1–5.3) in each eye; peak foveal cone density ~199,000/mm² (100,000–324,000); rod-free zone ~0.35 mm | the older 120 and 6 million are Osterberg's (1935) counts | body, eyes | `curcio1990` (abstract looked up 2026-12-23) |
| Airway clearance and alveoli | tracheal mucus ~5–10 mm/min (measured mean 10.7 in young adults, 6.5 over 50), cilia ~10–15 beats a second; ~300–500 million alveoli (measured mean 480, range 274–790), ~70–100 m²; blood–gas barrier ~0.3–0.5 µm | switch from nose to nose-and-mouth breathing at ~35 L/min | body, lungs, throat | `morgan2004`, `niinimaa1980` (abstracts looked up 2026-12-23); `openstax-ap2e` 22.1 (looked up 2026-12-23: respiratory membrane ~0.5 µm); `west11` ch. 1, 7 |
| Pupil, eye pressure, accommodation | pupil ~2.5–3 mm in a daylit room (~200 cd/m²), ~7 mm in the dark (2–8 mm range), smaller with age; intraocular pressure ~17 mmHg (normal ~10–21) from aqueous ~2.5 µL/min, uveoscleral ~0.5, trabecular facility ~0.25 µL/min/mmHg, episcleral venous pressure ~9 mmHg; accommodation ~11 D at 25 (near point ~9 cm), Hofstetter mean 18.5 − 0.3 × age | pupil ~2.3 mm outdoors on the run, plus ~0.6 mm of sympathetic dilation; amplitude below the 5 D needed for comfortable reading at 40 cm by the mid-40s, ~0 by ~62 | body, eyes | `moon1944`; `brubaker1991`; `hofstetter1950` |
| Hearing and balance | thresholds 0 dB HL at ~25 (reference levels ~7 dB SPL at 1 kHz on TDH-39 phones); middle-ear pressure gain ~27 dB ideal (area ratio ~17 × lever ~1.3; ~20–25 dB measured near 1 kHz); cochlear amplifier ~40 dB at low levels; ~3,500 inner and ~12,000 outer hair cells; endocochlear potential ~+80 mV; vestibular afferents ~90 spikes/s at rest; cupula time constant ~6 s, VOR time constant ~15 s; VOR gain ~0.95–1 | BSA grades of the 0.5–4 kHz average: normal ≤20, mild 21–40, moderate 41–70, severe 71–95, profound >95 dB HL; UK/EU noise action values 80 and 85 dB(A) (8 h, 3 dB exchange rate), limit 87 dB(A) at the ear; stapedius reflex ~70–90 dB above threshold; head impulse gain <0.8 with catch-up saccades = canal loss | body, ears | `bsa2018`; `cnawr2005`; `iso7029`; `robles2001`; `goldberg1971`; `raphan1979` |
| Swallowing, voice and the upper airway in sleep | swallows ~1/min awake (~500–600 a day), a few an hour asleep; saliva ~0.3–0.4 mL/min unstimulated, ~1–2 chewing, ~0.05 asleep; oronasal switch ~35 L/min; a 5 mL water swallow: laryngeal vestibule closed ~0.15–0.75 s after onset, swallow apnoea ~0.75 s, UES open ~0.55 s, peristalsis ~3–4 cm/s, LES resting ~20 mmHg; f0 ~115 Hz men, ~210 women, ~260 children; phonation threshold ~3 cmH₂O, conversation ~7 cmH₂O | Chicago v4.0: IRP <15 mmHg, DCI 450–8,000 mmHg·s·cm, distal latency ≥4.5 s; Lyon 2.0 acid exposure <4% normal, >6% GORD; PAS 1 normal (2 common with age); AASM AHI 5–15 mild, 15–30 moderate, ≥30 severe (children 1, 5, 10); Pcrit < −8 cmH₂O normal, −8 to −4 snoring, −4 to 0 hypopnoeas, >0 apnoeas | throat, body | `yadlapati2021`; `gyawali2024`; `rosenbek1996`; `aasm3`; `gold1996`; `titze1994`; `peterson1952`; `niinimaa1980`; `lear1965`; `dawes1972` |
| Pituitary, thyroid and adrenal hormones | cortisol ~50 nmol/L at midnight, ~450 after waking, ~315 at 9 a.m. (the body view's `cortisol` keyframes × 480 + 15); ACTH ~5–50 ng/L with a peak around waking; TSH ~1.8 mU/L, free T4 ~15, free T3 ~5 pmol/L; T4 t½ ~7 days, T3 ~1 day, cortisol ~80 min, ACTH ~10 min; prolactin ~220 mU/L; IGF-1 ~20 nmol/L at 40; plasma adrenaline ~0.3–0.6 nmol/L at rest, ~2.4 in the run | UK-style reference ranges: TSH 0.27–4.2 mU/L, free T4 12–22, free T3 3.1–6.8 pmol/L; 9 a.m. cortisol <100 nmol/L low; 1 mg overnight dexamethasone <50 nmol/L; short Synacthen 30-min cortisol >~430–450 nmol/L (assay-dependent); stalk-effect prolactin usually <2,000 mU/L; GH nadir after 75 g glucose <~0.4 µg/L (sensitive assays); a steroid emergency card for ≥5 mg prednisolone for ≥4 weeks | glands, body | `endotext`; `nieman2008`; `bornstein2016`; `simpson2020`; `ross2016`; `jonklaas2014`; `melmed2020` |
| Reproductive (HPG) axis | LH pulses (one per GnRH pulse) every ~90 min in a woman on cycle day 8, ~2 h asleep; every ~2 h day and night in a man; LH ~5 and FSH ~5 IU/L, oestradiol ~250 pmol/L, progesterone ~1 nmol/L on day 8 of 28 (mid-follicular, dominant follicle ~10 mm); testosterone ~20 nmol/L at its 07:00–08:00 peak, ~22% lower in the evening (the body view's `testosterone` keyframes × 20), ~2% free. Through the cycle (`CYCLE`, day 1 = first day of the period): LH peak ~40 IU/L on day 13, ovulation day 14; oestradiol peak ~950 pmol/L on day 12; progesterone ~45 nmol/L on day 21; inhibin B ~85 ng/L early follicular and ~130 two days after the LH peak, < 20 luteal; inhibin A highest mid-luteal (~60); LH pulse interval 94 → 71 min through the follicular phase, 103 early luteal → 216 late luteal; lining ~4 mm after the period, ~10 near ovulation, ~13 mid-luteal; core temperature +0.35 °C and PaCO₂ −2.5 mmHg at full luteal progesterone (female only) | Adult reference: male testosterone ~10–30 nmol/L in the morning; female follicular progesterone < 3 nmol/L; FSH > 30 IU/L after the menopause. In the run: pelvic blood flow ~55% of rest at the peak (1 − 0.45 × muscle), testosterone up ~10% | body (`Physio.at()` HPG channels, `mod:Repro`, the reproductive topic's close-up and phase texts); reproductive (`const:CYCLE`, `const:TESTO_KF`, `const:MALE` — in a man LH ~4 and FSH ~3 IU/L, oestradiol ~90 pmol/L, inhibin B ~200 ng/L, an LH pulse every ~2 h — `const:T_REF` 8.6–29 nmol/L, `const:FEM_TESTO` ~1 nmol/L (0.3–1.7), the anatomy table and the phase and now texts; checked 2026-12-03) | `guyton14` ch. 81–82; `endotext` (Physiology of GnRH and gonadotropin secretion; The normal menstrual cycle); `filicori1986`; `groome1996`; `stricker2006`; `herbison2016`; `leproult2011`; `kraemer2005` |
| Testis and spermatogenesis | Testis 4–5 cm, 15–25 mL (20 in the model); ~6 mg testosterone a day; intratesticular testosterone 50–100× serum (~1,200 nmol/L in the model); ~150 million sperm a day (100–200); each sperm ~74 days in the making, then 2–11 days in the epididymis (6 m uncoiled), so the semen lags an insult by 2–3 months; seminal vesicles ~60–70% and prostate ~20–30% of the ejaculate; scrotal testis 2–4 °C below core | OpenStax gives ~64 days for spermatogenesis (Heller & Clermont's figure), 100–300 million sperm a day and an average of 12 days in the epididymis; the app follows Guyton's 74 days | reproductive (`const:MALE`, `const:ITT0`, the parts and now texts; the spermatogenesis model and the sperm section use the same values) | `guyton14` ch. 81; `openstax-ap2e` 27.1 (looked up 2026-12-03: 4–5 cm, 6–7 mg a day, 100–300 million a day, 6 m, 60%, 2–4 °C); `boron3` ch. 54; `endotext` |
| Semen reference limits and early pregnancy | WHO 2021 (6th ed.) lower reference limits (5th centiles of men whose partners conceived within a year): concentration 16 million/mL, total 39 million, progressive motility 30% (total 42%), normal forms 4%; implantation (first hCG) 8–10 days after ovulation in most successful pregnancies (6–12); the corpus luteum’s life ~14 days, rescued by hCG; the luteal–placental shift at 7–9 weeks | oligozoospermia below 16 million/mL; post-vasectomy clearance confirmed on a semen analysis (~8–16 weeks) | reproductive (`const:SP.whoConc`, `whoTotal`, `whoMot`, the low-count message and gloss, `const:CY.clLife`, the cycle notes and the pregnancy message) | `campbell2021` (abstract looked up 2026-12-03: 16 million/mL, 30% progressive); `wilcox1999` (abstract looked up 2026-12-03); `sharlip2012` (abstract looked up); `guyton14` ch. 81–83 |
| Spleen and red cell turnover | spleen ~11 cm long, ~150 g, ~5% of the cardiac output; >13 cm enlarged (the upper limit rises with height and is higher in men: 26% of 906 healthy men exceeded 12 cm, `chow2016`); ~500–600 lymph nodes; red cells live ~120 days, so ~2–2.5 million are replaced a second (25 × 10¹² ÷ 120 days); discocyte ~90 fL and ~140 µm²; ~1/3 of platelets pooled in a normal spleen (375 total, ~250 × 10⁹/L in the blood) | the spleen shrinks ~20–40% in maximal exercise or repeated apnoea (model ~25%); HbSS red cells live ~10–20 days, steady Hb ~60–90 g/L; hereditary spherocytosis ~1 in 2,000 in northern Europe | spleen (`const:V0`, `fn:dayAt`, parts texts; checked 2026-12-04), blood, body | `guyton14` ch. 33; `openstax-ap2e` 21.1 (looked up 2026-12-04: 500–600 nodes, spleen ~12 cm); `stewart2002`; `pivkin2016`; `kato2018`; `perrotta2008`; `chow2016` (looked up 2026-12-05: spleen length by height and sex) |
| Acid–base: normal values, buffering and compensation | pH 7.40 (7.35–7.45), HCO₃⁻ 24 mmol/L, PaCO₂ 40 mmHg; anion gap Na⁺ − (Cl⁻ + HCO₃⁻) ~12 mmol/L (8–16), falling ~2.5 per 10 g/L of albumin lost; ~70 mmol/day (~1 mmol/kg) of non-volatile acid excreted as ammonium and titratable acid; bicarbonate space ~0.5 L/kg; gastric juice K⁺ ~10 mmol/L | Respiratory acidosis: HCO₃⁻ +1 mmol/L per 10 mmHg acutely (non-bicarbonate buffers), +3.5–4 per 10 mmHg chronically over 3–5 days; respiratory alkalosis −2 acutely, −5 chronically (the lungs page); metabolic acidosis: PaCO₂ = 1.5 × HCO₃⁻ + 8 ± 2 (Winters) over 12–24 h; metabolic alkalosis: PaCO₂ up by at most ~0.7 mmHg per mmol/L of HCO₃⁻; a chloride-responsive alkalosis has a urine Cl⁻ below 20 mmol/L | homeostasis (`const:AB`), lungs, kidneys, pancreas | `guyton14`; `boron3` ch. 28; `west11` ch. 6; `albert1967` (Winters); `openstax-ap2e` 26.4, 26.5 (looked up 2026-12-21: lungs in minutes and kidneys in hours to days, pH 7.35–7.45, chloride loss raising bicarbonate reabsorption); `adrogue1982` (abstract looked up 2026-12-21: the spectrum from anion-gap to hyperchloraemic acidosis in ketoacidosis); `sterns1981` (abstract looked up 2026-12-21: acid–base shifts of potassium) |
| Acid–base in diabetic ketoacidosis | healthy: HCO₃⁻ ~24 mmol/L, PaCO₂ ~40 mmHg, pH 7.40 | the DKA case's patient (pancreas `t1dka`, kidneys `diabetes`, lungs `dka`): HCO₃⁻ ~11, PaCO₂ ~24–25 (Winters’ 1.5 × HCO₃⁻ + 8 ± 2), pH ~7.28; the lungs' chemoreflex reaches it from the bicarbonate alone | pancreas, kidneys, lungs | `albert1967`; `jbds-dka2023`; `west11` ch. 9 |

The Source column uses ids from [`fact-check/sources.json`](#sources). Fill in each row the first time the backlog reaches that quantity. Add rows as new pages bring new shared quantities (muscle blood flow, skin temperature, bone turnover and so on).

## Recording findings

- **Small, clear fixes** go straight in as commits, with a `Sources:` line in the message. Set the ledger row to `fixed` with `--by` and `--lookup` (with its link and excerpt) or `--memory`.
- **Larger or debatable fixes** become GitHub issues with the **`fact-check`** label. Set the ledger row to `issue #<n>`. Don't use the other labels: `report` is for reader reports and `question` is for the nightly build.
  - The issue gives the JSON key, the claim as written, the problem, the severity, the source (its id and full citation, with the locator, the link, whether it was looked up or recalled, and a short quote of the passage where the licence allows), and a suggested fix at each affected level.
  - It ends with the same context block as `.github/ISSUE_TEMPLATE/report.yml` (key, section, settings, `repro` link), so it can be traced the same way.
- **One-time setup**: create the `fact-check` label (Issues → Labels).

### After a fix
- Change all four reading levels together, and any model number, hero stat and glossary entry that says the same thing.
- The guide's text (rows on the body under `guide-paths`) is fixed in `organs/guide-paths.json`, then `node organs/sync-engine.mjs` copies it into every page. Don't edit it in a page.
- Pages open in Simple; to see a fix at every reading level in a browser, open the page with `?view=full`.
- Run `node organs/sync-engine.mjs --check` and the checks in `tests/`.
- Run `node fact-check/scan.mjs --update`, then set the fixed rows to `fixed` with their source: `--mark fixed --by <you> --lookup "<id>:<locator>" --url <link> --quote "…" --note "<old> → <new>"` (or `--memory <id>` if it wasn't opened).

## Status

One row per page or system, in order of exposure: the body view is what every reader sees first. ✅ means every ledger row is `ok`, `fixed`, `n/a` or filed, leaving aside the scenarios' *what to watch* lines, which have their own row (8w). Items is the ledger's row count at the last full check; `node fact-check/scan.mjs` gives today's, and `fact-check.html` shows the live per-section counts from `fact-check/status.js`.

Keep this table short: update a row's date and issues, and add a row when a new page or system lands. While a page is in progress, its items read `<checked> of <total>` and its name ends with `— next: <part>`. What a run checked, fixed and looked up goes in its commit message. The run-by-run notes kept here up to 2026-12-03 are in git: `git show a5d8d2e:FACTUAL_CHECK.md`.

| # | Page / part | Items | Last check | Open issues |
|---|---|---|---|---|
| 1 ✅ | `index.html` body view (phases, systems, journeys, hours, model numbers, the guided tours, the reference ranges for `data/vitals.json`) | 7,112 | 2026-12-28 | #33, #52, #54 |
| 1b ✅ | Immune & lymphatic system on the body | 177 | 2026-11-19 | #17 |
| 1c ✅ | Follow an infection on the body | 245 | 2026-11-19 | |
| 1d ✅ | Spleen & lymph nodes on the body | 44 | 2026-11-20 | #20 |
| 1e ✅ | Muscles & skeleton on the body | 188 | 2026-11-23 | #20 |
| 1f ✅ | Follow a step on the body | 136 | 2026-11-23 | |
| 1g ✅ | Skin on the body | 172 | 2026-11-25 | #20 |
| 1h ✅ | Follow the heat on the body | 135 | 2026-11-26 | #20 |
| 1i ✅ | Endocrine glands on the body | 48 | 2026-11-29 | #54 |
| 1j ✅ | Reproductive system on the body | 148 | 2026-11-30 | |
| 1k ✅ | The menstrual cycle on the body | 63 | 2026-11-30 | |
| 1l ✅ | Follow a cycle on the body | 92 | 2026-12-01 | |
| 2 ✅ | Heart | 1,500 | 2026-12-29 | #168 |
| 3 ✅ | Lungs | 991 | 2026-12-24 | #174 |
| 4 ✅ | Kidneys | 1,284 | 2026-12-26 | #21, #52 |
| 5 ✅ | Brain | 1,178 | 2026-12-25 | #178 |
| 6 ✅ | Stomach & gut | 1,533 | 2026-12-27 | |
| 7 ✅ | Liver | 1,059 | 2026-12-25 | |
| 8 ✅ | Pancreas | 1,055 | 2026-12-25 | |
| 8b ✅ | Muscles | 1,407 | 2026-12-30 | #63 |
| 8c ✅ | Bones | 1,080 | 2026-12-30 | |
| 8d ✅ | Prediction questions (all organ pages, `explore/questions.html`) | 1,053 | 2026-12-27 | #48, #178, #184 |
| 8e ✅ | Skin | 1,296 | 2027-01-01 | #197 |
| 8f ✅ | Eyes | 1,031 | 2026-12-25 | #48 |
| 8g ✅ | Ears | 1,062 | 2026-12-26 | |
| 8h ✅ | Throat | 1,013 | 2026-12-28 | |
| 8i ✅ | Endocrine glands | 1,255 | 2026-12-27 | #60 |
| 8j ✅ | Blood & vessels | 1,463 | 2026-12-27 | #61, #62 |
| 8k ✅ | Reproductive organs | 1,048 | 2026-12-27 | #70, #74, #184 |
| 8l ✅ | Spleen & lymph nodes | 1,226 | 2026-12-27 | #20 |
| 8m ✅ | Conditions carried across pages (the `carry` rows on 15 organ pages, and the engine) | 102 | 2026-12-08 | |
| 8n ✅ | Homeostasis loops (`explore/homeostasis.html`) | 2,539 | 2026-12-28 | #158 |
| 8o ✅ | Shock page (`explore/shock.html`) | 896 | 2026-12-23 | #161, #162, #175 |
| 8p ✅ | Altitude page (`explore/altitude.html`) | 457 | 2026-12-27 | #135, #156 |
| 8q ✅ | Fasting and feeding page (`explore/fasting.html`) | 585 | 2026-12-23 | #163, #164, #165 |
| 8r ✅ | Exercise page (`explore/exercise.html`) | 646 | 2026-12-22 | #63 |
| 8s ✅ | Pharmacology page (`explore/pharmacology.html`) | 666 | 2026-12-26 | #166 |
| 8t ✅ | Lifespan page (`explore/lifespan.html`) | 1,000 | 2026-12-27 | #169, #170 |
| 8u ✅ | High blood pressure page (`explore/hypertension.html`) | 536 | 2026-12-25 | #171, #172 |
| 8v ✅ | Obesity page (`explore/obesity.html`) | 685 | 2026-12-22 | |
| 8w ✅ | The *what to watch* line of every scenario (the `look` rows on the 26 organ and explore pages) | 339 | 2026-12-31 | |
| 8x ✅ | Go deeper notes of the Hands-on experiments (`experiments/`; the rest of their text is in `experiments/FACTS.md`) | 35 | 2026-12-31 | |
| 8y ✅ | Words of *War of the microbiome* (`lab/microbiome-words.js`; not on the gut page yet) | 65 | 2027-01-01 | |
| 10a ✅ | Shared organ engine (`engine`) | 6 | 2026-12-15 | |
| 10 ✅ | `README.md` (no ledger rows: re-read by hand when a row is added) | | 2026-11-24 | #20, #33 |

Ongoing work, counted by `--recheck-stats` and the logs in `fact-check/`:

| # | What | Total so far | Last run |
|---|---|---|---|
| 11 | [Random re-checks](#random-re-checks) (`rechecks.jsonl`) | 1,960 re-checked, 65 failed (3%). When the uniform sample is empty, runs draw with `--min-age 1`. | 2027-01-01 |
| 12 | [Independent verifications](#independent-verification) (`verifications.jsonl`) | 1,479 verified, 505 failed, 693 partial | 2027-01-01 |
| 15 | Blanket citations narrowed (`narrowed.jsonl`; `FACT_CHECK_PLAN.md` step 6). Next: the next sets by size from `--sources`. | 2,262 citations removed | 2027-01-01 |

## First steps

1. ✅ Write `fact-check/scan.mjs` and generate the first `fact-check/ledger.json`. Fill in the item counts above.
2. ✅ Create the `fact-check` label.
3. ✅ Add the "Facts checked" gate to the checklist in `IMPROVEMENTS.md`.
4. ✅ Fill in the consistency registry from the body view's `PHYSIO` keyframes, then start the backlog at row 1.
5. ✅ Add the source registry, `fact-check/sources.json`, seeded with the sources the consistency registry names.
6. ✅ Record `access` for each source in `sources.json` (`open`, `subscription`, `print` or `none`).
7. ✅ Give the 1,335 rows approved on 2026-11-17 their sources and `via`. No approved row lacks either now; `node fact-check/scan.mjs --sources --full` would list one that did.
