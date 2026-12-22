# Homework Helper

A static website (no build step) that turns a kid's homework into step-by-step interactive practice. She opens it on her phone, works through each problem one question at a time, then copies what she learned onto the paper she turns in. Hosted on GitHub Pages from `main`.

It has three parts:
- **Lessons** (`lessons/`): one per homework, mirroring the worksheet so she can copy her work onto paper.
- **Practice packs** (`practice/`): one per unit. Questions are generated fresh every time, skills are mixed, help fades as she improves, and only her first try counts. Each pack also has **check-ups**, which work like a test at home (calm, or timed with a clock), to tell a knowledge gap apart from test pressure.
- **Records** (`js/records.js`): every homework attempt, practice session, check-up and real test score is saved as one flat JSON record. The grown-ups page (`#grown-ups`) shows them, can export them, and can auto-save them to the `records` branch of this repo.

**Why it was rebuilt (December 2026):** she practised the Unit 5 practice test many times and got 22/24 at home, then 11/23 on the real test (same format, different numbers). She had memorised answers and tapped until things turned green, and the old steps always told her which operation to use ("3 × 4 = ?"). On the test she added the sides instead of multiplying for area, made adding slips, mixed up polygon and plane figure, and mixed up length and width. Everything below is designed to stop that from happening again.

## The daily workflow

The parent comes to a Claude session with photos or a PDF of today's homework (worksheet, practice test, study guide, answer key). Your job:

0. **Look at how she's doing first.** If the parent has turned on auto-save, her records are on the `records` branch of this repo (`git fetch origin records`, then read `records/YYYY-MM-DD/*.json`). Otherwise ask them to tap **Download all (JSON)** on the grown-ups page and send the file. Look at check-ups, `sureButWrong`, mix-up `tags` and skills stuck at level 1, then aim the new lesson and pack at those.
1. Read every problem carefully. If an answer key is given, use it only to check your steps; **never show answers in the app**.
2. Add a lesson file `lessons/YYYY-MM-DD-subject-short-name.js` (date the homework was sent home) and add its filename to `lessons/lessons.json`.
2b. **Add or extend the unit's practice pack** (`practice/<unit>.js`, listed in `practice/packs.json`). Every new idea in the homework becomes a skill with a generator (new numbers every time) at three levels, plus `wrong` messages for the mistakes a kid would actually make. When a test date is announced, set the pack's `test` date; check-ups then mirror that test's format (`checkup.always`). A study guide or practice test is the best source for which skills the test will check.
3. Run `node tests/check.js` (plays every lesson problem) and `node tests/practice.js` (generates thousands of questions for every skill and level, then plays two simulated weeks of practice, check-ups and a test mode with deliberate mistakes). Also run `node tests/duplicates.js`: it reads every screen the way she sees and hears it (including after a wrong answer) and fails if any sentence is shown or spoken twice on one screen, for example a hint that just repeats the question. All three must finish with no FAIL and no errors.
   Then eyeball it at phone size: open `tests/preview.html` from a local server (phone 390×844 and tablet 820×1180 side by side; add `#lessonId/problemId` to the URL). On a phone, the figure, the question and the whole keypad must fit on one screen; the engine scrolls each new step into view on narrow screens and `css/app.css` has a `@media(max-width:600px)` block that tightens spacing.
4. Commit and push to `main`. The site updates within a minute or two.
5. Tell the parent which problems were added. Point out any problem you couldn't read or weren't sure about.

## Teaching rules (most important)

- **Never give the answer.** Every step is a question she answers. Wrong answers get a hint (`hint`). A second miss gets a stronger hint (`hint2`), plus numbered squares (`count`) when there's a figure. Hints teach a strategy and don't reveal the answer.
- **One small idea per step.** Find the missing side → multiply each piece → add the pieces → check.
- Write to an 8-year-old: short sentences, friendly, a few emoji. Bold the key word (`<b>tall</b>`).
- Reuse strategies she already knows: the 5s trick (7 × 6 = 5 sixes + 2 sixes = 30 + 12), doubling (2 × 9 = 9 + 9), making ten (18 + 12 → 18 + 2 + 10).
- Each problem ends with a `type:'end'` step telling her what to write on her paper.
- Mirror the worksheet: same numbers, labels, letters (A/B/C/D) and units, so she can match it to her paper.

## How she learns (research the design follows)

These rules apply to every lesson and every pack. Each one fixes something that went wrong before the Unit 5 test.

- **Make her decide, not just compute.** On the test she has to choose the operation herself. Practice must ask "area or perimeter?" and "multiply or add?" before any sum, and at level 3 just "What is the area?". Don't write "3 × 4 = ?" except in level-1 guided steps. *(Interleaved practice: Rohrer, Dedrick & Burgess 2014 found 72% vs. 38% on a delayed test, because mixing problem types teaches which strategy fits which problem.)*
- **New numbers every time.** Generated questions mean memorised answers are worthless. Lessons mirror the worksheet; packs never repeat.
- **Build area from squares before shortening it to multiplying.** Mark each side in units, draw the rows and columns, count by rows, and only then write rows × squares in each row. *(Cullen et al. 2018: subdividing the rectangle beat drilling "multiply the two sides", and the drilling group made no significant growth. Children need to see the row-by-column structure; Battista et al. 1998.)*
- **Only the first try counts, and guessing doesn't pay.** Wrong choices are never greyed out. Options are reshuffled after a miss, buttons pause briefly, and a very fast wrong answer gets "slow down and read it". In packs, a miss brings back a new question of the same kind later. *(Students who "game" tutors by guessing or abusing hints learn much less; Baker et al. 2004.)*
- **She does it, she doesn't watch it.** Area is built by tapping every square (`tile`); the first row square by square, then whole rows, so counting grows into rows × squares in each row. Perimeter is walked by tapping every side (`trace`), and it isn't done until every side is red. L-shapes are cut by her (`cut`). Before each mark appears she predicts it ("how many squares fit along a 5 ft side?"). Never a "show me" button where tapping could be the learning.
- **A stuck ladder on every question; she is never stuck and never handed a free pass.** First miss: the message for that exact wrong answer (or `hint`). Second: `hint2` plus a visual (numbered squares, `count`). Steps with `help` open **Break it down 🧩** (next to the answer box) instead. Third miss: a worked example (`explain`) that shows HOW, then she still types the answer herself. In packs every question must have `explain` (tests/practice.js fails otherwise; `H.autoExplain` fills in plain "a + b" / "a × b" steps). Homework lessons don't show worked answers: the third miss suggests a grown-up.
- **Everything she missed loops back.** In a session: a short lesson that teaches that mix-up a different way (`remedies`), then a NEW question of the same kind one step more guided (fully guided after a worked example). On later days: any skill she missed or needed help with is flagged 🔁 redo and comes back (up to 3 a session, oldest first) until she gets it clean on a different day; questions left unfinished carry over too. The end screen tells her what is coming back, and the grown-ups page marks it. Every session still saves room for one new skill, so redo can't trap her in a loop.
- **Name the mix-up, don't just say "try again".** Use `wrong: {value: {tag, say}}` for the likely wrong answers: added the sides for area, gave the perimeter for area, left out a side, forgot the new ten, wrong unit. The tags feed the grown-ups page. *(Oppia's design: use the learner's specific wrong answer to lead them back.)*
- **After a mix-up, teach it a different way.** A pack's `remedies` map sends each tag to a short, hands-on lesson. For example, any area/perimeter mix-up triggers "same shape, both ways", where the edge gives one number and the squares inside give another.
- **Fade the help.** Level 1 is guided (build it, step by step), level 2 has her choose the method, and level 3 is on her own. Up after 2 clean first tries, down after 2 misses. *(Faded worked examples; Renkl & Atkinson. Too much help for a learner who no longer needs it backfires: the expertise reversal effect.)*
- **Explain wrong answers, not just right ones.** "Spot the mistake" items show another kid's wrong work and ask what went wrong. *(Siegler 2002: explaining why wrong answers are wrong improved learning more than explaining only correct ones.)*
- **Examples AND non-examples for words.** Polygon vs. plane figure is taught with circles, open shapes and solids next to polygons, and vocabulary choices always include the look-alike word (area/perimeter, length/width, unit square/square units).
- **Spaced and mastered on different days.** "Mastered" = 3 clean first tries on her own, on 2+ different days, and mastered skills come back after 3, then 7 days. Sessions are short (about 10 minutes) and daily. *(Successive relearning, Rawson & Dunlosky: correct recall across spaced sessions beats many correct recalls in one sitting, 68% vs. 26%.)*
- **Facts get strategies, not drill.** Make a ten, doubles, tens then ones, the 5s trick, all with `help` breakdowns. *(Derived-fact strategies; Baroody. Short, frequent practice; timed drills are contested.)*
- **Knowledge or nerves?** Check-ups are like a test at home with no hints and one try each, in calm and timed versions. She rates how sure she is after each question and how she feels before and after. Comparing practice, calm, timed and real scores shows whether the problem is knowledge (low calm score), time (calm much higher than timed) or the test setting (high at home, low at school). A confident wrong answer means a real misconception; a correct guess means a shaky skill. Before a check-up there are 3 slow breaths and an invitation to tell or draw a worry. *(Math anxiety uses up working memory, even in first and second graders: Ramirez, Gunderson, Levine & Beilock. Writing or drawing worries out helped in some studies, though not every replication. Practice quizzes tend to lower test anxiety: Agarwal et al. 2014; Shanks et al. 2023 meta-analysis.)*

## Privacy

The repo and site may be public. Never put the child's name, her teacher's or school's name, photos of the worksheet, or anything personal in this repo. Retype the problems instead. Use made-up names (Leo, Mia, Max…) in word problems. Her records live on her device and, if the parent turns on auto-save, on the **`records` branch of this repo** (the parent chose this in December 2026: it is a child's homework and nothing in it is private to them). The site is built from `main`, so records never touch the site. Never copy records onto `main`.

## Files

- `index.html`, `css/app.css`, `js/engine.js`: the app. Hash routes: `#` home, `#<lessonId>` problem list, `#<lessonId>/<problemId>` a problem, `#practice/<pack>` pack menu, `#practice/<pack>/go` daily practice, `#checkup/<pack>/calm|timed` check-up, `#grown-ups` the parent report.
- `js/records.js`: the flat record list, export (JSON/CSV) and optional auto-save to a private GitHub repo.
- `js/practice.js`: sessions, levels, mastery, remedies, check-ups, the grown-ups page, and the helpers packs use (`H`).
- `practice/*.js` + `practice/packs.json`: one practice pack per unit.
- `tests/check.js` (lessons) and `tests/practice.js` (packs, sessions, check-ups, records).
- `lessons/*.js`: one file per homework, each calling `registerLesson({...})`.
- `lessons/lessons.json`: the list of lesson files to load.
- Progress is saved in the browser's localStorage under `hw-progress-v1`, per device. Changing a lesson or problem `id` resets its progress, so never rename ids after publishing.

## Lesson format

```js
registerLesson({
  id: '2026-12-10-math-lesson-7',   // unique, never change once published
  date: '2026-12-10', subject: 'Math', title: 'Lesson 7: Area of composite shapes',
  intro: 'One line shown above the problem list.',
  done: true,                     // optional: homework already handed in; home screen shows it as Finished on every device and lists it last
  test: '2026-12-22',             // optional: a real test date; the home card says "Test on Tuesday, December 22" and "practise a little every day until then" instead of the date it came home
  links: [{tab:'Review game', title:'Area and perimeter Blooket 🎮', url:'https://…', text:'…'}],  // optional: outside practice (e.g. a game the teacher sent); shown as dashed cards at the top of the problem list, open in a new tab
  problems: [{
    id: 'problem-1', tab: 'Problem 1', title: "Lee's new garden",
    choices: { A: '(2 × 9) + (2 × 6)', ... },          // optional: multiple-choice panel she crosses out / circles
    figure: { ... },                                    // optional: grid drawing (see below)
    steps: [ ... ]
  }]
});
```

### Steps

| type | fields |
|---|---|
| `start` | `title`, `text`, `button` (optional) |
| `choice` | `q`, `options` (array, or `'choices-left'`: buttons show each unused letter with its text, so matching works on a phone), `answer` |
| `number` | `q`, `answer` (a number; she types it on a big keypad) |
| `word` | `q`, `answer` (a string or an array of accepted strings; case-insensitive) |
| `cut` | `q`, `cuts: ['v','h']`, `againQ` (asks her to cut the other way next) |
| `end` | `title`, `text` |

**Read-aloud is on by default** (the 🔊/🔇 button in the header mutes it; saved per device): every step reads its question and choices when it opens, every message box (praise, hints, worked examples) is read, and taps on squares and sides say the count ("1", "2", … "5 plus 5 makes 10"). The app picks the most natural voice the phone has (Premium/Enhanced/Google voices, never the novelty ones). Don't put the same instruction in the question and in a note or hint: it would be shown and read twice. Write questions so they sound right read aloud; emoji are skipped, × / = / unit abbreviations are spoken as words. To keep a message box quiet, call `fb(msg, cls, true)`.

Any step can carry `say`: text the phone reads aloud (browser speech) when the step opens, with a **Hear it 🔊** button to replay it. Use it for spelling tests: `say` the word and a sentence, and put the sentence with a blank in `text` in case the sound is off.

Also `tile` (`q`, `rows:true`, `done`; figure with squares): she taps every square, each gets the next number; with `rows`, after one full row she taps a row to add it all. `trace` (`q`, `values` one per side, `done`; figure with `sides`, which `H.poly` provides): she taps every side, which turns red, and the sum builds up. And `build` (`q`, `button`, `reveal:[{pieces, svg, labels, note}, …]`): each tap reveals the next part of the picture, for example the rows filling in or tick marks along a side. It is not scored. And `rate` (`q`, `options`): a no-right-answer pick (feelings, "how sure are you?"), reported to the `onRate` hook.

Optional on any answer step: `explain` (the worked example shown after the third miss; required in packs), `wrong` (`{value: 'message'}` or `{value: {tag, say}}`: the message for that exact wrong answer; tags are listed in the pack), `hint`, `hint2`, `count: {how:'col'|'row'|'piece'|'all', piece:'A'}`, `log` (a line added to "Your work"), `yes` (extra praise text), `mark: {C:'x'}` (cross out), `{A:'o'}` (circle) or `{C:'1. Area'}` (matched to a word, for match-it tests), `pic` (a small inline SVG shown under the question; see the Unit 5 lesson for helpers), `show` (what the figure shows: `{pieces:['A','B'], focus:'A', cut:'v', overlap:true, labels:'<text ...>'}`; `labels` replaces the figure's labels for this step, so a side can change from `? feet` to `5 feet` as she finds it), `text` (a line under the question).

### Break it down (`help`)

**Never assume she knows a times-table fact or can add three or four numbers in her head.** Any step that needs one carries `help`: an array of smaller steps that build the answer from the picture (one row at a time, one side at a time, doubles, counting by 5s, making ten). A **Break it down 🧩** button shows under the keypad, and a wrong answer opens the breakdown automatically instead of a hint. After the small steps, the original question is asked again (`after` replaces its `q`, or is an object merged into the step, e.g. `{q:'So 3 × 4 = ?', text:''}`), so she links the fact to what she just built.

```js
{type:'number', q:'3 rows of 4 squares. 3 × 4 = ?', answer:12, log:'Area: 3 × 4 = 12 square units',
  after:{q:'So 3 rows of 4 is 4 + 4 + 4. That means 3 × 4 = ?', text:''},
  help:[
    {type:'number', show:{pieces:['r1','r2']}, q:'{r1} has 4 squares. Add {r2}: 4 + 4 = ?', answer:8, hint:'4 + 4 is a double.'},
    {type:'number', show:{pieces:['r1','r2','r3']}, q:'2 rows made 8. Now add {r3}: 8 + 4 = ?', answer:12, hint:'Start at 8 and count up 4 more on your fingers.'}
  ]}
```

Give the figure one piece per row (see `rows()` in the Unit 5 lesson) so each help step can colour the rows she has added so far. If the sum is naturally multi-step (walking around a perimeter), make the walk the real steps instead of hiding it in `help`.

In text, `{A}` becomes a colour swatch plus the piece's label, and `{#A}` a swatch only.

### Figures

Shapes are drawn on a grid where 1 square = 1 unit, so she can count.

```js
figure: {
  unit: 32,                         // px per grid square in the SVG
  viewBox: '-60 -40 440 290',       // leave ~60px left and ~40px top/bottom for labels
  area: ['A','B'],                  // pieces whose squares make up the shape
  pieces: { A: {x:0,y:0,w:5,h:6,color:'blue', label:'A'} },   // grid units; colors: blue orange green pink teal red yellow
  dots: true,                       // optional: draw dots instead of squares (arrays)
  pre: '<rect class="grey" .../>',  // optional SVG drawn under the grid (parts not counted; area can be [])
  outline: 'M0 0H320V64H160V192H0Z',// SVG path in px (grid units × unit)
  labels: '<text class="lb" x=".." y="..">10 m</text><text class="lt" ...>A</text>',  // .lb = measurement, .lt = big letter
  cuts: { v: { label, line, done, show, said, steps:[...] } }   // optional: lines she taps to split the shape; see problem 3 of lesson 7
}
```

For homework that isn't about shapes (spelling, reading, word problems), leave out `figure` and use `choice`, `number` and `word` steps; the layout switches to a single column. If a new kind of homework needs a new step type, add it to `js/engine.js` generically, document it here, and keep existing lessons working.

## Lessons so far

- `2026-12-10-math-lesson-7-area.js`: Lesson 7 homework, area of composite shapes (4 problems).
- `2026-12-10-math-unit-5-words.js`: (finished; the test was 2026-12-22) Unit 5 math words (area and perimeter). Two learn rounds, then the practice test: Part A matching (2 sets) and Part B (4 problems). Real test: Tuesday, December 22. Links the teacher's optional Blooket review game (`links`). Learn rounds use short options, a picture check between words, and `help` breakdowns for 3 × 4 and 3 × 5; the perimeter is walked side by side with labels that fill in.
- `2026-12-15-math-lesson-9-perimeter.js`: Lesson 9 homework, perimeter of polygons (5 problems; already handed in, `done: true`). Shapes aren't on a grid: a `poly()` helper draws each polygon, turns walked sides red and shows the running sum in the middle. Problem 5's "___ says" uses the made-up name Max.
- `practice/area-perimeter.js`: the area and perimeter pack, written after the Unit 5 test, with 14 skills aimed at her exact mistakes.
- `2026-12-15-reading-module-4-week-3.js`: Reading Module 4 Week 3 (story: Two Bear Cubs). Long u spelling sorts (fill in the vowel team), listen-and-type spelling with `say`, irregular words (truly, truth) and bonus words, then vocabulary: learn, match, use in a sentence. Finished (`done: true`); test date not known yet.

## Practice packs

```js
registerPack({
  id:'area-perimeter', title:'Area and perimeter', subject:'Math',
  test:'2027-01-20',                 // optional: next real test; shown on the home card
  tags:{ 'added-for-area':{name:'(for grown-ups)', kid:'(a reminder for her)', tip:'(something to try at home)'} },
  remedies:{ 'added-for-area':'contrast' },          // mix-up → skill taught at level 1, right after the miss
  checkup:{ size:10, minutesPer:1.25, always:['area-sides', 'perim-rect'] },
  skills:[{ id:'area-rows', name:'(kid-facing)', parent:'(what it checks, for grown-ups)', start:1, needs:{'other-skill':2}, hidden:false,
            gen(r, level, H) { return [ /* steps, each may carry its own figure */ ]; } }]
});
```

- `gen` must be pure: use only `r` (seeded: `r()`, `r.int(a,b)`, `r.pick`, `r.shuffle`, `r.chance`). The same seed must give the same question, because sessions are rebuilt from seeds.
- Levels: 1 guided (build it, small steps, `help` everywhere), 2 coached (she picks the method, then solves), 3 on her own (one question, like the test). Check-ups use level 3.
- Helpers in `H`: `grid(c, h, sides)` (unit squares with one piece per row), `plain(c, h, sides)` (sides only), `ticks(fig, ['bottom','left','cols','rows'])`, `poly(points, sideTexts, mid)` (any polygon with a `walk(walked, sum)` for red walked sides), `multHelp(h, c, grid)`, `addHelp(a, b)`, `addHint(a, b)`, `timesHint(a, c)`, `wrong(answer, [[value, tag, say]…])`, `unitStep(kind, units, value)`, `choice(r, q, right, wrongs, extra)`, `UNITS`, `NAMES`.
- Order skills in teaching order. A session introduces at most 2 new skills (3 on the first day), mixes skills (never the same one twice in a row), and is about 10 minutes long (guided items count double).
- The old Unit 5 lesson is kept for reference, but the pack is where learning happens now. When a new unit starts, write a new pack, and keep old packs so mastered skills keep coming back for review.

## Records

Each record has `kind`: `homework` (lesson, problem, `firstTry`/`of`, `steps` with every wrong answer), `practice` (`items` with skill, level, `firstTry`, misses, help, `again`/`remedy`, plus `tags` and `levels`), `checkup` (`mode` calm or timed, `score`/`of`, `feelBefore`/`feelAfter`, `sureButWrong`, `guessedButRight`, `items` with every part and how sure she was), or `real-test` (typed in by the parent: `date`, `title`, `score`, `of`, `notes`). There is also `deleted` (`target`: the id of a record the parent deleted, such as a mistyped test score): ignore the target record when reading. Each record also has `at`, `id` and `device`. **Every record is hers, whichever phone it came from** (she uses her phone and her parents' phones at both homes); `device` only tells phones apart for syncing, never people. Never split or filter her history by device, and any server or sync must merge all devices into one learner. Records from before 2026-12-23 may have inflated `minutes` (the timer counted time the app sat open); later ones count active time only. Read these before writing new lessons (workflow step 0).
