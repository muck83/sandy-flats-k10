# The Mastery Engine: concept gears

The teacher's design brief, *The Mathematics Mastery Engine* (21 pages, December 2026; not in the repository), turns the
curriculum into a machine. This file maps the brief onto this platform and records what is built and what comes next.

> Practice builds the teeth. Understanding powers the gears.

## The model
| Machine | Platform | Data |
|---|---|---|
| Tooth | one Practice to 100 skill | `G23_PRACTICE` (module, order), score from `G23Store.practice` |
| Gear | one concept (lesson module) | `G23_BUILT`, or a planned line in `planned.js` |
| Hub | understanding shown in the lesson | `G23Evidence.compute` category |
| Meshing gears | concepts taught one after the other | `order` and `links` in `progressions.js` |
| Assembly | one strand in one grade | `strand` |
| Machine | one grade | `grade` |

Practice and understanding stay separate: a score of 100 fills a tooth, never the hub (brief section 20).

| Hub level (brief §4) | Evidence category |
|---|---|
| Not assessed | not started |
| Emerging (dashed outline, quarter fill) | developing, insufficient evidence |
| Developing (half fill) | developing, or foundational gaps |
| Secure (full fill, bold outline) | secure |
| Transfer (full fill, double ring) | secure and retained |

Gear states (brief §5), from `G23Gear.state`:
- **Not started:** no tooth filled and no hub evidence.
- **Constructing:** some teeth filled, or the hub has started.
- **Practice complete:** every tooth is at 100 but the hub is not secure yet.
- **Operational:** the hub is secure, with some teeth still unfinished.
- **Fully mastered:** the hub is secure and every tooth is at 100.

## How the gears fit together (`g23/gear.js`)
Real gear geometry, so the gears mesh without connecting lines:
- **One tooth size.** Every gear has the same module m (12 px), so any two gears mesh.
- **Size from skills.** The pitch radius is m·N/2, so a concept with more skills is a bigger gear. Its size shows how much content it has, not how important it is (brief §19).
- **Stub teeth.** The teeth follow the stub-tooth proportions used for gears with few teeth: addendum 0.7 m, dedendum 0.9 m, a broad root and backlash. Every gear has at least 8 teeth.
- **Meshing.** Two neighbours sit R1 + R2 apart. The second is turned so its teeth fall into the first gear's gaps.
- **Turning.** When the machine turns, each gear's speed is proportional to 1/N and neighbours turn opposite ways.
- **Layout.** A strand's gears form one chain in teaching order, snaking across the width. A gear that would touch any gear other than its neighbours is moved; if it is boxed in, it starts a new row.
- **Check.** `node g23/tools/validate-gears.js` (part of `check-all.sh`) runs 6,720 meshing pairs through a full turn. It confirms no overlaps, real meshing and chains that stay inside their width.
- **Test page.** `g23/dev/gear-test.html`.

## Which gears mesh (`curriculum/k10/progressions.js`)
**Sources.** The concept connections and teaching order come from:
- the Common Core Standards Writing Team's Progressions documents;
- the CCSS text;
- the IES fractions practice guide (Siegler et al. 2010);
- Confrey et al. (2009) on equipartitioning;
- Clements and Sarama's learning trajectories.

**Contents.** 301 links, typed as prerequisite, cross-grade, related, extension or application (brief §15). Each has a reason and its source.

**Not yet verified.** The source documents could not be opened from the build session. Each source was confirmed to exist, but sections are named from knowledge, with no page numbers. Check them before quoting.

**The research disagrees with some `after` lists in `g23/catalog.js`.** The map uses the research; the catalogue is unchanged, because its `after` lists also drive evidence carried forward. The teacher should decide whether to update it:
- **Integers and ratios.** `g7-integers` builds on negative numbers (6.NS.5–7), not on ratios.
- **Grade 2 stories.** `as-stories` (2.OA.1, within 100) should follow `sub-2d`, not `sub-1000`.
- **The equal sign.** The meaning of the equal sign is 1.OA.7. It doesn't need `sub-1000`.
- **Linear equations.** `g9-equations` follows 8.EE.7 (equations), not slope.
- **Trigonometry.** `g10-trig` needs similarity (G-SRT.6) and Pythagoras.
- **Rational functions.** The graphs and expressions need factoring (A-SSE.2). The graphs also need transformations (F-BF.3).
- **Rational equations and graphs.** `g10-rat-eq` and `g10-rat-graphs` reinforce each other; the graphs are not a prerequisite.
- **Multiplying fractions.** `g5-frac-mult` follows 4.NF.4 (a fraction times a whole number).
- **Ratios.** `g6-ratios` builds on multiplicative comparison (4.OA.2) and paired patterns (5.OA.3).
- **Coordinate plane.** `g5-coord` uses whole numbers, so it doesn't need decimals.
- **Area and perimeter.** `ge-perimeter` and `ge-area-multiply` are compared side by side, not built in order.
- **Fair shares.** `fr-shares` builds on sharing (`md-share`) and partitioning shapes.
- **Standard codes.** `ge-lines-angles` is 4.G.1, not 3.G.1. `me-temperature` and `me-financial` have no CCSS standard.

## Built (December 2026)
- **Gear figure** (`g23/gear.js`, `g23/gear.css`): single gears, assemblies, the five states, the five practice milestones, turning with reduced-motion respected, and keyboard access. Each gear is a button with a full text label.
- **Curriculum tab, gear map** (`g23-teach.html#curriculum`, brief §6–7 and §14):
  - grade buttons 2 to 10, with each strand as an assembly in research order;
  - planned concepts as dashed gears;
  - a numbered text list under each assembly;
  - progress for nobody, a class (tooth = class average, hub = share of students secure) or one student;
  - a concept panel with its skills (teeth), builds on, leads to, related concepts, and the research reasons;
  - assign, preview and Studio actions;
  - a practice-versus-understanding signal with a suggested action;
  - search across every grade.
- **Search and assign** (`#curriculum/list`): now covers every grade, including planned concepts.

## Next, in the brief's order (§21)
1. **The student's gear** (phase 1):
   - Practice to 100 shows the skill's tooth;
   - reaching 100 plays a short "tooth fitted" moment (sound and motion optional);
   - the practice list page shows the concept gear.
2. **Student workshop** (§12): the home page gets three ways in (practice, explore a concept, my machine). The machine stays optional; assignments never sit behind it.
3. **Maintenance** (§17): spaced review in Practice to 100 already exists. Show it as a maintenance check on the gear, and never take away earned teeth.
4. **One machine** (phase 3): the Grade 8 robotics lab as a pilot, with strands powering subsystems and one machine challenge (robot calibration, y = mx + b).
5. **Teacher diagnostics** (phase 4):
   - practice-versus-understanding bars for every concept in a class;
   - intervention groups;
   - assigning practice with a target score (`PRACTICE-LINKS.md`).
6. **The K–10 world** (phase 5): one machine per grade (the themes in brief §8), cross-grade connections and diagnostic entry points.

**Rules from the brief:**
- Never a public leaderboard.
- Students can enter at any level.
- Assigning a skill must stay as quick as in IXL.
