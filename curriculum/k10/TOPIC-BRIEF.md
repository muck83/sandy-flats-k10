# Brief: a practice topic (Practice to 100 without a lesson)

One topic is one file, `g23/practice/topics/<id>.js`. The list, with grade, strand, standard, title and what to cover, is `curriculum/k10/topic-plan.json`. Copy `id`, `grade`, `strand`, `standard`, `also` (a list of strings) and `title` from there exactly. Everything else (scoring, typed-answer keypad, whiteboard, mixed review, catalog) is automatic.

**Read first:** `g23/practice/topics/g8-pythagoras.js` (the model), the header comments of `g23/pkfig.js` (figures), and `PK.kit` in `g23/pk.js` (helpers).

**All content is our own.** Work from the standard. Do not reproduce questions, skill names, skill lists or wording from IXL or any other product, textbook or test. Use invented contexts: Riyadh, Gulf and international settings, names from `k.name()`, metric units, SAR for money. Use "they", never he or she. British spelling, short plain sentences, no em dashes.

## Shape
```js
G23Topic({ id, grade, strand, standard, also: [], title, icon: 'one emoji', after: ['ids of earlier topics or modules'],
  skills: [ { id: 'short-slug', title: 'Short title', blurb: 'an example or a few words', make: function (k, L) { return {...}; } } ] });
```
- **7 to 10 skills** per topic (6 is fine for a narrow one), from the first idea to the hardest use, covering everything in `cover`. Each skill is one narrow thing. Titles under about 32 characters. A mixed review is added for you.
- `L` is the level, 1 to 4 (score 0–39, 40–69, 70–89, 90–100). It must get clearly harder: friendlier numbers and a figure first, then less support, then harder numbers or forms, then the hardest form or a context.
- `k` holds random choices (`int`, `nz`, `not`, `pick`, `flip`, `shuffle`, `some`), display (`n` numbers with a true minus and commas, `f` stacked fraction as given, `fr` in lowest terms, `mix`, `sup`, `root`, `pm`, `br`, `poly`, `money`), `name()`, `names(n)`, `gcd`, `lcm`, `round`, and `fig`. Use only `k` for randomness, never `Math.random`.
- ES5 only (`var`, `function`), no template strings or arrow functions.

## A question
| Field | Use |
|---|---|
| `text` | the instruction or story, 1 to 3 short sentences |
| `math` | the expression or equation, shown large (optional) |
| `fig` | a string from `k.fig`, or your own SVG or table (optional). Give a `label` that describes it without giving the answer away |
| `figAfter` | a figure shown after a miss (optional) |
| `ans` | a number, or a list of numbers with `tpl` (one `_` per box) such as `'(_, _)'`, `'y = _x + _'`, `'_ × 10^ _'`, `'x = _ or x = _'`. Boxes cannot go inside a root or fraction. Add `anyOrder: true` when order doesn't matter |
| `form` | `'frac'` (any fraction), `'simplest'` or `'mixed'` for fraction answers (`ans` is still the number, e.g. `3 / 4`) |
| `unit`, `pre` | text after or before the box |
| `keys` | extra keypad keys, such as `['π']` or `['√']`. For an exact answer give `ans: 6 * Math.PI, ansText: '6π', keys: ['π'], tol: 1e-6` and say "in terms of π" |
| `tol` | allowed error. For rounded answers prefer `ans: k.round(x, 1)` and say "Round to 1 decimal place." |
| `wrong` | `[[value, 'slip name', 'tip'], ...]`: the likely wrong answers, 1 to 4 of them. The slip name is what the teacher sees ("forgets the square root"); the tip speaks to the student and says what to do |
| `choices` | instead of `ans`: `[right, [wrong, 'slip name', 'tip'], ...]`, 2 to 5 in all, shuffled for you. With `keep: true` they stay in order and `ans` is the index of the right one; then every choice may carry a slip and tip (Yes/No, <, =, >, always/sometimes/never). A choice may be a figure string |
| `steps` | 2 to 5 lines of worked solution with this question's numbers. The whiteboard shows them for another question, so each line must make sense alone |
| `chk` | **required:** the answer worked out a second, different way (or the right choice's exact string, or `true`/`false` from a test). Never just repeat `ans` |
| `key` | only if two different-looking questions are really the same, or the same text can hold different numbers |

**Markup** in any string (not inside SVG): `{{frac:N|D}}` (use `k.f`), `x^{2}`, `a_{n}`, `√{50}`, `√[3]{8}`. Unicode ² ³ ° π ≤ ≥ ≠ ≈ × ÷ − are fine. Fractions are always stacked, never `3/4` with a slash. In SVG labels, `'3/4'` is stacked by the functions that say so.

## Quality
- Mathematically exact: no division by 0, no degenerate triangles, no answer visible in the question or figure, no two right choices, no "1x", no "+ −3". Figures drawn to the numbers.
- Choices that are plausible and all distinct (guard against two slips giving the same value; `wrong` entries equal to the answer are dropped, duplicate choices are an error).
- Enough variety that 12 questions in a row are different at every level. For classification skills, build a pool of 15 or more items, or generate them.
- Prefer typed answers. Use choices for concepts, graphs, reasons and expressions. Mix forms within a topic; use a figure whenever the idea is visual.
- Stories: at least one skill in context, with varied situations (6 or more), sensible sizes and units.
- Include one skill that asks for thinking, not just an answer: find the mistake, always/sometimes/never, which is better, what does it mean.
- Height on a phone (390×844) is limited: about 230 px of figure, plus 4 short choices. Keep choices under about 45 characters.

## Check (all must pass)
```
node g23/tools/validate-practice.js <id> 300
node g23/tools/serve.js <port> node g23/tools/topic-sheet.js <id> <scratch>/<id>.png     # then look at the image(s)
```
Fix what you see: clipped or overlapping labels, untidy algebra, wrong or odd wording, levels that don't get harder. Don't run the browser smoke test; the lead does.

## Rules
Create or edit only your own topic files. If the toolkit needs a change, say so in the report and work around it. No commits, no catalog build, no screenshots in the repository.
