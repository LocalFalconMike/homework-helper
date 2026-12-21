# Homework Helper

A static website (no build step) that turns a kid's homework into step-by-step interactive practice. She opens it on her phone, works through each problem one question at a time, then copies what she learned onto the paper she turns in. Hosted on GitHub Pages from `main`.

## The daily workflow

The parent comes to a Claude session with photos or a PDF of today's homework (worksheet, practice test, study guide, answer key). Your job:

1. Read every problem carefully. If an answer key is given, use it only to check your steps; **never show answers in the app**.
2. Add a lesson file `lessons/YYYY-MM-DD-subject-short-name.js` (date the homework was sent home) and add its filename to `lessons/lessons.json`.
3. Run `node tests/check.js`. It plays every problem start to finish and must print `ok` for all with no errors.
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

## Privacy

The repo and site may be public. Never put the child's name, her teacher's or school's name, photos of the worksheet, or anything personal in this repo. Retype the problems instead.

## Files

- `index.html`, `css/app.css`, `js/engine.js`: the app. Hash routes: `#` home, `#<lessonId>` problem list, `#<lessonId>/<problemId>` a problem.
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

Any step can carry `say`: text the phone reads aloud (browser speech) when the step opens, with a **Hear it 🔊** button to replay it. Use it for spelling tests: `say` the word and a sentence, and put the sentence with a blank in `text` in case the sound is off.

Optional on any answer step: `hint`, `hint2`, `count: {how:'col'|'row'|'piece'|'all', piece:'A'}`, `log` (a line added to "Your work"), `yes` (extra praise text), `mark: {C:'x'}` (cross out), `{A:'o'}` (circle) or `{C:'1. Area'}` (matched to a word, for match-it tests), `pic` (a small inline SVG shown under the question; see the Unit 5 lesson for helpers), `show` (what the figure shows: `{pieces:['A','B'], focus:'A', cut:'v', overlap:true, labels:'<text ...>'}`; `labels` replaces the figure's labels for this step, so a side can change from `? feet` to `5 feet` as she finds it), `text` (a line under the question).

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
- `2026-12-10-math-unit-5-words.js`: Unit 5 math words (area and perimeter). Two learn rounds, then the practice test: Part A matching (2 sets) and Part B (4 problems). Real test: Tuesday, December 22. Links the teacher's optional Blooket review game (`links`). Learn rounds use short options, a picture check between words, and `help` breakdowns for 3 × 4 and 3 × 5; the perimeter is walked side by side with labels that fill in.
- `2026-12-15-math-lesson-9-perimeter.js`: Lesson 9 homework, perimeter of polygons (5 problems; already handed in, `done: true`). Shapes aren't on a grid: a `poly()` helper draws each polygon, turns walked sides red and shows the running sum in the middle. Problem 5's "___ says" uses the made-up name Max.
- `2026-12-15-reading-module-4-week-3.js`: Reading Module 4 Week 3 (story: Two Bear Cubs). Long u spelling sorts (fill in the vowel team), listen-and-type spelling with `say`, irregular words (truly, truth) and bonus words, then vocabulary: learn, match, use in a sentence. Finished (`done: true`); test date not known yet.
