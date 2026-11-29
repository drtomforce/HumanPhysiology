# Look-up suggestions: local copies and subscription sources

Suggestions written on 2026-11-29. Nothing here has been acted on yet.

## Context

The fact-check counts a citation as a look-up only if the source was opened in the session and has a link and a verbatim quote. Subscription textbooks can only be cited from memory, so most rows stay at `memory`. About 8,300 of those citations are to Guyton and about 6,000 to Boron (FACT_CHECK_PLAN.md, `improving-lookups.md`).

The owner now has:
- `local-sources/Guyton-and-Hall-Textbook-of-Medical-Physiology.pdf`, which is git-ignored. It is the **12th edition** (2011, ISBN 978-1-4160-4574-8, 1,113 PDF pages). The ledger cites `guyton14`.
- an institutional login (ClinicalKey, AccessMedicine, journals) and paywalled papers, and maybe more local PDFs or EPUBs later.

Decisions made:
- The PDF gets its own id, `guyton12`.
- Local look-ups are recorded with a page locator and a quote, but no URL. The script checks the quote against the PDF.
- Look-ups are done by local Claude sessions on this machine. The cloud nightly can't see `local-sources/` and keeps skipping these look-ups.

Current blocks in `fact-check/scan.mjs`:
- `--lookup` refuses access `print` and `none` (around line 125).
- Each `--lookup` needs a `--url` (line 130).
- `FACTUAL_CHECK.md#links` bans links to local files.

## Plan

### 1. Register local copies in `fact-check/sources.json`
- Add `"guyton12": {"kind":"textbook","access":"local","cite":"Hall JE. Guyton and Hall Textbook of Medical Physiology. 12th ed. Philadelphia: Saunders Elsevier; 2011.","local":"Guyton-and-Hall-Textbook-of-Medical-Physiology.pdf"}`.
- Add a new access value, **`local`**: the owner has a copy on their own machine and there is no public link. Verifiers need the same copy.
- Add an optional **`local`** field on any source: a filename in `local-sources/`. A `subscription` source can carry one too, for example a paywalled paper's PDF. Its look-up still cites the DOI or ClinicalKey URL, and the quote is checked against the local file.
- Edit with `openSources()` from `fact-check/sources-file.mjs` so the diff only touches these lines.

### 2. New `fact-check/local.mjs`: read a local copy (modelled on `fetch.mjs`)
- `node fact-check/local.mjs <id> --search "<words>"`: lists the pages that match, with printed page number, chapter and context.
- `node fact-check/local.mjs <id> --page <printed p.>`: prints that page's text.
- `node fact-check/local.mjs <id> --find "<excerpt>" [--page <p>]`: says whether the excerpt is there, exactly or only loosely. On a hit it prints `--lookup "guyton12:ch. N, p. X" --quote "…"`, plus `--url` when the source is `subscription` and has a link pattern.
- Text extraction: `pdftotext -layout` once per page. Results are cached as JSON in `fact-check/cache/local-<id>.json`, which is already git-ignored. Book text is never committed.
- Printed page numbers come from each PDF page's running header or footer, with an offset as fallback, so locators cite the book's pages and not the PDF's. Chapter numbers come from the "CHAPTER N" headings.
- Reuse `locate()` and `decode()` from `fact-check/epmc.mjs` for exact and loose matching. The `local-sources/` path is fixed relative to the repo root.
- EPUB support (unzip, then strip the XHTML) goes in the same module behind the same unit interface. Do it when the first EPUB arrives.

### 3. `fact-check/scan.mjs`: accept and check local look-ups
- Access `local`: `--lookup` needs no `--url` (pass `--url -`, or leave it out so the counts still pair up). The locator must name a page (`p. N`).
- On `--mark`, when the cited source has a `local` file:
  - Run the quote check against the local text, with the same refusals as `checkQuote` and `checkPageQuote`: not found, loose match, wrong page.
  - If the file isn't on this machine, refuse a `local`-access look-up with "only a session with the local copy can record this".
  - Store `local: true` on the citation.
- `--check-links` and `--check-quotes` skip URL checks for `local` citations. `--check-quotes` re-checks their quotes when the file is present.
- `--verify-sample` leaves out `local` citations unless `--local` is given **and** the file is present, so the cloud verifier never draws one. `--sources` stops listing them under "Look-ups with no link".
- `via` derivation doesn't change: a `local` look-up counts as a look-up.

### 4. Subscription sources through the owner's browser
- A local session can read ClinicalKey, AccessMedicine and journal pages while logged in, using the Claude in Chrome extension (the `anthropic-skills:chrome-browser` skill). The rules already allow this as a look-up: a chapter URL with the page in the locator, and `access: subscription`.
- Nothing is built for this. The link check already accepts 401 and 403 responses.
- Document the workflow in FACTUAL_CHECK.md:
  - open the passage in Chrome;
  - copy the quote from the page text the tool returned;
  - cite the platform's chapter URL, never a tokenised or session URL.
- Paywalled papers: save the PDF to `local-sources/`, add `local` to the source, and use `local.mjs --find`. The cited link stays the DOI or Europe PMC link.

### 5. Docs
- `FACTUAL_CHECK.md`, under Sources: define access `local` and the `local` field.
- `FACTUAL_CHECK.md`, under Links: add an exception for `local`, with the locator and quote instead of a link.
- `FACTUAL_CHECK.md`, under Independent verification: local citations are verified only by a fresh local session with the same copy.
- `FACTUAL_CHECK.md`, under Open sources: cover the Chrome workflow.
- `FACTUAL_CHECK.md`: note on editions. Cite `guyton12` only for what the 12th edition says. Drop `guyton14` from a row only when the claim is settled physiology that is unlikely to have changed, or keep it as memory (the row becomes `partial`). For clinical thresholds, still prefer the guideline.
- `fact-check/improving-lookups.md` and `FACT_CHECK_PLAN.md`: add a "local session" batch recipe. List high-value rows with `node fact-check/scan.mjs --via memory --cites guyton14 --list --all`, starting with the registry values, the clinical thresholds and the model-code rows. Look up each section once with `local.mjs`, and mark related rows together with `--prefix` (only rows the quote supports).
- `fact-check.html` and `status.js`: show `local` in the access column and legend, wherever access values are listed.

### 6. Tests
- Add cases to `tests/factcheck-check.mjs`, using a fixture page cache written into a temp copy of `fact-check/cache/`. The tests don't need poppler or the real PDF. They cover:
  - a `--lookup` without a URL accepted for `local`;
  - a missing quote refused;
  - a missing file refused;
  - `--verify-sample` excluding local citations.
- Add a small `local.mjs` test for page-number detection on fixture text.

## Verification
1. Run `node fact-check/local.mjs guyton12 --search "cardiac output"`. Check that it lists real pages and that the printed page numbers match the book.
2. Pick one approved `guyton14` heart row. Run `local.mjs --find` with a sentence from that page, then `scan.mjs --mark ok --lookup … --quote …` with the printed flags. The row becomes `lookup` or `partial`.
3. Mark again with a changed quote. The mark is refused.
4. Temporarily rename the PDF and mark again. The mark is refused with the "local copy" message.
5. Run `--verify-sample 10`. It never shows the local citation. With `--local`, it can.
6. Run `node tests/factcheck-check.mjs` and the other factcheck tests. All pass.
7. Run `git status`. Nothing from `local-sources/` or `fact-check/cache/` is staged.
