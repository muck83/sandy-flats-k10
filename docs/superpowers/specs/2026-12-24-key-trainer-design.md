# Key Trainer for IB Maths AI HL: design

**Why:** students need fluent calculator steps for every part of the AI HL course before the exams.

**Decided by the teacher:** cover the whole syllabus; students press the keys; build the fx-CG100 method first, then the TI-Nspire method; have something ready to share with students.

**Approaches considered**
1. Recorded key sequences (a slideshow): quick, but only one set of numbers and no free use.
2. Working calculators with lessons on top: more to build, but real answers, new numbers every time and any valid route. **Chosen.**
3. Links to the makers' emulators: not free for students, and no teaching.

**Design**
- Falcon and Oryx are original designs with their own names, look, key arrangement and wording. They share only the steps and plain command names a student needs on the real handheld.
- Menu items are chosen by name, never by number, because numbers change between software versions.
- Four stages per skill: watch, guided (a wrong key gets a hint), alone (new numbers), exam-style question with the working to write.
- All questions are original. None come from past papers.
- Progress stays in the browser (`keytrainer.v1`).

**Checks:** `gdc/tools/check.js` presses every key on both calculators and compares the screen with an answer worked out separately. `gdc/tools/walk.js` does the same through the real page, on desktop and phone.

**Not covered by the calculators:** eigenvalue command and slope fields on Falcon (the fx-CG100 has neither), cell formulas, 3D graphs, Python.
