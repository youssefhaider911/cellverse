# CELLVERSE 3.0: Grade 10 Biology Learning Platform

An interactive, offline-capable biology platform covering **the cell cycle, mitosis, meiosis, Mendel and inheritance, and tomato DNA extraction**. Every page, button, game and lab in this build was exercised with automated browser tests (see *Verification*).

## Run it

1. Unzip.
2. Double-click **`index.html`** (works from `file://`; no server, build step or internet needed).
   Optional: `python3 -m http.server` in this folder and open http://localhost:8000.

Three.js and both fonts are bundled in `vendor/`, so the 3D cell and typography work offline. If a browser has no WebGL, the Cell Explorer automatically switches to an interactive 2D diagram.

## What is in it

| Section | What you can do |
|---|---|
| **Dashboard** | Level/XP ring, streak, learning path, daily question, achievement preview |
| **Study Guide** | Six chapters from your guide. Each has check questions: write an answer, reveal the model answer, mark complete (+30 XP) |
| **Cell Explorer** | 3D cell (rotate, zoom, click organelles, touch pinch). “Find it” game. Inspect 8 structures to finish the lesson |
| **Cell Cycle** | Clickable ring with checkpoints, DNA-replication demo, chromosome/chromatid counter |
| **Mitosis / Meiosis** | Scrubbable canvas simulations with live chromosome/chromatid counts |
| **Chromosome Studio** | **Drag chromosomes through every stage** of mitosis (6 stages) and meiosis (8 stages), including tetrads and crossing over, independent assortment, cohesin release and cytokinesis. Wrong moves are rejected with an explanation. Plus the **Stage Sorter** |
| **Mendel & Inheritance** | Full 8-part lesson (Mendel, 7 traits, controlled pollination, P/F1/F2 experiment, vocabulary, laws with a gamete simulator, co-dominance/polygenic/environment) and **7 genetics challenges** (+5 expert ones in the Store) |
| **Punnett Lab** | Random monohybrid and dihybrid problems: choose gametes, **drag genotype tokens into the square**, read ratios. Test-cross detective and an Explorer mode |
| **Virtual Labs** | **Pea Cross Lab** (remove anthers, brush pollen with drag-and-drop, bag the flower; mistakes contaminate F1; F2 sample-size experiment) and **Mitotic Index Lab** (classify 60 cells, calculate the index) |
| **Tomato DNA Lab** | Safety quiz gate → equipment selection (required, optional, sub-optimal and hazardous items) → **Mash, Lyse, Filter, Precipitate** with controls, animated observations, mistakes with consequences, troubleshooting report, spooling, reflection questions |
| **Greenhouse Mystery** | 6-chapter story using every lesson: drag scenes, test cross, Punnett reasoning, DNA procedure, Insight (lives) system, case journal, S/A/B rank |
| **Flashcards** | 70 cards in 6 decks, flip animation, Leitner boxes (spaced repetition), keyboard shortcuts, searchable glossary |
| **Quiz** | 194 distinct questions with explanations, 7 topics + mixed, practice or ⚡ speed round, 50/50 hints, review/retry missed, history |
| **Video Lessons** | The 4 bundled MP4s with stage-jump buttons, key points and a check question each |
| **Progress, XP, Store** | 22 achievements, level system, per-topic mastery, export/import/reset. Store items all do something (see below) |

### XP, levels and the Store
- XP is awarded for lessons, stages, labs, quiz answers (first time each), flashcards learned, daily question and more. Most awards are **one-time per item** so XP cannot be farmed.
- **Level is based on lifetime XP earned**, so spending XP in the Store never lowers your level.
- Store items: 3 colour themes (change the whole app), 2 cell skins (change the 3D and 2D cell), 3 profile titles, hint packs (consumed by quiz 50/50 and Punnett “reveal a box”), and **Expert Genetics Challenges** (unlocks 5 extra problems).

## What I found broken in v2 and what changed

- **Architecture:** v2 was one 87 KB HTML file plus two patch scripts (`interactive.js`, `extras.js`) that overrode each other's functions (the quiz home was redefined three times) and used click-capture hacks. Rebuilt as a clean modular app (`css/`, `js/`), one file per feature area.
- **Offline failure:** Three.js and fonts loaded from CDNs, so the 3D cell and typography broke without internet. Now bundled.
- **Games were not real:** drag games used HTML5 drag-and-drop (no touch support) and mostly checked ordering. Replaced with a pointer-based engine (mouse, touch, **and keyboard**) with biology-aware rules.
- **XP/store:** spending XP lowered your level, and some store items (e.g. the Advanced Lab Challenge, Glowing Cell Skin) had no implemented effect I could find. All items now work and are tested.
- **Quiz bank:** v2 advertised 300 questions, but its cell-cycle/mitosis/meiosis/mixed section was about 40 facts expanded by templated re-wording. The new bank has **194 distinct questions**: 136 valid v2 questions kept (duplicates and one mismatched question removed) plus 58 new ones.
- **Study guide:** the duplicate “Chapter 4” heading is fixed (chapters now run 1–6).
- **Bugs found and fixed during this build's own testing:** pieces jumping to the corner during the wrong-move animation, overlapping chromatids that could not be grabbed, page event listeners leaking between pages, a stale video handler throwing errors after switching videos.

## Content and source of truth
No separate study-guide file was uploaded, so I treated the study-guide text **inside your v2 project** as the source of truth. Chapter text (`js/content.js`) keeps its wording and facts: cell cycle, mitosis, meiosis, Mendel (30,000 plants, 1866, seven traits, PP × pp, 3:1, test cross, 9:3:3:1, co-dominance, polygenic) and the tomato DNA procedure (soap + salt, 10-minute rest, ice-cold alcohol ≥ 90%, slow pour, no stirring, 50–60 °C bath optional, not pure DNA, safety). **If your actual guide differs, edit `js/content.js` and `js/questions.js`.**
Notes: the organelle content in Cell Explorer is supporting material not in the guide (labelled as such). Cell-cycle ring segment sizes are illustrative (labelled). The meiosis video skips telophase I and prophase II to stay short (noted in-app). Video files are unchanged from v2.

## Verification
Automated tests (Playwright + headless Chromium, desktop 1280 px and phone 390 px) that I ran on this build:
- Mitosis Studio and Meiosis Studio played end to end with real mouse drags, including deliberately wrong drops (rejected with the right message) and final XP/flags.
- Punnett Lab: monohybrid, dihybrid solved fully (gametes → square → ratios), real token drag, test-cross and Explorer modes.
- DNA Lab: a careless run (score 4%, cloudy, no threads) and a careful run (100%, white threads); safety gate; hazardous item blocks start.
- Pea Cross Lab (including contamination) and Mitotic Index Lab completed; Story played start to finish; quiz, speed round, hints, flashcards, study chapters, store purchases and equips, 3D cell, all simulations, all four videos (load, duration, seek).
- A random “click every enabled button” sweep over all 18 pages at both sizes: **0 JavaScript errors, no horizontal overflow.**

**Not tested:** Safari, Firefox, or physical touch devices (the code uses standard pointer events and should work), and screen-reader behaviour beyond keyboard operation and ARIA labels.

## Data and privacy
Progress is saved in your browser (`localStorage`), nothing is sent anywhere. v2 XP carries over; other v2 progress could not be mapped and starts fresh. Export/Import/Reset are on the Progress page.

## Folder layout
`index.html` · `css/styles.css` · `js/` (`core` engine, `content` study guide, `questions` bank, `pages-core`, `study-tools`, `cell-sims`, `dragboard` engine, `studio`, `genetics`, `labs`, `dnalab`, `story`) · `videos/` · `assets/` (posters) · `vendor/` (Three.js r128, Outfit and Inter fonts)

## Credits
Three.js (MIT). Outfit and Inter fonts (SIL Open Font License) via Fontsource.
