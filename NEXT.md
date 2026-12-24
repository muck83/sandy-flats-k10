# What's next (keep this file up to date at the end of every session)

**Last updated:** 8 December 2026.

## Done
- **Practice for every standard, Grades 2 to 10 (24 December 2026):** 117 new practice topics (over 1,000 skills) for Grades 4 to 10, on top of the Grade 2-3 and flagship practice. Each has typed or choice answers, figures, worked steps, a worked example and a mixed review. Their lessons are still to build. `node g23/tools/coverage.js` checks 290 standards. Students choose skills on a page for each grade (`g23-practice.html?grade=8`).
- **Practice Desk (24 December 2026):** `g23-desk.html`, the teacher's page for practice, organised by job, with a "Find your way" page for teachers used to another practice site. Also new: quizzes, a level check in five areas, skill codes and links, saved skill sets, a question log with students' answers, awards and a printable certificate.
- **Practice-only assignments (8 December 2026):** a teacher can assign one or more practice skills with no lesson, with a target score from 70 to 100 (default 80, remembered). Assign from the Curriculum list ("Assign practice"), from a gear's panel, or per skill. Students see a "Practice goal" card on their home page with each skill's score against the target; in Practice to 100 the bar shows the target line, and reaching it is marked once (`S.goalMark`) so a later drop doesn't undo it. The class page shows an "Assigned practice" table (✓ reached, current score, ⚠ stuck) with Remove. Storage: `pasg` and `pgoal.*` in `g23/store.js`.
- **New theme "drafting workshop" (8 December 2026):** blueprint blue (`--nav #1B3A8C`, sidebar `#10245C` with a faint drafting grid), brass (`--brass #C8962E`) and teal mastery (`#13806B`) on white; cool neutrals replace the beige ones. Space Grotesk for page titles, Inter for the teacher pages; lesson screens keep Nunito Sans so layouts don't move. Brand renamed "Sandy Flats Maths" (Grades 2–10) with a ⚙ logo. Manipulative colours (VISUALS meaning colours) are unchanged.
- **Grades 2–3:** all 46 lesson modules on the curriculum map, and Practice to 100 with whiteboards for every one of them (46 modules, about 600 skills in all; batches A–F of the ten-hour run below).
- **New Grade 4–5 modules (batch G),** each with a research section, lesson, Practice to 100 and whiteboards:
  - `g4-mult` multi-digit multiplication (new area-model tool `pvarea`)
  - `g4-divide` division with remainders (`pvarea` division mode)
  - `g4-place-value` place value to a million (blocks, disks, `vline` with commas)
  - `g5-decimals` decimal place value, comparing and rounding (new decimal grid `decgrid`)
  - `g5-volume` volume with unit cubes (new box builder `cubes`)
  - `g5-frac-mult` multiplying fractions (new folded-square tool `fmult`)
  - `g4-angles` measuring angles (new `protractor`)
  - `g4-frac-add` adding fractions and mixed numbers (`funit` decompose mode)
  - `g5-dec-add` adding and subtracting decimals (`decgrid` add and subtract modes)
  - `g5-coord` the coordinate plane (`cgrid` point mode)
  - `g5-frac-div` fractions as division and unit-fraction division (new sharing tool `fshare`: share, unit and how-many modes; ÷ beside the stacked result)
  - `g5-dec-mult` multiplying and dividing decimals (`decgrid` shift, times, area, share and measure modes)
  - `g5-convert` converting measurements, metric and time (`dnl` units option)
  - `g5-lineplots` line plots with fractions in eighths (`graphs` stacked fraction labels, `marks: 0.125`)
  - `g6-frac-div` dividing fractions by fractions (`fshare` measure and per modes)
- **Grades 4–10:** one flagship each, with practice and whiteboards. Each has its own manipulative (overview in `curriculum/k10/README.md`).
  - G4: equivalent and comparing fractions (fsplit)
  - G5: adding and subtracting fractions (funit)
  - G6: ratios (dnl)
  - G7: integers (counters)
  - G8: slope (cgrid)
  - G9: linear equations (algtiles)
  - G10: right-triangle trigonometry (rtri)
- **Grade 10 Integrated Math, rational functions:** all three modules, each with practice and whiteboards:
  - graphs (`g10-rat-graphs`, ratgraph): zoom table, a/h/k sliders, holes;
  - expressions (`g10-rat-expr`, ratexpr): factor chips that refuse to cancel terms, common-denominator builder;
  - equations (`g10-rat-eq`, rateq): LCD solver with a pinned excluded-values banner, intersection graph, rate bars.
- **Separation:** the platform has its own repository (`muck83/sandy-flats-k10`, moved out of `sandy-flats-arcade` on 8 Dec 2026, history kept). Old links under `muck83.github.io/sandy-flats-arcade/` (`g23*.html` and `k10/…`) forward here.
- **Teacher dashboard:** a practice grid per module, demo classes DEMO2 to DEMO10, and help on request ("Show me a picture").
- **Concept gears (the Mastery Engine, plan in `curriculum/k10/MASTERY-ENGINE.md`):** the Curriculum tab is now a gear map. Each grade is a machine, each strand an assembly of real meshing gears in research order, each concept a gear whose teeth are its practice skills and whose hub is lesson understanding. It shows progress for a class or a student. The old list is "Search and assign" (now every grade). Gear figure `g23/gear.js`, checked by `g23/tools/validate-gears.js`; concept links and order in `curriculum/k10/progressions.js` (from the CCSS Progressions documents; page numbers still to check).
- **All grades view** (`g23-teach.html#library`): every grade, its concepts (lessons) by strand, and each concept's practice skills, with teacher previews (`g23.html?guest=1`, `g23-practice.html?preview=1`). It also shows:
  - the planned concepts for Grades 4–10, greyed out, from `curriculum/k10/planned.js` (a CCSS draft until the Phase 0 maps exist; delete a line when that concept is built);
  - the "In progress" and "Backlog" sections of this file, read live. Keep those two headings so the view can find them.
- **Spaced review in Practice to 100** (`g23/review.js`), from the Grade 8 warm-up's design:
  - a skill joins review at 70; it comes back after 1, 3, 7, 14 and 30 days, and a miss brings it back tomorrow;
  - a daily quick review of up to 2 questions (`g23-practice.html?review=1`), shown on the home card and skill lists;
  - credit for prerequisites;
  - the stuck rule: 8 answers without a new high under 70 offers the weakest earlier skill and puts ⚠ on the teacher grid.
  - Tested by `g23/tools/validate-review.js`.
- **Double-click guard,** so a double-click can't answer the next question.
- **Checks:** `g23/tools/check-all.sh` (with time limits per step). All 71 lessons and about 700 practice skills pass.

## In progress
- **Shared storage is now the main limit.** Practice, quizzes, level checks and "Now" live in one browser, so a teacher sees only students who used the same device. A class pilot needs accounts and a server.
- The level check is an estimate and has not been compared with any other test.
- The new topics are checked by script and by eye on contact sheets, not yet by a second teacher.
- There is no Kindergarten or Grade 1.
- The research sections written in this run (Grade 4 place value, multiplication, division; Grade 5 decimals, volume, multiplying fractions) cite sources from general knowledge; confirm the citations before quoting them. The Arabic terms on the new notes screens need a native speaker's check (g5-frac-div adds المقسوم, المقسوم عليه, ناتج القسمة).
- Draft pull request: https://github.com/muck83/sandy-flats-arcade/pull/52 (mark it ready after the label checker finishes and a final `check-all.sh walk` passes; merge only with the teacher's OK).

## Backlog, in order
0. **Mastery Engine, next steps** (see `curriculum/k10/MASTERY-ENGINE.md`): the student's gear in Practice to 100 and the "tooth fitted" moment; the student workshop; then the Grade 8 robot pilot. Teacher decision needed: update the `after` lists in `g23/catalog.js` where the research disagrees (listed in that file).
1. **The rest of the warm-up's ideas** (spaced review is done): check assumed skills (one question confirms a prerequisite the first time it comes up); a growth view per strand; looking back at earlier notes; stretch problems right after 100.
2. **Lesson ↔ practice links:** the four decisions in `curriculum/grade2-3/PRACTICE-LINKS.md` are waiting on the teacher. My suggestions:
   - practice counts as *retained* evidence only;
   - practice can be assigned with a target score;
   - students see recommendations;
   - no locks.
3. ~~Phase 1 of `curriculum/k10/BUILDOUT-PLAN.md`~~: done (Practice to 100 for every Grade 2–3 lesson).
4. **Phase 0 for Grades 4–10:** replace the draft list in `curriculum/k10/planned.js` with curriculum maps per grade (CCSS plus the AISR pacing guides; ask the teacher which Integrated Math sequence they use), then research sections per strand.
5. **Phases 2–4:** full Grades 4–5, then 6–8, then Integrated Math I–II, built strand by strand with the new tools listed in the plan.
6. **Finish:**
   - real-device and VoiceOver passes;
   - a shared-storage pilot.

## Ten-hour autonomous run (started 5 December 2026)
The teacher asked for about ten hours of work without them. **Order:** Grade 2–3 practice first, strand by strand, so each batch shares manipulatives. Then new modules if there is time. Each batch is 7 helpers working from `curriculum/k10/PRACTICE-BRIEF.md`. The lead reviews each report (validator, browser spot check, screenshots), commits, and keeps this list current.

| Batch | Modules | Status |
|---|---|---|
| A: place value and facts | pv-forms, pv-compare, pv-skip, pv-plus10, pv-odd-even, pv-round, as-facts20 | done |
| B: adding, subtracting, money | as-many, as-models1000, as-algorithm, as-equal, as-stories, me-money, me-financial | done |
| C: multiplication and division 1 | md-groups, md-share, md-related, md-properties, md-facts, md-tens, md-stories | done |
| D: multiplication 2, fractions 1 | md-twostep, md-patterns, md-area-model, fr-shares, fr-unit, fr-line, fr-equiv | done |
| E: fractions 2, measurement | fr-compare, mass-volume, me-temperature, me-length, me-length-stories, me-time, me-elapsed | done |
| F: data and geometry | da-graphs, da-lineplots, ge-shapes, ge-lines-angles, ge-area-tiles, ge-area-multiply, ge-perimeter | done |
| G: new modules | `g4-mult`, `g4-place-value`, `g4-divide`, `g5-decimals`, `g5-volume`, `g5-frac-mult`; then `g4-angles`, `g5-coord`, `g5-dec-add`, `g4-frac-add` | done |

Between batches the lead also does:
- one pull request per two batches, left open for the teacher to merge;
- a full `check-all.sh walk` before each pull request.

## Figure labels
- **Visual standard (7 December 2026):** `VISUALS.md` adapts the visualization design brief (sizes, colour meanings, accessibility, checklist). `g23/viz.js` is loaded last on every page: a careful 12 px text floor, axis numbers hidden under data labels, and text alternatives for unlabelled SVGs. `label-check.js --min=12` checks the brief's 12 px floor at every size. On 18 modules findings went from 1,014 to 479, then to 338 on 8 December (growth up to 2×, every other axis number on crowded axes, grid numbers drawn above lines). What is left is mostly figures squeezed on phone miss screens (see `VISUALS.md` §6).
- `g23/tools/label-check.js` checks every practice skill's figures (rules A overlap, B on a line, C outside, D too small on a phone, E floating). Run it with `sh g23/tools/check-all.sh labels` (slow, report only for now).
- Round 1 cut findings from 1058 to 559 (A, B, C, E: 699 to 208). Round 2 cut A, B, C, E to about 22 across all 66 modules (counts move by 1–3 between runs, since questions are random).
- Left: g4-mult g4m-mistake cross-outs (deliberate; rule B could exempt a line struck over text drawn before it); `figLine` in `practice.js` puts the landing number on the hop arc in sub-1000 and me-temperature (lift it or give it a halo); rule A compares the upright boxes of rotated street names in ge-lines-angles, so 45° names can look like overlaps; about 1–2 small ones each in da-graphs, mass-volume, g8-slope, g10-rat-graphs, ge-shapes, md-area-model, g10-rat-eq, g4-angles.
- Rule D is mostly figures squeezed small on phone miss screens: a layout decision for the teacher (show the figure first, or let it be taller).

## Small fixes noted by helpers (lead's files)
- Not yet stacked: small inline `c/x` inside the rat-expr complex-fraction whiteboard, ratgraph SVG legend labels, the trig choice "θ = 1 ÷ cos(0.35)". Division signs (decided 7 Dec 2026, following Common Core and Illustrative Mathematics): ÷ stays for the act of dividing in Grades 3–6 (56 ÷ 8, 12 ÷ 4, (2/3) ÷ (3/4)); an answer that is a fraction is stacked (4 ÷ 12 = 1/3 kg per riyal, not 0.33); the fraction bar replaces ÷ from algebra (Grade 7 on).
- `ruler.js` only marks halves and quarters; g5-lineplots draws its own eighths ruler. Adding `marks: 0.125` to `ruler.js` would let both share it.
- Whiteboard pen animation turns dashed outlines solid (g6-frac-div's partial group).
- `G23Fig.jug`: the top label ("10 L") is clipped by `.jug-body{overflow:hidden}` in `g23.css`. mass-volume practice works around it inline; check the lesson's jug before changing the CSS.
- `G23Fig.scale` has no unit option (it always says kilograms); mass-volume swaps the caption for grams.
- Whiteboard text is small on phones (worst in "Who is right?" boards).
- `G23Fig.fline` draws its own cream panel, which looks like a double frame inside practice figures.
- The `slip` tag (an answer one or ten away) is used by many practice kits but is not in the lessons' misconception lists.

## Gap found by the division audit
- No Grade 5 module teaches fractions as division (5.NF.3: 7 ÷ 3 = 7/3, sharing 50 kg among 9 people) or dividing unit fractions by whole numbers and back (5.NF.7). Candidate module `g5-frac-div`: equal-sharing pictures that show ÷ and the stacked fraction side by side.

## Open questions for the teacher
- Which Integrated Math textbook or sequence for Grades 9–10?
- Strand-by-strand or grade-by-grade build order (strand-by-strand recommended)?
- The four lesson↔practice decisions.
- The pilot: which classes, and when real accounts are needed.

## Helper prompt: Practice to 100 for an existing Grade 2–3 lesson
> Repo /home/user/sandy-flats-k10 (the K–10 platform). Build Practice to 100 for the existing module `<id>` (read `g23/modules/<id>.js` for its claims and misconception tags). Follow `curriculum/k10/FLAGSHIP-BRIEF.md`, practice sections only, and copy the pattern of `g23/practice/sub-2d/`.
>
> Steps:
> 1. Add 6–12 skills plus a mixed review to `G23_PRACTICE` in `g23/catalog.js`, using the Edit tool, under a new marker for this module.
> 2. Only create files in `g23/practice/<id>/`. No commits.
>
> Verify:
> - `node g23/tools/validate-practice.js <id> 1500` passes;
> - a browser run of every skill at 1366x768 and 390x844 (via `g23/tools/serve.js`) shows no errors and no scrolling.
>
> Report the skills, levels, tags and whiteboards.

## Helper prompt: a new lesson module (Grades 4–10)
> Build `<id>` ("<title>", <standards>): the lesson, Practice to 100 and whiteboards. Follow `curriculum/k10/FLAGSHIP-BRIEF.md` exactly, plus the research section for this topic (write one first if it is missing). The catalog entry: add a `G23_BUILT` line and a practice marker (the lead does this first). Pick a demo class and student ids for the grade, a port, and a scratch folder.
