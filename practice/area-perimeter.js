/* Area and perimeter: daily practice built around the mistakes from the Unit 5 test (December 2026):
   she ADDED side lengths to find area, made adding slips, mixed up polygon / plane figure, and mixed up length / width.

   The order of skills is the teaching order. The core idea comes first and comes back every day:
   area = squares that cover the inside, counted by rows (so we multiply);
   perimeter = the distance around (so we add every side).
   Area is always built from the picture before it is shortened to "rows × squares in each row" (Cullen et al. 2018:
   marking each side in units and drawing the rows beat practising "multiply the two sides"). Every skill mixes area
   and perimeter questions together, so she has to decide which one each time. */
(() => {
const {H} = window.PRACTICE;
const rowsWord = h => `${h} row${h > 1 ? 's' : ''}`;

/* the mix-ups we listen for. kid: a reminder for her; name / tip: for the grown-ups page */
const tags = {
  'added-for-area': {name:'Added the sides to find area', kid:'Area counts the squares INSIDE: rows × squares in each row.', tip:'Draw the rectangle on graph paper. Count the squares in one row, then count the rows. Ask "how many rows of how many?"'},
  'perimeter-for-area': {name:'Gave the perimeter when asked for area', kid:'Around the edge = perimeter. Squares inside = area.', tip:'Walk around the edge of a rug (perimeter), then sit on it (area). Ask which one the question wants.'},
  'area-for-perimeter': {name:'Multiplied when asked for perimeter', kid:'Perimeter walks AROUND the edge: add every side.', tip:'Trace the edge of a book with a finger and say each side length out loud as you add it.'},
  'missed-side': {name:'Left out a side when adding the perimeter', kid:'Perimeter adds ALL the sides. Count the sides first!', tip:'Before adding, count the sides and tick each one off as it gets added.'},
  'two-sides-only': {name:'Added only the 2 labelled sides of a rectangle', kid:'A rectangle has 4 sides. The sides across from each other match.', tip:'Write the missing two numbers on the picture before adding.'},
  'mixed-which': {name:'Picked area when it was perimeter (or the other way)', kid:'Covers the inside → area. Goes around the edge → perimeter.', tip:'Real-life sorting: carpet, paint, grass seed (inside); fence, frame, ribbon (around).'},
  'times-slip': {name:'Close, but one row too many or too few', kid:'Count the rows carefully, then add one row at a time.', tip:'Practise the 2s, 3s, 4s and 5s by building rows with coins or blocks.'},
  'add-slip': {name:'Adding slip (close answer)', kid:'Check your adding: make a ten, or add tens then ones.', tip:'Short daily make-ten practice: 8 + 5 → 8 + 2 + 3. Add tens first, then ones.'},
  'regroup': {name:'Forgot the new ten when ones added up past 10', kid:'When the ones make 10 or more, you get a new ten!', tip:'Use 10-frames or coins: when you get 10 pennies, trade them for a dime.'},
  'unit-area': {name:'Said feet instead of square feet for area', kid:'Area is counted in SQUARE units.', tip:'Ask "is it squares or a line?" Squares → square units.'},
  'unit-perimeter': {name:'Said square units for perimeter', kid:'Perimeter is a length: just feet, meters or inches.', tip:'Ask "is it squares or a line?" A line → plain units.'},
  'length-width': {name:'Mixed up length and width', kid:'Length is the LONGER side, even when the shape stands up tall.', tip:'Turn a book sideways and ask which side is the length. It stays the same side!'},
  'polygon-curve': {name:'Called a curvy shape a polygon', kid:'A polygon has only STRAIGHT sides.', tip:'Sort household shapes: plates (curvy) vs. books and cereal boxes (straight).'},
  'polygon-not-plane': {name:'Thought a polygon is not a plane figure', kid:'Every polygon is a plane figure too!', tip:'Say: "All polygons are plane figures, but not all plane figures are polygons (circles!)."'},
  'open-shape': {name:'Called an open shape a plane figure', kid:'A plane figure is CLOSED: no gaps.', tip:'Draw shapes with a gap and ask: could an ant get out?'},
  'solid-shape': {name:'Called a 3D solid a plane figure', kid:'A plane figure is FLAT, like a drawing. A box is not flat.', tip:'Compare a cereal box (solid) to its front face traced on paper (plane figure).'},
  'unit-square-mix': {name:'Mixed up "unit square" and "square units"', kid:'A unit square is ONE square. Square units tell HOW MANY squares.', tip:'Point to one tile: "a unit square". Point to the floor: "12 square units".'},
  'vocab': {name:'Mixed up two math words', kid:'Say the word, picture it, then check the meaning.', tip:'Quiz one word a day at dinner: say the word, she tells the meaning and draws it.'},
  'compose-mix': {name:'Mixed up compose and decompose', kid:'Compose = put together. Decompose = break apart.', tip:'Snap LEGO bricks together (compose) and apart (decompose).'},
  'rushed': {name:'Answered very fast and wrong (guessing)', kid:'Slow down and read it all first. 🐢', tip:'Have her read questions out loud, or tap "Read it to me 🔊".'}
};

const ctx = r => { const u = r.pick(H.UNITS); return {u, name:r.pick(H.NAMES)}; };
const big = (ans, list) => list.filter(([, tag]) => tag !== 'regroup' || ans >= 20);
/* the likely wrong answers for area and for perimeter of a c × h rectangle */
const areaWrong = (c, h) => H.wrong(c * h, big(c * h, [
  [c + h, 'added-for-area', 'You added two sides. Area isn\'t adding sides. It counts the squares that cover the inside. 🟦'],
  [2 * c + 2 * h, 'perimeter-for-area', 'That\'s the perimeter, the distance AROUND the edge! This time we want the area. 🟦'],
  [c * h + c, 'times-slip', 'Close! That\'s one row too many. Check how many rows there are.'],
  [c * h - c, 'times-slip', 'Close! That\'s one row too few. Check how many rows there are.'],
  [c * h + 1, 'add-slip', 'So close! Check your counting or adding.'], [c * h - 1, 'add-slip', 'So close! Check your counting or adding.'],
  [c * h + 10, 'regroup', 'Check your tens.'], [c * h - 10, 'regroup', 'Check your tens. Did the ones make a new ten?']]));
const perimWrong = (c, h) => H.wrong(2 * c + 2 * h, big(2 * c + 2 * h, [
  [c * h, 'area-for-perimeter', 'That\'s the area, the squares inside! Perimeter walks AROUND the edge, so add the sides. 🚶'],
  [c + h, 'two-sides-only', 'You added 2 sides. A rectangle has 4! The sides across from each other match.'],
  [2 * c + h, 'missed-side', 'You walked 3 sides. Did you add ALL 4?'], [c + 2 * h, 'missed-side', 'You walked 3 sides. Did you add ALL 4?'],
  [2 * c + 2 * h + 1, 'add-slip', 'So close! Check your adding.'], [2 * c + 2 * h - 1, 'add-slip', 'So close! Check your adding.'],
  [2 * c + 2 * h - 10, 'regroup', 'Check your tens. Did the ones make a new ten?'], [2 * c + 2 * h + 10, 'regroup', 'Check your tens.']]));
/* the perimeter of a rectangle broken into doubles, like her worksheet: (14 + 14) + (5 + 5) */
const perimHelp = (c, h, walk, fig) => [
  {type:'number', figure:fig, show:{labels:walk([0, 2], `${c} + ${c}`)}, q:`Top and bottom: ${c} + ${c} = ?`, answer:2 * c, hint:`${c} + ${c} is a double.`, hint2:H.addHint(c, c)},
  {type:'number', figure:fig, show:{labels:walk([1, 3], `${h} + ${h}`)}, q:`Left and right: ${h} + ${h} = ?`, answer:2 * h, hint:`${h} + ${h} is a double.`, hint2:H.addHint(h, h)},
  {type:'number', figure:fig, show:{labels:walk([0, 1, 2, 3], `${2 * c} + ${2 * h}`)}, q:`All 4 sides: ${2 * c} + ${2 * h} = ?`, answer:2 * c + 2 * h, hint:H.addHint(2 * c, 2 * h)}];
const why = (r, extra) => H.choice(r, 'Why do we <b>multiply</b> to find the area of a rectangle?', 'Every row has the same number of squares',
  [['Because we add up the sides', 'added-for-area', 'Adding the sides walks around the edge. That\'s perimeter, not area.'], 'Because a rectangle has 4 sides'],
  Object.assign({hint:'Look at the rows of squares. What is the same about every row?', explain:'Every row has the same number of squares. So instead of counting one by one, we count by rows: rows × squares in each row.', yes:'Same number in every row, so rows × squares in each row is a fast way to count them all!'}, extra || {}));

/* ---------- picture helpers for shapes ---------- */
const svg = body => `<svg viewBox="0 0 260 120" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const SHAPES = [
  {n:'triangle', k:'poly', s:'<path class="pf" d="M130 12L200 105H60Z"/>'},
  {n:'square', k:'poly', s:'<rect class="pf" x="85" y="15" width="90" height="90"/>'},
  {n:'rectangle', k:'poly', s:'<rect class="pf" x="55" y="30" width="150" height="65"/>'},
  {n:'pentagon', k:'poly', s:'<path class="pf" d="M130 10L180 47L161 105H99L80 47Z"/>'},
  {n:'hexagon', k:'poly', s:'<path class="pf" d="M95 15H165L195 60L165 105H95L65 60Z"/>'},
  {n:'arrow shape', k:'poly', s:'<path class="pf" d="M50 45H150V15L210 60L150 105V75H50Z"/>'},
  {n:'trapezoid', k:'poly', s:'<path class="pf" d="M95 20H165L205 100H55Z"/>'},
  {n:'zig-zag closed shape', k:'poly', s:'<path class="pf" d="M60 100L80 20L110 70L140 20L170 70L200 20L200 100Z"/>'},
  {n:'circle', k:'curve', s:'<circle class="pf" cx="130" cy="60" r="48"/>'},
  {n:'oval', k:'curve', s:'<ellipse class="pf" cx="130" cy="60" rx="80" ry="40"/>'},
  {n:'half circle', k:'curve', s:'<path class="pf" d="M60 90A70 70 0 0 1 200 90Z"/>'},
  {n:'heart', k:'curve', s:'<path class="pf" d="M130 105C60 60 70 15 105 18C120 20 128 32 130 40C132 32 140 20 155 18C190 15 200 60 130 105Z"/>'},
  {n:'shape with one curvy side', k:'curve', s:'<path class="pf" d="M70 105V20H140A45 42 0 0 1 140 105Z"/>'},
  {n:'open V shape', k:'open', s:'<path class="pl" d="M70 20L130 105L190 20"/>'},
  {n:'zig-zag line', k:'open', s:'<path class="pl" d="M40 90L80 30L120 90L160 30L200 90L230 40"/>'},
  {n:'square with a gap', k:'open', s:'<path class="pl" d="M150 15H85V105H175V40"/>'},
  {n:'curly line', k:'open', s:'<path class="pl" d="M40 60C70 10 100 110 130 60S190 10 220 60"/>'},
  {n:'cube (a box)', k:'solid', s:'<path class="pf" d="M90 40H170V110H90Z"/><path class="pf" d="M90 40L115 15H195L170 40Z" style="fill:#bfdbfe"/><path class="pf" d="M170 40L195 15V85L170 110Z" style="fill:#60a5fa"/>'},
  {n:'cylinder (a can)', k:'solid', s:'<path class="pf" d="M90 25V95A40 14 0 0 0 170 95V25"/><ellipse class="pf" cx="130" cy="25" rx="40" ry="14" style="fill:#bfdbfe"/>'}];
const WHY = {
  poly:'It is flat and closed, and every side is <b>straight</b>. So it is a polygon, and every polygon is a plane figure too.',
  curve:'It is flat and closed, so it is a plane figure. But it has a <b>curvy</b> side, so it is NOT a polygon.',
  open:'It is not closed. There is a gap, so it is not a plane figure (and not a polygon).',
  solid:'It is not flat. It is a solid you could hold, so it is not a plane figure.'};

/* ---------- vocabulary (from the Unit 5 study guide) ---------- */
const WORDS = [
  ['area', 'the amount of space inside a flat shape, counted in square units', 'The ___ of the rug is 12 square feet.'],
  ['perimeter', 'the distance all the way around the outside of a flat shape', 'We need 30 feet of fence for the ___ of the yard.'],
  ['length', 'how long something is (the longer side of a rectangle)', 'The ___ of the table is the long side.'],
  ['width', 'how wide something is (the shorter side of a rectangle)', 'The ___ of the door is the short side.'],
  ['tile', 'to cover a space with no gaps and no overlaps', 'We ___ the floor so no space is left uncovered.'],
  ['measure', 'to find how big or long something is, using a tool like a ruler', 'Use a ruler to ___ the pencil.'],
  ['square units', 'the units we use to measure area', 'The area is 20 ___.'],
  ['unit square', 'a square with sides that are each 1 unit long', 'One little ___ covers 1 square unit.'],
  ['plane figure', 'a flat, closed shape you can draw on paper', 'A circle is a ___, but not a polygon.'],
  ['polygon', 'a flat, closed shape with only straight sides', 'A triangle is a ___ because all its sides are straight.'],
  ['rectangular array', 'objects in equal rows and columns that make a rectangle', '3 rows of 4 dots make a ___.'],
  ['compose', 'to put parts together to make something new', 'Two triangles can ___ a square.'],
  ['decompose', 'to break something into smaller parts', 'We can ___ an L shape into two rectangles.']];
const PAIRS = {area:'perimeter', perimeter:'area', length:'width', width:'length', 'square units':'unit square', 'unit square':'square units', 'plane figure':'polygon', polygon:'plane figure', compose:'decompose', decompose:'compose', tile:'measure', measure:'tile', 'rectangular array':'unit square'};
const pairTag = w => ({area:'mixed-which', perimeter:'mixed-which', length:'length-width', width:'length-width', 'square units':'unit-square-mix', 'unit square':'unit-square-mix', 'plane figure':'polygon-not-plane', polygon:'polygon-curve', compose:'compose-mix', decompose:'compose-mix'})[w] || 'vocab';

/* ---------- area & perimeter word problems ---------- */
const SCENES = [
  ['area', n => `${n} is covering the whole floor of a playroom with carpet.`, 'carpet covers the floor'],
  ['area', n => `${n} is painting one whole wall of a treehouse.`, 'paint covers the wall'],
  ['area', n => `${n} is planting grass seed all over a yard.`, 'the seed covers the yard'],
  ['area', n => `${n} is covering the top of a table with square tiles.`, 'the tiles cover the table'],
  ['area', n => `${n} is covering a bulletin board with paper.`, 'the paper covers the board'],
  ['area', n => `${n} wants a rug big enough to cover the whole floor.`, 'the rug covers the floor'],
  ['perimeter', n => `${n} is putting a fence around a garden.`, 'a fence goes around the edge'],
  ['perimeter', n => `${n} is gluing ribbon around the edge of a card.`, 'the ribbon goes around the edge'],
  ['perimeter', n => `${n} is putting a frame around a painting.`, 'a frame goes around the edge'],
  ['perimeter', n => `${n} is putting a border around a bulletin board.`, 'a border goes around the edge'],
  ['perimeter', n => `${n} is walking all the way around a park.`, 'the walk goes around the edge'],
  ['perimeter', n => `${n} is hanging lights around the edge of a window.`, 'the lights go around the edge']];

registerPack({
  id: 'area-perimeter',
  title: 'Area and perimeter',
  subject: 'Math',
  tags,
  /* a mix-up triggers a short lesson that teaches it a different way (level 1 of that skill), right after the miss */
  remedies: {'added-for-area':'contrast', 'perimeter-for-area':'contrast', 'area-for-perimeter':'contrast', 'mixed-which':'contrast',
    'two-sides-only':'perim-rect', 'missed-side':'perim-poly', 'length-width':'length-width', 'times-slip':'area-rows',
    'polygon-curve':'shape-words', 'polygon-not-plane':'shape-words', 'open-shape':'shape-words', 'solid-shape':'shape-words',
    'regroup':'add-sums', 'add-slip':'add-sums', 'unit-area':'units', 'unit-perimeter':'units'},
  /* check-ups: 10 questions at level 3 (on her own), always including these, about 1¼ minutes each in Test mode */
  checkup: {size:10, minutesPer:1.25, always:['area-sides', 'perim-rect', 'which-one', 'shape-words', 'length-width', 'vocab']},
  skills: [

  /* 1. Area as rows of squares: build it, then count it by rows */
  { id:'area-rows', name:'Area: rows of squares', parent:'Finds the area of a rectangle made of squares by thinking "rows × squares in each row" instead of adding sides.', start:1,
    gen(r, lv) {
      const h = lv === 1 ? r.int(2, 4) : lv === 2 ? r.int(2, 5) : r.int(3, 7), c = lv === 1 ? r.int(3, 6) : lv === 2 ? r.int(3, 8) : r.int(4, 9);
      const g = H.grid(c, h), rows = k => Array.from({length:k}, (_, i) => 'r' + (i + 1));
      const total = {type:'number', figure:g, q:lv === 1 ? `So the area is ${rowsWord(h)} of ${c}. ${h} × ${c} = ?` : 'What is the <b>area</b> of this rectangle?',
        text:lv === 1 ? 'Not sure? Tap <b>Break it down</b>.' : 'Each square is 1 square unit.', answer:c * h, wrong:areaWrong(c, h), help:H.multHelp(h, c, g),
        after:{q:`So ${rowsWord(h)} of ${c} squares. Area = ?`, text:''}, hint:H.timesHint(h, c), explain:H.areaExplain(h, c)};
      if (lv === 1) return [
        {type:'tile', figure:g, rows:true, q:'Area means: how many squares cover the inside? Let\'s count them! 👆', text:'Tap each square in the top row to count it.',
          done:`All the squares are counted! Look how it grew: ${Array(h).fill(c).join(' + ')}.`},
        {type:'number', figure:g, show:{pieces:rows(h)}, q:'How many squares are in <b>each row</b>?', answer:c, hint:'Put your finger on one row and count across.', hint2:'I numbered one row for you! 👀', count:{how:'row', piece:'all'}, wrong:H.wrong(c, [[h, 'length-width', 'That\'s how many ROWS there are. How many squares go across in one row?']]), explain:`Count across the top row: ${Array.from({length:c}, (_, i) => i + 1).join(', ')}. There are <b>${c}</b>.`},
        {type:'number', figure:g, show:{pieces:rows(h)}, q:'How many <b>rows</b> are there?', answer:h, hint:'Count the rows from top to bottom.', hint2:'I numbered the rows for you! 👀', count:{how:'col', piece:'all'}, wrong:H.wrong(h, [[c, 'length-width', 'That\'s how many squares are in one row. How many rows go down?']]), explain:`Count the rows going down: ${Array.from({length:h}, (_, i) => i + 1).join(', ')}. There are <b>${h}</b>.`},
        Object.assign(total, {show:{pieces:rows(h)}}), why(r, {figure:g, show:{pieces:rows(h)}})];
      if (lv === 2) return [
        {type:'number', figure:g, q:'How many squares are in <b>each row</b>?', answer:c, hint:'Count across one row.', hint2:'I numbered one row for you! 👀', count:{how:'row', piece:'all'}, explain:`Count across one row: ${Array.from({length:c}, (_, i) => i + 1).join(', ')}. There are <b>${c}</b>.`},
        {type:'number', figure:g, q:'How many <b>rows</b>?', answer:h, hint:'Count from top to bottom.', hint2:'I numbered the rows for you! 👀', count:{how:'col', piece:'all'}, explain:`Count the rows going down: ${Array.from({length:h}, (_, i) => i + 1).join(', ')}. There are <b>${h}</b>.`},
        total];
      return [total, H.unitStep('area', {many:'units', sq:'square units'}, c * h)];
    }},

  /* 1b. The same rectangle, both ways: the edge (perimeter) and the squares inside (area) give different numbers.
     This is also the "new approach" lesson after any area / perimeter mix-up. */
  { id:'contrast', name:'Same shape: area AND perimeter', parent:'On one rectangle, walks the edge for perimeter and counts the squares for area, and sees why the two numbers are different.', start:1,
    gen(r, lv) {
      const c = lv === 1 ? r.int(3, 6) : r.int(3, 8), h = lv === 1 ? r.int(2, 4) : r.int(2, Math.min(c, 6)), A = c * h, P = 2 * c + 2 * h;
      const g = H.grid(c, h), pts = H.rectPts(c, h), L = [`${c}`, `${h}`, `${c}`, `${h}`];
      const rp = H.poly(pts, L, [pts[2][0] / 2, pts[2][1] / 2]), walk = (w, sum) => rp.walk(w, sum, L);
      const rows = Array.from({length:h}, (_, i) => 'r' + (i + 1)), gw = Object.assign({}, g, {labels:walk([]), sides:rp.figure.sides});
      const trace = {type:'trace', figure:gw, show:{pieces:[], labels:walk([])}, values:[c, h, c, h], q:'<b>Perimeter</b> is the edge. Walk all the way around: tap each side as you go. 🚶', done:`You walked all 4 sides: ${c} + ${h} + ${c} + ${h}.`};
      const per = {type:'number', figure:gw, show:{labels:walk([0, 1, 2, 3], '')}, q:lv === 1 ? `Add the 4 sides you walked: ${c} + ${h} + ${c} + ${h} = ?` : 'What is the <b>perimeter</b> of this rectangle?', answer:P,
        hint:lv === 1 ? `Doubles: ${c} + ${c}, and ${h} + ${h}. Then add.` : 'Perimeter: walk around the edge and add every side.', help:perimHelp(c, h, walk, gw), after:{q:`So the perimeter, all the way around, is ?`}, wrong:perimWrong(c, h), explain:H.perimExplain(c, h)};
      const area = {type:'number', figure:gw, show:{pieces:lv === 1 ? rows : [], labels:walk([])}, q:lv === 1 ? `<b>Area</b>: count the squares INSIDE, row by row. ${rowsWord(h)} of ${c} = ?` : 'What is the <b>area</b> of this rectangle?', answer:A,
        hint:lv === 1 ? H.timesHint(h, c) : 'Area: count the squares inside, row by row.', help:H.multHelp(h, c, gw), after:{q:`So the squares inside make ?`}, wrong:areaWrong(c, h), explain:H.areaExplain(h, c)};
      const pick = {type:'choice', figure:gw, show:{pieces:rows, labels:walk([0, 1, 2, 3])}, q:'Same rectangle, two different numbers! Which one is the <b>area</b>?', options:r.shuffle([String(A), String(P)]), answer:String(A),
        wrong:{[String(P)]:{tag:'perimeter-for-area', say:'That number came from walking around the red edge. That\'s the perimeter. Area is the squares inside.'}}, hint:'Area counts the squares inside. Perimeter is the red edge.',
        explain:`Walking the edge gave ${P}: that's the perimeter. Counting the squares inside gave ${A}: that's the <b>area</b>.`};
      if (A === P) return [...(lv === 1 ? [trace] : []), per, area, H.choice(r, 'This time area and perimeter are the same number! Are they still different things?', 'Yes: one counts squares inside, one measures the edge', [['No, they are the same thing', 'mixed-which', 'Same number, but different things: one is squares inside, one is the length of the edge.']], {figure:gw, hint:'Did we get one number by walking the edge, and the other by counting squares?', explain:'Perimeter is the length of the edge. Area is how many squares cover the inside. This time they happen to be the same number, but they are still different things.'})];
      if (lv === 1) return [trace, per, area, pick, H.choice(r, 'Why are the two numbers different?', 'Perimeter measures the edge; area counts the squares inside', [['One of them must be wrong', 'mixed-which', 'Both are right! They measure different things: the edge, and the inside.'], 'Because we added wrong'], {figure:gw, show:{pieces:rows, labels:walk([0, 1, 2, 3])}, explain:'They measure different things: perimeter is the length of the edge, area is how many squares cover the inside. So they are different numbers.'})];
      return r.chance(.5) ? [area, per, pick] : [per, area, pick];
    }},

  /* 2. Which one? Area or perimeter, from a real-life situation */
  { id:'which-one', name:'Area or perimeter?', parent:'Decides whether a real-life question is about area (covering the inside) or perimeter (going around the edge), then picks the matching math.', start:1,
    gen(r, lv) {
      const [kind, line, because] = r.pick(SCENES), {u, name} = ctx(r), c = r.int(3, 9), h = r.int(2, Math.min(c, 7));
      const pick = {type:'choice', q:line(name) + ' Is that <b>area</b> or <b>perimeter</b>?', options:['Area', 'Perimeter'], answer:kind === 'area' ? 'Area' : 'Perimeter',
        wrong:kind === 'area' ? {Perimeter:{tag:'mixed-which', say:`Does it go around the edge, or cover the inside? Here ${because}.`}} : {Area:{tag:'mixed-which', say:`Does it cover the inside, or go around the edge? Here ${because}.`}},
        hint:'Covers the inside → area. Goes around the edge → perimeter.', yes:kind === 'area' ? `Yes: ${because}, so it is area.` : `Yes: ${because}, so it is perimeter.`,
        explain:`Ask: does it cover the inside, or go around the edge? Here ${because}, so it is <b>${kind}</b>.`};
      const how = H.choice(r, `So what do we do with the sides, ${c} ${u.ab} and ${h} ${u.ab}?`, kind === 'area' ? 'Multiply: rows × squares in each row' : 'Add up all 4 sides',
        [kind === 'area' ? ['Add up all 4 sides', 'added-for-area', 'Adding all the sides is the perimeter. We want the squares inside.'] : ['Multiply: rows × squares in each row', 'area-for-perimeter', 'Multiplying counts the squares inside. We want the distance around.']],
        {hint:'Area counts squares by rows. Perimeter adds every side.', explain:kind === 'area' ? 'Area counts the squares inside, row by row, so we multiply: rows × squares in each row.' : 'Perimeter goes around the edge, so we add up every side.'});
      if (lv === 1) return [pick, how];
      const pf = H.plain(c, h, {top:`${c} ${u.ab}`, left:`${h} ${u.ab}`});
      if (lv === 2) { const right = kind === 'area' ? `${h} × ${c}` : `${c} + ${h} + ${c} + ${h}`;
        return [Object.assign(pick, {figure:pf}), H.choice(r, 'Which number sentence finds it?', right,
          kind === 'area' ? [[`${c} + ${h} + ${c} + ${h}`, 'perimeter-for-area', 'Adding all the sides is the perimeter.'], [`${c} + ${h}`, 'added-for-area', 'Area isn\'t adding sides.']] : [[`${h} × ${c}`, 'area-for-perimeter', 'Multiplying finds the squares inside (area).'], [`${c} + ${h}`, 'two-sides-only', 'That only adds 2 of the 4 sides.']], {figure:pf, hint:'Area: rows × squares in each row. Perimeter: add all 4 sides.', explain:kind === 'area' ? `Area multiplies: ${h} rows × ${c} squares in each row.` : 'Perimeter adds all 4 sides: top, right, bottom, left.'})]; }
      const rp = H.poly(H.rectPts(c, h), [`${c} ${u.ab}`, `${h} ${u.ab}`, '', ''], [H.rectPts(c, h)[2][0] / 2, H.rectPts(c, h)[2][1] / 2], '#99f6e4');
      const g = H.grid(c, h, {top:`${c} ${u.ab}`, left:`${h} ${u.ab}`});
      const solve = kind === 'area'
        ? {type:'number', figure:pf, q:'Now find it! What is the <b>area</b>?', answer:c * h, wrong:areaWrong(c, h), help:H.multHelp(h, c, g), after:{q:`So the area of ${h} rows of ${c} is ?`}, hint:H.timesHint(h, c), explain:H.areaExplain(h, c)}
        : {type:'number', figure:rp.figure, q:'Now find it! What is the <b>perimeter</b>?', answer:2 * c + 2 * h, wrong:perimWrong(c, h), help:perimHelp(c, h, (w, sm) => rp.walk(w, sm, [`${c} ${u.ab}`, `${h} ${u.ab}`, `${c} ${u.ab}`, `${h} ${u.ab}`]), rp.figure), after:{q:'So all 4 sides together make ?'}, hint:'A rectangle has 4 sides. The sides across from each other match.', explain:H.perimExplain(c, h)};
      return [Object.assign(pick, {figure:pf}), solve, H.unitStep(kind, u, kind === 'area' ? c * h : 2 * c + 2 * h)];
    }},

  /* 3. Perimeter of a rectangle when only 2 sides are labelled */
  { id:'perim-rect', name:'Perimeter of a rectangle', parent:'Finds the perimeter of a rectangle when only two sides are labelled (fills in the matching sides, adds all four).', start:1,
    gen(r, lv) {
      const {u} = ctx(r), c = lv === 1 ? r.int(3, 8) : r.int(4, 15), h = r.int(2, Math.min(c - 1, lv === 1 ? 6 : 9)), P = 2 * c + 2 * h;
      const pts = H.rectPts(Math.min(c, 10), Math.min(h, 7)), mid = [pts[2][0] / 2, pts[2][1] / 2];
      const L = [`${c} ${u.ab}`, `${h} ${u.ab}`, `${c} ${u.ab}`, `${h} ${u.ab}`];
      const rp = H.poly(pts, [L[0], L[1], '', ''], mid, '#fde68a'), walk = (w, s) => rp.walk(w, s, L);
      const f = rp.figure;
      if (lv === 1) return [
        H.choice(r, 'What is <b>perimeter</b>?', 'The distance all the way around the edge', [['The squares that cover the inside', 'mixed-which', 'That\'s area. Perimeter goes AROUND.']], {figure:f, hint:'Peri-METER: think of measuring around the edge, like a fence.', explain:'<b>Perimeter</b> is the distance all the way around the edge. The squares inside are the area.'}),
        {type:'number', figure:f, q:'Only 2 sides have numbers. How long is the <b>bottom</b> side?', answer:c, hint:'In a rectangle, the sides across from each other are the same length. Look at the top.', wrong:H.wrong(c, [[h, 'length-width', 'The bottom is across from the TOP side. Which number is on top?']]), explain:`The bottom is across from the top, and those match. The top is ${c}, so the bottom is <b>${c}</b> too.`},
        {type:'number', figure:f, show:{labels:rp.walk([], '', [L[0], L[1], L[2], ''])}, q:'How long is the <b>left</b> side?', answer:h, hint:'The left side is across from the right side.', wrong:H.wrong(h, [[c, 'length-width', 'The left side is across from the RIGHT side. Which number is on the right?']]), explain:`The left side is across from the right side, and those match. The right side is ${h}, so the left side is <b>${h}</b> too.`},
        {type:'trace', figure:f, show:{labels:walk([])}, values:[c, h, c, h], q:'Now walk all the way around! 🚶 Tap each side as you go.', done:`You walked all 4 sides: ${c} + ${h} + ${c} + ${h}. Now let's add them.`},
        {type:'number', figure:f, show:{labels:walk([0, 1], `${c} + ${h}`)}, q:`Walk around! 🚶 Top, then down the right: ${c} + ${h} = ?`, answer:c + h, hint:H.addHint(c, h)},
        {type:'number', figure:f, show:{labels:walk([0, 1, 2], `${c + h} + ${c}`)}, q:`${c + h} so far. Walk along the bottom: ${c + h} + ${c} = ?`, answer:2 * c + h, hint:H.addHint(c + h, c), help:H.addHelp(c + h, c), after:{q:`So ${c + h} + ${c} = ?`}},
        {type:'number', figure:f, show:{labels:walk([0, 1, 2, 3], `${2 * c + h} + ${h}`)}, q:`${2 * c + h} so far. Walk up the left side: ${2 * c + h} + ${h} = ?`, answer:P, hint:H.addHint(2 * c + h, h), help:H.addHelp(2 * c + h, h), after:{q:`So ${2 * c + h} + ${h} = ?`}},
        Object.assign(H.unitStep('perimeter', u, P), {figure:f, show:{labels:walk([0, 1, 2, 3], P)}})];
      const total = {type:'number', figure:f, q:'What is the <b>perimeter</b> of this rectangle?', answer:P, wrong:perimWrong(c, h), help:perimHelp(c, h, walk, f), after:{q:'So all 4 sides together make ?'}, hint:'A rectangle has 4 sides. The sides across from each other match.', explain:H.perimExplain(c, h)};
      if (lv === 2) return [H.choice(r, 'Which number sentence finds the <b>perimeter</b>?', `${c} + ${h} + ${c} + ${h}`,
        [[`${c} × ${h}`, 'area-for-perimeter', 'Multiplying finds the squares inside (area). Perimeter goes around.'], [`${c} + ${h}`, 'two-sides-only', 'That only adds 2 of the 4 sides.'], [`${c} + ${h} + ${c}`, 'missed-side', 'That adds 3 sides. A rectangle has 4.']], {figure:f, hint:'Perimeter adds every side. How many sides does a rectangle have?', explain:'Perimeter adds all 4 sides: top, right, bottom and left. The two numbers each show up twice.'}), total, H.unitStep('perimeter', u, P)];
      return [total, H.unitStep('perimeter', u, P)];
    }},

  /* 4. Length and width, in any direction */
  { id:'length-width', name:'Length and width', parent:'Knows the length is the longer side and the width the shorter side, even when the rectangle is turned to stand up tall.', start:2,
    gen(r, lv) {
      const {u} = ctx(r), a = r.int(3, 9), b = r.int(2, a - 1), tall = r.chance(.5), sq = lv > 1 && r.chance(.15);
      const c = sq ? a : tall ? b : a, h = sq ? a : tall ? a : b, f = H.plain(Math.min(c, 9), Math.min(h, 7), {top:`${c} ${u.ab}`, left:`${h} ${u.ab}`, fill:'#c4b5fd'});
      if (sq) return [{type:'number', figure:f, q:`This is a <b>square</b>. All its sides are ${a} ${u.many}. What is its <b>width</b>?`, answer:a, hint:'In a square, every side is the same length, so length and width are the same.', explain:`Every side of a square is ${a}, so the length and the width are both <b>${a}</b>.`}];
      const askLen = lv === 1 || r.chance(.5), right = askLen ? a : b, other = askLen ? b : a;
      const q = {type:'choice', figure:f, q:`Which number is the <b>${askLen ? 'length' : 'width'}</b>${tall ? ' of this tall rectangle' : ''}?`, options:r.shuffle([`${a} ${u.ab}`, `${b} ${u.ab}`]), answer:`${right} ${u.ab}`,
        wrong:{[`${other} ${u.ab}`]:{tag:'length-width', say:askLen ? 'Length is the LONGER side, even when the rectangle stands up tall. Which number is bigger?' : 'Width is the SHORTER side, even when the rectangle stands up tall. Which number is smaller?'}},
        hint:'Length = longer side. Width = shorter side.', yes:tall ? 'Turning the rectangle doesn\'t change which side is longer!' : '',
        explain:`Compare the two numbers: ${a} is longer than ${b}. The longer side (${a}) is the length and the shorter side (${b}) is the width, whichever way the rectangle is turned.`};
      if (lv === 1) return [q, {type:'choice', figure:f, q:`So the <b>${askLen ? 'width' : 'length'}</b> is …`, options:r.shuffle([`${a} ${u.ab}`, `${b} ${u.ab}`]), answer:`${other} ${u.ab}`, hint:'The other side!', explain:`The ${askLen ? 'width' : 'length'} is the other side: <b>${other} ${u.ab}</b>.`}];
      if (lv === 3 && r.chance(.4)) return [q, H.choice(r, 'Is the length always the side along the <b>bottom</b>?', 'No, it is the longer side wherever it is', [['Yes, always the bottom', 'length-width', 'Turn a book on its side: its long side is still the length!']], {figure:f, explain:'The length is the LONGER side, wherever it is: bottom, top or standing up tall.'})];
      return [q];
    }},

  /* 5. Area from side lengths only: mark the units, see the rows */
  { id:'area-sides', name:'Area from the side lengths', parent:'Finds area when only the side lengths are given (no squares drawn): sees that a 5 ft side fits 5 squares, so area = rows × squares in each row.', start:1, needs:{'area-rows':2},
    gen(r, lv) {
      const {u} = ctx(r), thing = H.thing(r, u), c = lv === 1 ? r.int(3, 6) : r.int(3, lv === 2 ? 9 : 10), h = lv === 1 ? r.int(2, 4) : r.int(2, Math.min(c, lv === 2 ? 6 : 8));
      const t = {top:`${c} ${u.ab}`, left:`${h} ${u.ab}`}, pf = H.plain(c, h, t), g = H.grid(c, h, t);
      const total = {type:'number', figure:pf, q:lv === 3 ? `What is the <b>area</b> of the ${thing}?` : `So the area is ${h} × ${c} = ?`, answer:c * h, wrong:areaWrong(c, h), help:H.multHelp(h, c, g),
        after:{q:`So ${rowsWord(h)} of ${c} squares. Area = ?`}, hint:lv === 3 ? 'Imagine the squares inside: how many in each row, and how many rows?' : H.timesHint(h, c),
        explain:`The top is ${c} ${u.many}, so ${c} squares fit in each row. The side is ${h} ${u.many}, so there are ${h} rows. ` + H.timesExplain(h, c)};
      const unit = H.unitStep('area', u, c * h);
      if (lv === 1) return [
        {type:'number', figure:pf, q:`The ${thing} is ${c} ${u.many} across the top. Each square is 1 ${u.one} wide. How many squares fit along the top?`, answer:c,
          hint:`Each ${u.one} along the top fits one square.`, wrong:H.wrong(c, [[h, 'length-width', `That's the side going up. Look at the TOP: ${c} ${u.many}.`]]),
          yes:`${c} ${u.many} across, so ${c} squares fit in each row.`, explain:`Each square is 1 ${u.one} wide, and the top is ${c} ${u.many} long, so <b>${c}</b> squares fit along it.`},
        {type:'number', figure:pf, show:{extra:H.ticks(pf, ['bottom', 'cols'])}, q:`The side is ${h} ${u.many} tall. How many <b>rows</b> of squares fit going up?`, answer:h,
          hint:`Each ${u.one} up the side fits one row.`, wrong:H.wrong(h, [[c, 'length-width', `That's the top. Look at the SIDE going up: ${h} ${u.many}.`]]), yes:`${h} ${u.many} tall, so ${rowsWord(h)}.`,
          explain:`Each row is 1 ${u.one} tall, and the side is ${h} ${u.many}, so <b>${h}</b> rows fit.`},
        {type:'tile', figure:g, show:{extra:H.ticks(pf, ['bottom', 'left'])}, rows:true, q:'Now cover the inside! Tap each square in the top row to count it. 👆',
          done:`Every square is covered: ${Array(h).fill(c).join(' + ')}. No gaps, no overlaps!`},
        Object.assign(total, {figure:g}), unit];
      if (lv === 2) return [H.choice(r, `To find the <b>area</b> of the ${thing}, what do we do with the sides?`, 'Multiply: rows × squares in each row',
        [['Add all 4 sides', 'perimeter-for-area', 'Adding all 4 sides walks around the edge. That\'s perimeter!'], ['Add the 2 sides', 'added-for-area', 'Adding sides doesn\'t count the squares inside.']],
        {figure:pf, hint:`Picture the squares inside: ${c} in a row, ${h} rows.`, explain:'Area counts the squares inside. Every row has the same number of squares, so we multiply: rows × squares in each row.'}), total, unit];
      return [total, unit];
    }},

  /* 6. Polygon or plane figure? (examples and non-examples) */
  { id:'shape-words', name:'Polygon or plane figure?', parent:'Sorts shapes: plane figure (flat and closed) vs. polygon (flat, closed, only straight sides). Knows every polygon is a plane figure, but a circle is not a polygon.', start:1,
    gen(r, lv) {
      const sh = r.pick(SHAPES), plane = sh.k === 'poly' || sh.k === 'curve', poly = sh.k === 'poly';
      const planeQ = {type:'choice', pic:svg(sh.s), q:'Is this a <b>plane figure</b>? (flat and closed)', options:['Yes', 'No'], answer:plane ? 'Yes' : 'No',
        wrong:plane ? {No:{tag:poly ? 'polygon-not-plane' : 'vocab', say:'It is flat and closed, with no gaps, so it IS a plane figure.'}} : {Yes:{tag:sh.k === 'open' ? 'open-shape' : 'solid-shape', say:sh.k === 'open' ? 'Look for a gap. A plane figure must be closed all the way around.' : 'A plane figure is flat, like a drawing. Could you hold this one like a box or a can?'}},
        hint:'Plane figure: flat and closed (no gaps).', yes:WHY[sh.k], explain:WHY[sh.k]};
      const polyQ = {type:'choice', pic:svg(sh.s), q:'Is it a <b>polygon</b>? (only straight sides)', options:['Yes', 'No'], answer:poly ? 'Yes' : 'No',
        wrong:poly ? {No:{tag:'polygon-not-plane', say:'Check each side: are they all straight? It is closed and flat too.'}} : {Yes:{tag:sh.k === 'curve' ? 'polygon-curve' : sh.k === 'open' ? 'open-shape' : 'solid-shape', say:sh.k === 'curve' ? 'A polygon has only STRAIGHT sides. Is any side curvy?' : 'A polygon must be a plane figure first: flat and closed.'}},
        hint:'Polygon: a plane figure with only straight sides.', yes:WHY[sh.k], explain:WHY[sh.k]};
      if (lv === 1) return r.chance(.25) ? [H.choice(r, 'Fill in the blank: every polygon is also a …', 'plane figure', [['circle', 'polygon-not-plane', 'Polygons have straight sides, so they are not circles. But they ARE flat and closed.'], 'cube'], {hint:'A polygon is flat and closed, with straight sides.', explain:'A polygon is flat and closed, so it is always a <b>plane figure</b> too. It just also has only straight sides.'})] : [planeQ, polyQ];
      if (lv === 2) return [{type:'choice', pic:svg(sh.s), q:'Which is true about this shape?', options:['A polygon (and a plane figure)', 'A plane figure, but NOT a polygon', 'Not a plane figure at all'],
        answer:poly ? 'A polygon (and a plane figure)' : plane ? 'A plane figure, but NOT a polygon' : 'Not a plane figure at all', keepOrder:true,
        wrong:Object.assign({}, poly ? {} : {'A polygon (and a plane figure)':{tag:plane ? 'polygon-curve' : sh.k === 'open' ? 'open-shape' : 'solid-shape', say:plane ? 'A polygon has only straight sides. Look for a curve.' : 'Is it flat AND closed?'}},
          plane ? {'Not a plane figure at all':{tag:poly ? 'polygon-not-plane' : 'vocab', say:'It is flat and closed, so it is a plane figure.'}} : {}, poly ? {'A plane figure, but NOT a polygon':{tag:'polygon-not-plane', say:'Are all the sides straight? Then it is a polygon!'}} : {}),
        hint:'Ask 2 questions: Is it flat and closed? Are all sides straight?', yes:WHY[sh.k], explain:WHY[sh.k]}];
      /* level 3: pick the one that fits, from three pictures */
      const want = r.pick(['poly', 'curve', 'notplane']);
      const pool = k => SHAPES.filter(s => k === 'notplane' ? s.k === 'open' || s.k === 'solid' : s.k === k);
      const kinds = r.shuffle(['poly', 'curve', 'notplane']), picks = kinds.map(k => r.pick(pool(k)));
      const letters = ['A', 'B', 'C'], right = letters[kinds.indexOf(want)];
      const pic = `<svg class="wide" viewBox="0 0 390 100" xmlns="http://www.w3.org/2000/svg">${picks.map((p, i) => `<g transform="translate(${i * 130 + 3} 26) scale(.48)">${p.s}</g><text class="pt" x="${i * 130 + 65}" y="18" style="font-size:20px">${letters[i]}</text>`).join('')}</svg>`;
      const ask = {poly:'is a <b>polygon</b>', curve:'is a <b>plane figure</b> but NOT a polygon', notplane:'is NOT a plane figure'}[want];
      return [{type:'choice', pic, q:`Which shape ${ask}?`, options:letters, answer:right, keepOrder:true,
        wrong:Object.fromEntries(letters.filter(l => l !== right).map(l => { const k = kinds[letters.indexOf(l)];
          return [l, {tag:want === 'poly' ? (k === 'curve' ? 'polygon-curve' : k === 'notplane' ? 'open-shape' : 'vocab') : want === 'curve' ? (k === 'poly' ? 'polygon-not-plane' : 'open-shape') : (k === 'poly' ? 'polygon-not-plane' : 'vocab'),
            say:{poly:'Flat and closed, but it ' + (k === 'curve' ? 'has a curvy side.' : 'is not a plane figure.'), curve:k === 'poly' ? 'All its sides are straight, so it IS a polygon.' : 'It isn\'t flat and closed.', notplane:'It is flat and closed, so it IS a plane figure.'}[want]}]; })),
        hint:'Check each shape: Is it flat and closed? Are all its sides straight?',
        explain:letters.map((l, i) => `${l}: ${WHY[kinds[i] === 'notplane' ? picks[i].k : kinds[i]].replace(/<[^>]+>/g, '')}`).join('<br>') + `<br>So the answer is <b>${right}</b>.`}];
    }},

  /* 7. Adding accurately (the sums that show up in perimeter and area) */
  { id:'add-sums', name:'Adding without slips', parent:'Adds the kinds of numbers that come up in perimeter and area (make a ten, tens then ones) without slips.', start:2,
    gen(r, lv) {
      const kind = lv === 3 ? r.pick(['2d2d', 'four', '2d1d']) : lv === 2 ? r.pick(['1d1d', '2d1d', '2d2d']) : r.pick(['1d1d', '2d1d']);
      if (kind === 'four') { const a = r.int(3, 12), b = r.int(3, 12), s = [a, b, a, b], P = 2 * a + 2 * b;
        return [{type:'number', q:`Add all 4 sides: ${s.join(' + ')} = ?`, answer:P, text:'Tip: find the doubles first!', hint:`Pair the doubles: ${a} + ${a}, and ${b} + ${b}. Then add those.`, explain:H.perimExplain(a, b),
          help:[N2(`${a} + ${a} = ?`, 2 * a, `${a} + ${a} is a double.`), N2(`${b} + ${b} = ?`, 2 * b, `${b} + ${b} is a double.`), N2(`${2 * a} + ${2 * b} = ?`, P, H.addHint(2 * a, 2 * b))], after:{q:`So ${s.join(' + ')} = ?`, text:''},
          wrong:H.wrong(P, [[a + b, 'missed-side', 'That\'s only 2 of the numbers. Add all 4!'], [2 * a + b, 'missed-side', 'That\'s 3 of the numbers. Add all 4!'], [a + 2 * b, 'missed-side', 'That\'s 3 of the numbers. Add all 4!'], [P - 10, 'regroup', 'Check your tens. Did the ones make a new ten?'], [P + 1, 'add-slip', 'So close!'], [P - 1, 'add-slip', 'So close!']])}]; }
      let a, b;
      if (kind === '1d1d') { a = r.int(5, 9); b = r.int(11 - a, 9); }
      else if (kind === '2d1d') { a = 10 * r.int(1, 3) + r.int(2, 9); b = r.int(11 - a % 10, 9); }
      else { a = r.int(12, 29); b = r.int(11, 25); if (a % 10 === 0) a++; if (b % 10 === 0) b++; }
      const help = H.addHelp(a, b), A = a + b;
      const wrong = H.wrong(A, [[A - 10, 'regroup', 'Check your tens. When the ones make 10 or more, you get a new ten!'], [A + 10, 'regroup', 'Check your tens.'], [A + 1, 'add-slip', 'So close! Check it again.'], [A - 1, 'add-slip', 'So close! Check it again.']]);
      if (lv === 1 && help) return [...help.map(s => Object.assign({}, s, {q:'Let\'s use a trick! ' + s.q})), {type:'number', q:`So ${a} + ${b} = ?`, answer:A, hint:'Use the answer you just found.', wrong, explain:H.addExplain(a, b)}];
      return [{type:'number', q:`${a} + ${b} = ?`, answer:A, hint:H.addHint(a, b), help:help || undefined, after:help ? {q:`So ${a} + ${b} = ?`} : undefined, wrong, explain:H.addExplain(a, b)}];
    }},

  /* 8. Which number sentence? (the test's favourite question) */
  { id:'number-sentence', name:'Pick the number sentence', parent:'Chooses the right number sentence for area (multiply) or perimeter (add all sides) of a labelled rectangle.', start:2, needs:{'area-sides':2, 'perim-rect':2},
    gen(r, lv) {
      const {u} = ctx(r), c = r.int(3, 9), h = r.int(2, c - 1), kind = r.pick(['area', 'perimeter']);
      const f = H.plain(c, h, {top:`${c} ${u.ab}`, left:`${h} ${u.ab}`, fill:'#fbcfe8'});
      const A = `${c} × ${h}`, Pp = r.chance(.5) ? `${c} + ${h} + ${c} + ${h}` : `(2 × ${c}) + (2 × ${h})`, two = `${c} + ${h}`, three = `${c} + ${h} + ${c}`;
      const q = kind === 'area'
        ? H.choice(r, 'Which number sentence finds the <b>area</b>?', A, [[Pp, 'perimeter-for-area', 'That adds all the sides: the perimeter. Area counts the squares inside.'], [two, 'added-for-area', 'Area isn\'t adding the sides.'], ...(lv > 1 ? [[`${c} × ${h} × 2`, 'times-slip', 'Area is just rows × squares in each row, once.']] : [])], {figure:f, hint:'Area: rows × squares in each row.', explain:`Area counts the squares inside: ${h} rows with ${c} in each row, so it's <b>${A}</b>. Adding the sides would walk around the edge instead.`})
        : H.choice(r, 'Which number sentence finds the <b>perimeter</b>?', Pp, [[A, 'area-for-perimeter', 'Multiplying finds the area. Perimeter adds every side.'], [two, 'two-sides-only', 'Only 2 of the 4 sides!'], ...(lv > 1 ? [[three, 'missed-side', 'That\'s 3 sides. A rectangle has 4.']] : [])], {figure:f, hint:'Perimeter: add every side. A rectangle has 4.', explain:`Perimeter adds all 4 sides: ${c}, ${h}, ${c} and ${h}. So it's <b>${Pp}</b>. Multiplying would count the squares inside instead.`});
      if (lv === 1) return [q];
      return [q, {type:'number', figure:f, q:`Now work it out: ${kind === 'area' ? A : Pp} = ?`, answer:kind === 'area' ? c * h : 2 * c + 2 * h,
        hint:kind === 'area' ? H.timesHint(h, c) : `Doubles: ${c} + ${c}, and ${h} + ${h}.`, wrong:kind === 'area' ? areaWrong(c, h) : perimWrong(c, h),
        help:kind === 'area' ? H.multHelp(h, c, H.grid(c, h, {top:`${c} ${u.ab}`, left:`${h} ${u.ab}`})) : undefined, after:kind === 'area' ? {q:`So ${A} = ?`} : undefined,
        explain:kind === 'area' ? H.timesExplain(h, c) : H.perimExplain(c, h)}];
    }},

  /* 9. Spot the mistake (explaining why a wrong answer is wrong) */
  { id:'spot-mistake', name:'Spot the mistake', parent:'Looks at another kid\'s work and explains what went wrong (added for area, multiplied for perimeter, left out sides, wrong units), then fixes it.', start:1, needs:{'number-sentence':2},
    gen(r, lv) {
      const {u} = ctx(r), name = r.pick(H.NAMES), c = r.int(3, 9), h = r.int(2, c - 1), area = c * h, P = 2 * c + 2 * h;
      const W = {
        perim:['Found the perimeter, not the area', `${name} found the area of a ${c} ${u.ab} by ${h} ${u.ab} rectangle: ${c} + ${h} + ${c} + ${h} = ${P} ${u.sq}.`, 'area', area],
        area:['Found the area, not the perimeter', `${name} found the perimeter of a ${c} ${u.ab} by ${h} ${u.ab} rectangle: ${c} × ${h} = ${area} ${u.many}.`, 'perimeter', P],
        two:['Only added some of the sides', `${name} found the perimeter of a ${c} ${u.ab} by ${h} ${u.ab} rectangle: ${c} + ${h} = ${c + h} ${u.many}.`, 'perimeter', P],
        unit:['Used the wrong unit', `${name} found the area of a ${c} ${u.ab} by ${h} ${u.ab} rectangle: ${c} × ${h} = ${area} ${u.many}.`, null, null],
        ok:['Did it right! ✅', `${name} found the area of a ${c} ${u.ab} by ${h} ${u.ab} rectangle: ${c} × ${h} = ${area} ${u.sq}.`, null, null]};
      const kind = r.pick(lv === 1 ? ['perim', 'area', 'two', 'ok'] : ['perim', 'area', 'two', 'unit', 'ok']), [right, story, fix, ans] = W[kind];
      const opts = r.shuffle(Object.values(W).map(w => w[0]).filter(o => o !== right)).slice(0, lv === 1 ? 2 : 3);
      const f = H.plain(c, h, {top:`${c} ${u.ab}`, left:`${h} ${u.ab}`, fill:'#fed7aa'});
      const diag = {type:'choice', figure:f, q:story + ' What happened?', options:r.shuffle([right, ...opts]), answer:right,
        wrong:Object.fromEntries(opts.map(o => [o, {tag:kind === 'perim' ? 'perimeter-for-area' : kind === 'area' ? 'area-for-perimeter' : kind === 'two' ? 'missed-side' : kind === 'unit' ? 'unit-area' : 'vocab',
          say:'Look again. Did they want area or perimeter? Did ' + name + ' add or multiply? Check the unit too.'}])),
        hint:'First: is the question about area or perimeter? Then: did they do the right thing for it?',
        explain:{perim:`${name} wanted the AREA but added all the sides. Adding the sides is the perimeter. Area multiplies: ${c} × ${h}.`,
          area:`${name} wanted the PERIMETER but multiplied. Multiplying finds the area. Perimeter adds all 4 sides: ${c} + ${h} + ${c} + ${h}.`,
          two:`A rectangle has 4 sides, but ${name} only added 2 of them. The other two sides match these.`,
          unit:`${name} multiplied correctly, but area is counted in SQUARE units: ${u.sq}, not ${u.many}.`,
          ok:`${name} wanted the area, multiplied ${c} × ${h}, and used square units. That's all right!`}[kind]};
      if (!fix) return [diag];
      return [diag, {type:'number', figure:f, q:`What should the ${fix} really be?`, answer:ans, hint:fix === 'area' ? 'Area: rows × squares in each row.' : 'Perimeter: add all 4 sides.',
        wrong:fix === 'area' ? areaWrong(c, h) : perimWrong(c, h), yes:`The ${fix} is ${ans} ${fix === 'area' ? u.sq : u.many}.`, explain:fix === 'area' ? H.areaExplain(h, c) : H.perimExplain(c, h)}];
    }},

  /* 10. Perimeter of any polygon (walk every side) */
  { id:'perim-poly', name:'Perimeter of any shape', parent:'Adds every side of triangles, pentagons, L-shapes and other polygons without missing a side.', start:1, needs:{'perim-rect':2},
    gen(r, lv) {
      const {u} = ctx(r), kind = r.pick(['tri', 'pent', 'trap', 'ell', 'hex']);
      let pts, s, mid;
      if (kind === 'tri') { pts = [[0, 0], [160, 120], [0, 120]]; const a = r.int(3, 6); s = [a + 2 + r.int(0, 3), a + 1, a]; mid = [48, 82]; }
      else if (kind === 'pent') { pts = [-90, -18, 54, 126, 198].map(d => [Math.round(100 + 90 * Math.cos(d * Math.PI / 180)), Math.round(100 + 90 * Math.sin(d * Math.PI / 180))]); const a = r.int(2, 9); s = r.chance(.6) ? Array(5).fill(a) : Array.from({length:5}, () => r.int(2, 9)); mid = [100, 108]; }
      else if (kind === 'hex') { pts = [[60, 0], [180, 0], [240, 100], [180, 200], [60, 200], [0, 100]]; const a = r.int(2, 8); s = Array(6).fill(a); mid = [120, 100]; }
      else if (kind === 'trap') { pts = [[60, 0], [180, 0], [240, 80], [0, 80]]; const t = r.int(3, 8), leg = r.int(3, 7); s = [t, leg, t + r.int(3, 8), leg]; mid = [120, 40]; }
      else { const A = r.int(7, 10), B = r.int(2, 4), C = r.int(3, A - 3), D = r.int(3, 5), U = 24;   /* corner sides ≥ 3 so their labels don't touch */ /* L: top A, right B, inner C, inner D, bottom A-C, left B+D */
        pts = [[0, 0], [A * U, 0], [A * U, B * U], [(A - C) * U, B * U], [(A - C) * U, (B + D) * U], [0, (B + D) * U]]; s = [A, B, C, D, A - C, B + D]; mid = [(A - C) * U / 2, (B + D) * U / 2 + 10]; }
      const T = s.map(x => `${x} ${u.ab}`), p = H.poly(pts, T, mid, r.pick(['#fde68a', '#bbf7d0', '#bfdbfe', '#fbcfe8']), kind === 'ell' ? [.5, .5, .3, .7] : []), P = s.reduce((a, b) => a + b, 0);
      const count = {type:'number', figure:p.figure, q:'How many <b>sides</b> does this shape have?', answer:s.length, hint:'Put your finger on a corner and walk around, counting each straight side.',
        hint2:kind === 'ell' ? 'Look in the corner: 2 sides are tucked in there!' : 'Count slowly, one side at a time.', explain:`Walk around and count each straight side: ${s.map((_, i) => i + 1).join(', ')}. It has <b>${s.length}</b> sides.`};
      const trace = {type:'trace', figure:p.figure, values:s, q:'Walk all the way around the shape: tap <b>every side</b> as you go. 🚶', text:kind === 'ell' ? 'Look closely at the corner!' : '', done:`You walked every side: ${s.join(' + ')}.`};
      const wrong = H.wrong(P, [...s.map(x => [P - x, 'missed-side', 'You left out a side! Count the sides, then add every one.']), [P + 1, 'add-slip', 'So close! Check your adding.'], [P - 1, 'add-slip', 'So close! Check your adding.'], [P - 10, 'regroup', 'Check your tens.']]);
      const walkSteps = () => { let run = s[0]; const out = [];
        for (let i = 1; i < s.length; i++) { const prev = run; run += s[i];
          out.push({type:'number', figure:p.figure, show:{labels:p.walk([...Array(i + 1).keys()], `${prev} + ${s[i]}`)}, q:i === 1 ? `Walk around! 🚶 ${prev} + ${s[i]} = ?` : `${prev} so far. Add the next side: ${prev} + ${s[i]} = ?`, answer:run, hint:H.addHint(prev, s[i])}); }
        return out; };
      if (lv === 1) return [trace, Object.assign({}, count, {q:'How many <b>sides</b> did you walk?'}), ...walkSteps(), Object.assign(H.unitStep('perimeter', u, P), {figure:p.figure, show:{labels:p.walk([...Array(s.length).keys()], P)}})];
      const total = {type:'number', figure:p.figure, q:'What is the <b>perimeter</b>?', answer:P, wrong, hint:'Add every side. Tick each one off as you go.', help:walkSteps(), after:{q:'So all the sides together make ?'}, explain:H.sumExplain(s)};
      return lv === 2 ? [count, total] : [total, H.unitStep('perimeter', u, P)];
    }},

  /* 11. The Unit 5 words (definition → word, with the look-alike word always in the choices) */
  { id:'vocab', name:'Math words', parent:'Matches the Unit 5 words to their meanings, with the easy-to-confuse partner word always in the choices.', start:2,
    gen(r, lv) {
      const [w, def, sentence] = r.pick(WORDS), partner = PAIRS[w];
      const others = r.shuffle(WORDS.map(x => x[0]).filter(x => x !== w && x !== partner)).slice(0, lv === 1 ? 1 : 2);
      const opts = r.shuffle([w, partner, ...others]);
      const wrong = {[partner]:{tag:pairTag(w), say:`${partner[0].toUpperCase() + partner.slice(1)} is a different word: ${WORDS.find(x => x[0] === partner)[1]}.`}};
      const explain = `<b>${w}</b> means ${def}. (${partner[0].toUpperCase() + partner.slice(1)} means ${WORDS.find(x => x[0] === partner)[1]}.)`;
      if (lv === 3) return [{type:'choice', q:`Which word fits? "${sentence.replace('___', '_____')}"`, options:opts, answer:w, wrong, hint:'Read the sentence with each word in the blank. Which one makes sense?', explain}];
      return [{type:'choice', q:`Which word means: <b>${def}</b>?`, options:opts, answer:w, wrong, hint:'Picture each word. Which picture matches the meaning?', explain}];
    }},

  /* 12. Find a missing side */
  { id:'missing-side', name:'Find a missing side', parent:'Works backwards: finds a missing side from the perimeter (adds the known sides, counts up to the total) or from the area (how many rows of __ make __?).', start:1, needs:{'perim-rect':3},
    gen(r, lv) {
      const {u} = ctx(r);
      if (lv < 3 || r.chance(.5)) { /* triangle or quadrilateral with a perimeter */
        const a = r.int(3, 9), b = r.int(3, 9), m = r.int(2, 9), P = a + b + m, pts = [[0, 0], [160, 120], [0, 120]];
        const p = H.poly(pts, [`${a} ${u.ab}`, `${b} ${u.ab}`, `? ${u.ab}`], [48, 82], '#bbf7d0');
        const steps = [{type:'number', figure:p.figure, q:`The perimeter of this triangle is <b>${P} ${u.many}</b>. First add the sides we know: ${a} + ${b} = ?`, answer:a + b, hint:H.addHint(a, b)},
          {type:'number', figure:p.figure, q:`The sides we know make ${a + b}. How many more to get to ${P}? (${a + b} + ? = ${P})`, answer:m, hint:`Count up from ${a + b} to ${P} on your fingers.`, wrong:H.wrong(m, [[P + a + b, 'missed-side', 'We already know the total! Count UP from the sides we know to the perimeter.'], [m + 1, 'add-slip', 'So close! Count up again carefully.'], [m - 1, 'add-slip', 'So close! Count up again carefully.']]),
            yes:`Check: ${a} + ${b} + ${m} = ${P}. ✅`, explain:`Count up from ${a + b} to ${P}: ${Array.from({length:m}, (_, i) => a + b + i + 1).join(', ')}. That's ${m} more, so the missing side is <b>${m}</b>.`}];
        return lv === 1 ? steps : [{type:'number', figure:p.figure, q:`The perimeter is <b>${P} ${u.many}</b>. What is the missing side?`, answer:m, hint:'Add the sides you know, then count up to the perimeter.', help:steps, after:{q:'So the missing side is ?'},
          explain:`The sides we know: ${a} + ${b} = ${a + b}. From ${a + b} up to ${P} is <b>${m}</b>.`, wrong:H.wrong(m, [[P - a, 'missed-side', 'Take away BOTH sides you know, not just one.'], [P - b, 'missed-side', 'Take away BOTH sides you know, not just one.'], [a + b, 'missed-side', 'That\'s the two sides we know added. How many MORE to reach the perimeter?']])}];
      }
      const c = r.int(2, 9), h = r.int(2, 5), A = c * h, f = H.plain(c, h, {top:`? ${u.ab}`, left:`${h} ${u.ab}`, fill:'#bfdbfe'});
      return [{type:'number', figure:f, q:`The area is <b>${A} ${u.sq}</b>. There are ${rowsWord(h)}. How many squares in each row? (${h} × ? = ${A})`, answer:c,
        hint:`Each row has the same number of squares. Count by ${h}s until you reach ${A}. How many counts did it take?`, wrong:H.wrong(c, [[c + 1, 'times-slip', `Check: ${h} rows of ${c + 1} would be ${h * (c + 1)}. Too many!`], [c - 1, 'times-slip', `Check: ${h} rows of ${c - 1} would be only ${h * (c - 1)}.`], [A - h, 'times-slip', `Which number of squares in a row, times ${h} rows, makes ${A}?`]]),
        yes:`Check: ${h} × ${c} = ${A}. ✅`, explain:`Count by ${h}s: ${Array.from({length:c}, (_, i) => h * (i + 1)).join(', ')}. That's ${c} counts, so each row has <b>${c}</b>.`}];
    }},

  /* 13. Area of an L shape: decompose into two rectangles */
  { id:'composite', name:'Area of L shapes', parent:'Breaks an L shape into two rectangles (decomposes), finds each area, and adds them; doesn\'t add the sides or multiply the two longest sides.', start:1, needs:{'area-sides':3},
    gen(r, lv) {
      const {u} = ctx(r), A = r.int(5, 9), B = r.int(2, 3), C = r.int(2, A - 2), D = r.int(2, 4), Us = 28; /* top piece A×B, bottom-left piece C×D */
      const W = A * Us, Hh = (B + D) * Us;
      const f = {unit:Us, viewBox:`-80 -46 ${W + 160} ${Hh + 92}`, area:['P', 'Q'], pieces:{P:{x:0, y:0, w:A, h:B, color:'blue', label:'A'}, Q:{x:0, y:B, w:C, h:D, color:'orange', label:'B'}},
        outline:`M0 0H${W}V${B * Us}H${C * Us}V${Hh}H0Z`,
        labels:`<text class="lb" x="${W / 2}" y="-14">${A} ${u.ab}</text><text class="lb" x="${W + 12}" y="${B * Us / 2 + 6}" style="text-anchor:start">${B} ${u.ab}</text><text class="lb" x="${C * Us / 2}" y="${Hh + 30}">${C} ${u.ab}</text><text class="lb" x="-12" y="${Hh / 2 + 6}" style="text-anchor:end">${B + D} ${u.ab}</text>`
          + `<text class="lt" x="${W / 2}" y="${B * Us / 2 + 10}">A</text><text class="lt" x="${C * Us / 2}" y="${B * Us + D * Us / 2 + 10}">B</text>`};
      const a1 = A * B, a2 = C * D, tot = a1 + a2, R2 = A - C;
      f.pieces.V1 = {x:0, y:0, w:C, h:B + D, color:'blue', label:'A'}; f.pieces.V2 = {x:C, y:0, w:R2, h:B, color:'orange', label:'B'};
      const base = f.labels.replace(/<text class="lt"[^>]*>[AB]<\/text>/g, ''), lt = (x, y, t) => `<text class="lt" x="${x}" y="${y}">${t}</text>`;
      const vLabels = base + lt(C * Us / 2, Hh / 2 + 10, 'A') + lt(C * Us + R2 * Us / 2, B * Us / 2 + 10, 'B');
      const per = 2 * A + 2 * (B + D);
      const wrong = H.wrong(tot, [[per, 'perimeter-for-area', 'That\'s the distance around the edge (perimeter). Area counts the squares inside.'], [A * (B + D), 'times-slip', 'That treats it like one big rectangle, but a corner is missing! Split it into 2 rectangles.'], [A + B + C + (B + D) + (A - C) + D, 'added-for-area', 'Adding the sides walks around the edge. Area counts the squares.']]);
      const pa = {type:'number', figure:f, show:{pieces:['P', 'Q'], focus:'P'}, q:`{P}: ${B} rows of ${A}. ${B} × ${A} = ?`, answer:a1, hint:H.timesHint(B, A), hint2:'Count the blue squares. I numbered them! 👀', count:{how:'piece', piece:'P'}, explain:H.timesExplain(B, A)};
      const pb = {type:'number', figure:f, show:{pieces:['P', 'Q'], focus:'Q'}, q:`{Q}: ${D} rows of ${C}. ${D} × ${C} = ?`, answer:a2, hint:H.timesHint(D, C), hint2:'Count the orange squares. I numbered them! 👀', count:{how:'piece', piece:'Q'}, explain:H.timesExplain(D, C)};
      const sum = {type:'number', figure:f, show:{pieces:['P', 'Q']}, q:`Total area: ${a1} + ${a2} = ?`, answer:tot, hint:H.addHint(a1, a2), help:H.addHelp(a1, a2) || undefined, after:{q:`So ${a1} + ${a2} = ?`}, explain:H.addExplain(a1, a2)};
      if (lv === 1) {
        const va = {type:'number', show:{pieces:['V2'], labels:vLabels}, q:`How wide is {V2}? The whole top is ${A}, and {V1} uses ${C} of it: ${A} − ${C} = ?`, answer:R2, hint:`Count up from ${C} to ${A}.`, explain:`From ${C} up to ${A} is <b>${R2}</b>.`};
        const v1 = {type:'number', show:{pieces:['V1', 'V2'], focus:'V1', labels:vLabels}, q:`{V1}: ${B + D} rows of ${C}. ${B + D} × ${C} = ?`, answer:C * (B + D), hint:H.timesHint(B + D, C), hint2:'Count the blue squares. I numbered them! 👀', count:{how:'piece', piece:'V1'}, explain:H.timesExplain(B + D, C)};
        const v2 = {type:'number', show:{pieces:['V1', 'V2'], focus:'V2', labels:vLabels}, q:`{V2}: ${B} rows of ${R2}. ${B} × ${R2} = ?`, answer:B * R2, hint:H.timesHint(B, R2), hint2:'Count the orange squares. I numbered them! 👀', count:{how:'piece', piece:'V2'}, explain:H.timesExplain(B, R2)};
        const vs = {type:'number', show:{pieces:['V1', 'V2'], labels:vLabels}, q:`Total area: ${C * (B + D)} + ${B * R2} = ?`, answer:tot, hint:H.addHint(C * (B + D), B * R2), help:H.addHelp(C * (B + D), B * R2) || undefined, after:{q:`So ${C * (B + D)} + ${B * R2} = ?`}, explain:H.addExplain(C * (B + D), B * R2)};
        const hLabels = base + lt(W / 2, B * Us / 2 + 10, 'A') + lt(C * Us / 2, B * Us + D * Us / 2 + 10, 'B');
        const fc = Object.assign({}, f, {labels:base, cuts:{
          h:{label:'Cut across ✂️', line:`x1="-12" y1="${B * Us}" x2="${C * Us + 12}" y2="${B * Us}"`, done:`x1="0" y1="${B * Us}" x2="${C * Us}" y2="${B * Us}"`, show:{pieces:['P', 'Q'], labels:hLabels}, said:'Two rectangles: A on top and B below! ✂️',
            steps:[Object.assign({}, pa, {show:{pieces:['P', 'Q'], focus:'P', labels:hLabels}}), Object.assign({}, pb, {show:{pieces:['P', 'Q'], focus:'Q', labels:hLabels}}), Object.assign({}, sum, {show:{pieces:['P', 'Q'], labels:hLabels}})]},
          v:{label:'Cut up and down ✂️', line:`x1="${C * Us}" y1="-12" x2="${C * Us}" y2="${B * Us + 12}"`, done:`x1="${C * Us}" y1="0" x2="${C * Us}" y2="${B * Us}"`, show:{pieces:['V1', 'V2'], labels:vLabels}, said:'Two rectangles: A on the left and B on the right! ✂️',
            steps:[va, v1, v2, vs]}}});
        return [{type:'cut', figure:fc, q:'This L shape isn\'t a rectangle, so we can\'t just multiply. <b>Cut it into 2 rectangles!</b> ✂️ Tap a dashed line.', text:'Either way works.', cuts:['h', 'v']},
          Object.assign(H.unitStep('area', u, tot), {figure:fc})];
      }
      const total = {type:'number', figure:f, q:'What is the <b>area</b> of the whole shape?', answer:tot, wrong, hint:'Split it into rectangles A and B. Find each area, then add.', help:[pa, pb, sum], after:{q:'So A + B = ?'},
        explain:`Split it into 2 rectangles. A: ${B} rows of ${A} = ${a1}. B: ${D} rows of ${C} = ${a2}. Together: ${a1} + ${a2} = <b>${tot}</b>.`};
      return lv === 2 ? [total, H.unitStep('area', u, tot)] : [Object.assign(total, {show:{pieces:[]}, figure:Object.assign({}, f, {labels:f.labels.replace(/<text class="lt"[^>]*>[AB]<\/text>/g, '')})}), H.unitStep('area', u, tot)];
    }},

  /* remedy only (never in a session or check-up on its own): square units vs plain units */
  { id:'units', name:'Square units or units?', parent:'Uses square units for area and plain units for perimeter.', start:1, hidden:true,
    gen(r) {
      const u = r.pick(H.UNITS), c = r.int(3, 7), h = r.int(2, 4), g = H.grid(c, h, {top:`${c} ${u.ab}`, left:`${h} ${u.ab}`}), rows = Array.from({length:h}, (_, i) => 'r' + (i + 1));
      return [{type:'choice', figure:g, show:{pieces:rows}, q:`We counted the <b>squares inside</b>: ${c * h}. Is that ${c * h} ${u.many} or ${c * h} ${u.sq}?`, options:r.shuffle([`${c * h} ${u.many}`, `${c * h} ${u.sq}`]), answer:`${c * h} ${u.sq}`,
          hint:'We counted squares, so the unit has the word "square" in it.', wrong:{[`${c * h} ${u.many}`]:{tag:'unit-area', say:`The word "square" goes with squares: ${u.sq}.`}}, explain:`We counted squares, so the answer is in square units: <b>${c * h} ${u.sq}</b>.`},
        {type:'choice', figure:g, q:`We walked around the <b>edge</b>: ${2 * c + 2 * h}. Is that ${2 * c + 2 * h} ${u.many} or ${2 * c + 2 * h} ${u.sq}?`, options:r.shuffle([`${2 * c + 2 * h} ${u.many}`, `${2 * c + 2 * h} ${u.sq}`]), answer:`${2 * c + 2 * h} ${u.many}`,
          hint:'The edge is a line, not squares.', wrong:{[`${2 * c + 2 * h} ${u.sq}`]:{tag:'unit-perimeter', say:`A line around the edge isn't squares. No "square" in the unit: just ${u.many}.`}}, explain:`We measured a line around the edge, not squares, so it's <b>${2 * c + 2 * h} ${u.many}</b>.`}];
    }}
  ]
});
function N2(q, answer, hint) { return {type:'number', q, answer, hint}; }
})();
