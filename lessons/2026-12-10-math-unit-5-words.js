/* Math, Unit 5 (Area and Perimeter) math words: study guide, flashcards and practice test.
   Sent home 2026-12-10. The real test is Tuesday, December 22.
   Every number step that needs a times table or a multi-number sum carries `help` steps
   (Break it down 🧩) that build the answer one row or one side at a time. */
(() => {
/* small pictures like the ones on the study guide */
const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const grid = (x0, y0, cols, rows, c, cls = 'pf') => { let s = ''; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) s += `<rect class="${cls}" x="${x0 + x * c}" y="${y0 + y * c}" width="${c}" height="${c}"/>`; return s; };
const gapped = (x0, y0, cols, rows, c, gap) => { let s = ''; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) s += `<rect class="pf" x="${x0 + x * (c + gap)}" y="${y0 + y * (c + gap)}" width="${c}" height="${c}" rx="2"/>`; return s; };
const dots = (x0, y0, cols, rows, g) => { let s = ''; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) s += `<circle class="pd" cx="${x0 + x * g}" cy="${y0 + y * g}" r="${g * .34}"/>`; return s; };
const PIC = {
  area: svg(260, 110, grid(80, 10, 3, 2, 40)),
  perimeter: svg(260, 120, '<rect class="pl" x="60" y="25" width="140" height="70"/><rect class="pk" x="60" y="25" width="140" height="70" fill="none" style="stroke-width:5"/><text class="pt" x="130" y="18">4</text><text class="pt" x="130" y="114">4</text><text class="pt" x="46" y="66">2</text><text class="pt" x="214" y="66">2</text>'),
  length: svg(260, 110, '<rect class="pl" x="40" y="20" width="160" height="55"/><line class="pk" x1="40" y1="75" x2="200" y2="75"/><text class="pt" x="120" y="100">6 in</text><text class="pt" x="225" y="53">2 in</text>'),
  width: svg(260, 110, '<rect class="pl" x="40" y="20" width="160" height="55"/><line class="pk" x1="200" y1="20" x2="200" y2="75"/><text class="pt" x="120" y="100">6 in</text><text class="pt" x="225" y="53">2 in</text>'),
  sides: svg(260, 110, '<rect class="pl" x="40" y="20" width="160" height="55"/><text class="pt" x="120" y="100">6 in</text><text class="pt" x="225" y="53">2 in</text>'),
  measure: svg(260, 100, '<rect class="pl" x="20" y="50" width="220" height="30"/>' + [0,1,2,3,4,5].map(i => `<line class="pl" x1="${30 + i * 40}" y1="50" x2="${30 + i * 40}" y2="66"/><text class="pt" x="${30 + i * 40}" y="${78}" style="font-size:12px">${i}</text>`).join('') + '<rect class="pf" x="30" y="22" width="170" height="16" rx="3"/><path class="pl" d="M200 22l26 8-26 8z" style="fill:#fde68a"/>'),
  squareUnits: svg(260, 110, grid(70, 5, 4, 3, 32)),
  unitSquare: svg(260, 110, '<rect class="pf" x="100" y="20" width="50" height="50"/><text class="pt" x="125" y="92">1 unit</text><text class="pt" x="190" y="50">1 unit</text>'),
  tile: svg(260, 100, grid(60, 10, 4, 2, 36)),
  tileCheck: svg(260, 110, '<text class="pt" x="60" y="18" style="font-size:20px">A</text>' + grid(15, 28, 3, 2, 30) + '<text class="pt" x="195" y="18" style="font-size:20px">B</text>' + gapped(147, 28, 3, 2, 24, 10)),
  plane: svg(260, 90, '<circle class="pf" cx="55" cy="45" r="30"/><path class="pf" d="M130 15l32 60h-64z"/><rect class="pf" x="180" y="15" width="60" height="60"/>'),
  polygon: svg(260, 90, '<path class="pf" d="M50 15l32 60h-64z"/><rect class="pf" x="100" y="15" width="60" height="60"/><path class="pf" d="M210 12l32 23-12 40h-40l-12-40z"/>'),
  circle: svg(260, 80, '<circle class="pf" cx="130" cy="40" r="32"/>'),
  array: svg(260, 110, dots(70, 22, 4, 3, 34)),
  compose: svg(260, 90, '<path class="pf" d="M15 75V20l55 55z"/><path class="pf" d="M85 20h55v55z"/><text class="pt" x="165" y="54" style="font-size:24px">→</text><rect class="pf" x="190" y="20" width="55" height="55"/><line class="pl" x1="190" y1="20" x2="245" y2="75"/>'),
  decompose: svg(260, 110, grid(60, 10, 2, 1, 36) + grid(60, 46, 4, 2, 36) + '<line class="pk" x1="56" y1="46" x2="136" y2="46" style="stroke-dasharray:8 6"/>')
};

/* Part A answer letters (from the practice test) */
const SET1 = { A:'How wide something is. The width of a rectangle is the shorter side.', B:'To cover a space with no gaps and no overlaps.', C:'The amount of space inside a flat shape. We count the square units that cover it.', D:'The distance all the way around the outside of a flat shape.', E:'How long something is. The length of a rectangle is the longer side.' };
const SET2 = { A:'A square with sides that are each 1 unit long.', B:'Objects lined up in equal rows and columns that make a rectangle.', C:'To put parts together to make something new.', D:'A flat, closed shape with only straight sides.', E:'The units we use to measure area.' };
const match = (n, word, letter, hint, hint2) => ({type:'choice', q:`${n}. <b>${word}</b>: which letter matches?`, options:'choices-left', answer:letter, mark:{[letter]: `${n}. ${word}`}, hint, hint2, yes:`Write <b>${letter}</b> in the box next to ${word}.`});

/* learn a word: say it, look at the picture, tap the meaning (short options so there is less to read) */
const learn = (word, pic, options, k, tip, hint) => ({type:'choice', pic, q:`<b>${word}</b>: what does it mean?`, text:`Say "${word}" out loud. Look at the picture. Then tap the meaning.`, options, answer:options[k], yes:tip, hint});
/* a quick picture check between words */
const check = (q, pic, options, answer, yes, hint) => ({type:'choice', q, pic, options, answer, yes, hint});

/* Sam's fence: labels that change as she walks around it. sides found so far, which sides are walked (red), and the running sum */
const fence = (bottom, left, walked, sum) => {
  const side = {top:'x1="0" y1="0" x2="200" y2="0"', right:'x1="200" y1="0" x2="200" y2="120"', bottom:'x1="200" y1="120" x2="0" y2="120"', left:'x1="0" y1="120" x2="0" y2="0"'};
  return walked.map(w => `<line ${side[w]} style="stroke:#e11d48;stroke-width:9;stroke-linecap:round"/>`).join('')
    + `<text class="lb" x="100" y="-14">5 feet</text><text class="lb" x="210" y="66" style="text-anchor:start">3 feet</text>`
    + `<text class="lb" x="100" y="146">${bottom} feet</text><text class="lb" x="-12" y="66" style="text-anchor:end">${left} feet</text>`
    + (sum ? `<text class="lt" x="100" y="70">${sum}</text>` : '');
};

/* Leo's squares: 2 rows of 4 with gaps between them */
let leo = ''; for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) leo += `<rect x="${x * 62}" y="${y * 62}" width="50" height="50" rx="3" fill="#93c5fd" stroke="var(--line)" stroke-width="3"/>`;

/* rows of a grid, so "3 × 4" can be built one row at a time */
const rows = (w, h, color) => { const o = {all:{x:0,y:0,w,h,color,label:'all'}}; ['blue','orange','green','pink'].slice(0, h).forEach((c, y) => o['r' + (y + 1)] = {x:0,y,w,h:1,color:c,label:'row ' + (y + 1)}); o.r12 = {x:0,y:0,w,h:2,color:'blue',label:'rows 1 and 2'}; return o; };

registerLesson({
  id: '2026-12-10-math-unit-5-words',
  date: '2026-12-10',
  test: '2026-12-22',
  done: true,   // the real test was taken 2026-12-22; daily practice for this unit is now in practice/area-perimeter.js
  links: [   // the teacher's optional review game (sent 2026-12-21, the night before the test)
    {tab:'Review game', title:'Area and perimeter Blooket 🎮', url:'https://play.blooket.com/play?hwId=6b22a3a0be579b25520aee57',
      text:'A fun review game from your teacher. Type just your first name if it asks.'}
  ],   // the real test; the home card says to practise until then instead of showing the date it came home
  subject: 'Math',
  title: 'Unit 5 math words: practice test',
  intro: 'The real test is Tuesday, December 22. Practise a little every day until then: learn the words first, then try the practice test!',
  problems: [

  /* ---------- Learn: measuring words ---------- */
  { id:'learn-measuring', tab:'Learn 1', title:'Learn the measuring words',
    steps: [
      {type:'start', title:'Measuring words 📏', text:'8 words. For each one: say it out loud, look at the picture, then tap what it means. Go slow, you\'ve got this!'},
      learn('Area', PIC.area, ['The space INSIDE a flat shape','The distance AROUND a shape','The long side of a shape'], 0,
        'Area covers the <b>INSIDE</b>. We count the square units that cover it.', 'The blue squares fill up the inside of the shape. Which meaning is about the inside?'),
      learn('Perimeter', PIC.perimeter, ['The space INSIDE a shape','The distance all the way AROUND the outside','How wide something is'], 1,
        'Perimeter goes <b>AROUND</b> the outside, like a fence around a yard.', 'Follow the red line with your finger. Where does it go?'),
      check('Don\'t mix them up! A carpet covers the whole floor of a room. Is that <b>area</b> or <b>perimeter</b>?', null, ['Area','Perimeter'], 'Area',
        'The carpet covers the INSIDE, so that is area.', 'Does the carpet cover the inside, or go around the outside?'),
      check('A fence goes around a yard. Is that <b>area</b> or <b>perimeter</b>?', null, ['Area','Perimeter'], 'Perimeter',
        'A fence goes AROUND the outside, so that is perimeter.', 'Does a fence cover the inside, or go around the outside?'),
      learn('Length', PIC.length, ['How LONG something is. The longer side.','How WIDE something is. The shorter side.','One square that is 1 unit on each side'], 0,
        'Length is the <b>LONG</b> side. Length sounds like long!', 'Trace the red side with your finger. Is it the long side or the short side?'),
      learn('Width', PIC.width, ['How LONG something is. The longer side.','To cover a space with no gaps','How WIDE something is. The shorter side.'], 2,
        'Width is the <b>SHORT</b> side.', 'Trace the red side with your finger. Is it the long side or the short side?'),
      check('Look at this rectangle. Which side is the <b>width</b>?', PIC.sides, ['6 in','2 in'], '2 in',
        'Width is the SHORT side, so it is 2 in. The length is the long side, 6 in.', 'Width is the SHORT side. Which number is smaller?'),
      learn('Measure', PIC.measure, ['To put parts together','To find out how big or long something is with a tool, like a ruler','Things lined up in rows'], 1,
        'You <b>measure</b> with a ruler!', 'What tool is under the pencil?'),
      learn('Square units', PIC.squareUnits, ['The distance around a shape','One square that is 1 unit on each side','The units we use to measure area'], 2,
        'Square units tell <b>HOW MANY</b> squares. "The rug is 12 square units."', 'We count lots of squares to find area. Which answer talks about area?'),
      learn('Unit square', PIC.unitSquare, ['A square with sides that are each 1 unit long','The units we use to measure area','A flat shape with straight sides'], 0,
        'A unit square is <b>ONE</b> square.', 'It is just ONE little square.'),
      check('Don\'t mix them up! Is a <b>unit square</b> one square, or how many squares?', null, ['One square','How many squares'], 'One square',
        'A unit square is ONE square. Square units tell how many.', 'Remember the picture of a unit square. Was it a single little square, or a big group of them?'),
      learn('Tile', PIC.tile, ['To break something into parts','To cover a space with NO gaps and NO overlaps','How wide something is'], 1,
        'Like tiles on a floor: <b>no gaps, no overlaps</b>!', 'Think of tiles on a kitchen floor. Are there empty spaces between them?'),
      check('Which picture shows <b>tiling</b>?', PIC.tileCheck, ['A','B'], 'A',
        'A has no gaps. B has empty spaces between the squares, so B is NOT tiled.', 'Tiling means NO gaps. Which picture has no empty space between the squares?'),
      {type:'end', title:'Great job! 🎉', text:'You learned all 8 measuring words. Try <b>Learn 2</b> next for the shape words!'}
    ]},

  /* ---------- Learn: shape words ---------- */
  { id:'learn-shape', tab:'Learn 2', title:'Learn the shape words',
    steps: [
      {type:'start', title:'Shape words 🔺', text:'5 words. Say each one out loud, look at the picture, then tap what it means!'},
      learn('Plane figure', PIC.plane, ['Things lined up in rows and columns','A flat, closed shape you can draw on paper','To break something apart'], 1,
        'Circles, triangles and squares are all <b>plane figures</b>. Plane means flat!', 'A circle, a triangle and a square: they are all flat shapes you can draw.'),
      learn('Polygon', PIC.polygon, ['A flat, closed shape with only STRAIGHT sides','A shape with curvy sides','The space inside a shape'], 0,
        'A <b>polygon</b> has only straight sides.', 'Run your finger along each side. Are the sides straight or curvy?'),
      check('Is a <b>circle</b> a polygon?', PIC.circle, ['Yes','No'], 'No',
        'A circle is curvy. It is a plane figure, but NOT a polygon.', 'A polygon has only straight sides. Does a circle have any straight sides?'),
      learn('Rectangular array', PIC.array, ['To put parts together','Objects lined up in equal rows and columns that make a rectangle','How long something is'], 1,
        'Rows and columns of dots make a <b>rectangular array</b>.', 'Look at the dots. How are they lined up?'),
      learn('Compose', PIC.compose, ['To break something into smaller parts','To cover a space','To put parts TOGETHER to make something new'], 2,
        '<b>Compose</b> means PUT TOGETHER.', 'Two triangles go together and make a square.'),
      learn('Decompose', PIC.decompose, ['To put parts together','To break something into smaller parts. The parts together still make the whole.','To measure with a ruler'], 1,
        '<b>Decompose</b> means BREAK APART. You did this with the L shape in Lesson 7!', '"De" at the start means the opposite. What is the opposite of putting together?'),
      check('You cut an L shape into two rectangles. Did you <b>compose</b> or <b>decompose</b> it?', PIC.decompose, ['Compose','Decompose'], 'Decompose',
        'Breaking apart is decompose.', 'Did you put parts together, or break something apart?'),
      check('Two triangles go together and make a square. Is that <b>compose</b> or <b>decompose</b>?', PIC.compose, ['Compose','Decompose'], 'Compose',
        'Putting together is compose.', 'Are the triangles being put together, or broken apart?'),
      {type:'end', title:'Great job! 🎉', text:'You learned all the shape words. Now try the practice test: <b>Part A, Set 1</b>!'}
    ]},

  /* ---------- Part A, Set 1 ---------- */
  { id:'part-a-set-1', tab:'Part A · Set 1', title:'Match it! Set 1', choices:SET1,
    steps: [
      {type:'start', title:'Part A: Match it! (Set 1)', text:'Read each word. Then find the meaning below that matches it. Each letter is used one time.'},
      match(1, 'Area', 'C', 'Area covers the INSIDE. Find the meaning that talks about the space inside.', 'Look for the meaning with the words "square units" in it.'),
      match(2, 'Perimeter', 'D', 'Perimeter goes AROUND the outside. Find the meaning that says "around".'),
      match(3, 'Length', 'E', 'Length is the LONG side. Find the meaning that says "how long".'),
      match(4, 'Width', 'A', 'Width is the SHORT side. Find the meaning that says "how wide".'),
      match(5, 'Tile', 'B', 'Tiles cover a floor with no empty spaces. Find the meaning that says "no gaps".'),
      {type:'end', title:'Set 1 done! 🎉', text:'Now write each letter in the boxes on your paper. Then try <b>Set 2</b>!'}
    ]},

  /* ---------- Part A, Set 2 ---------- */
  { id:'part-a-set-2', tab:'Part A · Set 2', title:'Match it! Set 2', choices:SET2,
    steps: [
      {type:'start', title:'Part A: Match it! (Set 2)', text:'Set 2 has its own letters. Read each word and find the meaning that matches.'},
      match(6, 'Compose', 'C', 'Compose means PUT TOGETHER. Find the meaning that says "put parts together".'),
      match(7, 'Polygon', 'D', 'A polygon is a shape with only straight sides. Find the meaning about a shape.'),
      match(8, 'Rectangular Array', 'B', 'An array is things lined up in rows. Find the meaning that says "rows and columns".'),
      match(9, 'Square Units', 'E', 'Square units tell HOW MANY squares. We use them to measure area.', 'Find the meaning with the word "area" in it.'),
      match(10, 'Unit Square', 'A', 'A unit square is ONE square. Find the meaning that says "a square".'),
      {type:'end', title:'Part A done! 🎉', text:'Write each letter in the boxes on your paper. Then try <b>Part B</b>!'}
    ]},

  /* ---------- Part B 1: Mia's rug ---------- */
  { id:'part-b-1', tab:'Part B · 1', title:"Mia's rug",
    figure: { unit:50, viewBox:'-20 -20 240 190', area:['all'], pieces:rows(4, 3, 'teal'), outline:'M0 0H200V150H0Z' },
    steps: [
      {type:'start', show:{pieces:['all']}, title:"1. Mia's rug 🧶", text:'Mia covered her rug with unit squares. What is the area of the rug?'},
      {type:'number', show:{pieces:['all']}, q:'How many unit squares are in <b>one row</b> (going across)?', answer:4,
        hint:'Put your finger on the top row and touch each square as you count.', hint2:'I numbered the squares in a row for you! 👀', count:{how:'row', piece:'all'}},
      {type:'number', show:{pieces:['all']}, q:'How many <b>rows</b> are there (going down)?', answer:3,
        hint:'Count the rows from top to bottom.', hint2:'I numbered the rows for you! 👀', count:{how:'col', piece:'all'}},
      {type:'number', show:{pieces:['r1','r2','r3']}, q:'3 rows of 4 squares. 3 × 4 = ?', text:'Not sure? Tap <b>Break it down</b> and we\'ll build it one row at a time.', answer:12, log:'Area: 3 × 4 = 12 square units',
        after:{q:'So 3 rows of 4 is 4 + 4 + 4. That means 3 × 4 = ?', text:''},
        yes:'3 × 4 is the same as 4 + 4 + 4. Multiplying is adding the same number again and again!',
        help:[
          {type:'number', show:{pieces:['r1','r2']}, q:'Let\'s build it one row at a time! 🧱 {r1} has 4 squares. Add {r2}: 4 + 4 = ?', answer:8,
            hint:'4 + 4 is a double. Count all the coloured squares with your finger.', hint2:'I numbered the squares in the first 2 rows. Count them! 👀', count:{how:'piece', piece:'r12'}},
          {type:'number', show:{pieces:['r1','r2','r3']}, q:'2 rows made 8. Now add {r3}: 8 + 4 = ?', answer:12,
            hint:'Start at 8 and count up 4 more on your fingers.', hint2:'I numbered every square. Count them all! 👀', count:{how:'all'}}
        ]},
      {type:'end', show:{pieces:['all']}, title:'You did it! 🎉', text:'Write your number on the <b>Area</b> line on your paper. The words "square units" are already there for you.'}
    ]},

  /* ---------- Part B 2: Sam's fence ---------- */
  { id:'part-b-2', tab:'Part B · 2', title:"Sam's fence",
    figure: { unit:40, viewBox:'-80 -40 340 210', area:[], pieces:{}, pre:'<rect x="0" y="0" width="200" height="120" rx="4" fill="#22c55e" opacity=".45"/>', outline:'M0 0H200V120H0Z',
      labels:fence('?', '?', [], '') },
    steps: [
      {type:'start', title:"2. Sam's fence 🏡", text:'Sam wants to put a fence around his garden. How many feet of fence does he need?'},
      {type:'choice', q:'A fence goes <b>around</b> the garden. Should Sam find the area or the perimeter?', options:['AREA','PERIMETER'], answer:'PERIMETER', log:'Circle: PERIMETER',
        hint:'Area covers the INSIDE. Perimeter goes AROUND the outside. Where does a fence go?', yes:'A fence goes AROUND, so it is perimeter. Circle it on your paper! ⭕'},
      {type:'choice', q:'Only 2 sides have numbers. The <b>bottom</b> side is across from the top side. How long is the bottom?', options:['3 feet','5 feet','8 feet'], answer:'5 feet',
        hint:'In a rectangle, the sides across from each other are the same length. Look at the top side.', yes:'Across from each other means the same length.'},
      {type:'choice', show:{labels:fence(5, '?', [], '')}, q:'The <b>left</b> side is across from the right side. How long is the left side?', options:['3 feet','5 feet','8 feet'], answer:'3 feet',
        hint:'Sides across from each other are the same length. What number is on the right?'},
      {type:'number', show:{labels:fence(5, 3, ['top','right'], '5 + 3')}, q:'Now let\'s <b>walk around</b> the fence! 🚶 Start on top: 5. Walk down the right side: 5 + 3 = ?', answer:8,
        hint:'Start at 5 and count up 3 more on your fingers.', hint2:'5, then 3 more. Count: 6, 7, …'},
      {type:'number', show:{labels:fence(5, 3, ['top','right','bottom'], '8 + 5')}, q:'We have 8 so far. Walk along the bottom: 8 + 5 = ?', answer:13,
        hint:'Make a ten! 8 + 2 = 10. Then add the 3 that are left over.', hint2:'Start at 8 and count up 5 more on your fingers.'},
      {type:'number', show:{labels:fence(5, 3, ['top','right','bottom','left'], '13 + 3')}, q:'We have 13 so far. Walk up the left side: 13 + 3 = ?', answer:16, log:'Perimeter: 5 + 3 + 5 + 3 = 16 feet',
        hint:'Start at 13 and count up 3 more on your fingers.', hint2:'13, then 3 more. Count: 14, 15, …',
        yes:'You walked all the way around! That is the perimeter.'},
      {type:'choice', show:{labels:fence(5, 3, ['top','right','bottom','left'], '16 feet')}, q:'Watch out! Should we <b>multiply</b> 5 × 3 for a fence?', options:['Yes','No'], answer:'No',
        hint:'Multiplying finds the squares INSIDE (area). Does the fence cover the inside?', yes:'5 × 3 would be the area. A fence needs the perimeter!'},
      {type:'end', show:{labels:fence(5, 3, ['top','right','bottom','left'], '16 feet')}, title:'You did it! 🎉', text:'On your paper: circle the right word, and write how many feet of fence Sam needs.'}
    ]},

  /* ---------- Part B 3: the array ---------- */
  { id:'part-b-3', tab:'Part B · 3', title:'The dot array',
    figure: { unit:46, dots:true, viewBox:'-20 -20 270 178', area:['all'], pieces:rows(5, 3, 'blue'), outline:'' },
    steps: [
      {type:'start', show:{pieces:['all']}, title:'3. The rectangular array ⚫', text:'Look at this rectangular array. Let\'s write a multiplication sentence that tells about it.'},
      {type:'number', show:{pieces:['all']}, q:'How many <b>rows</b> are there (lines going across)?', answer:3,
        hint:'A row goes side to side. Count the rows from top to bottom.', hint2:'I numbered the rows for you! 👀', count:{how:'col', piece:'all'}},
      {type:'number', show:{pieces:['all']}, q:'How many dots are in <b>each row</b>?', answer:5,
        hint:'Put your finger on the top row. Count the dots going across.', hint2:'I numbered the dots in a row for you! 👀', count:{how:'row', piece:'all'}},
      {type:'number', show:{pieces:['r1','r2','r3']}, q:'3 rows of 5 dots. 3 × 5 = ?', text:'Not sure? Tap <b>Break it down</b> and we\'ll count it one row at a time.', answer:15, log:'3 × 5 = 15',
        after:{q:'So 3 rows of 5 is 5 + 5 + 5. That means 3 × 5 = ?', text:''},
        yes:'Counting by 5s is a fast way: 5, 10, 15!',
        help:[
          {type:'number', show:{pieces:['r1','r2']}, q:'One row at a time! {r1} has 5 dots. Add {r2}: 5 + 5 = ?', answer:10,
            hint:'5 + 5 is a double, like two hands of fingers. ✋✋', hint2:'I numbered the dots in the first 2 rows. Count them! 👀', count:{how:'piece', piece:'r12'}},
          {type:'number', show:{pieces:['r1','r2','r3']}, q:'2 rows made 10. Now add {r3}: 10 + 5 = ?', answer:15,
            hint:'Start at 10 and count up 5 more on your fingers.', hint2:'I numbered every dot. Count them all! 👀', count:{how:'all'}}
        ]},
      {type:'end', show:{pieces:['all']}, title:'You did it! 🎉', text:'Write your multiplication sentence on the lines: rows × dots in each row = all the dots.'}
    ]},

  /* ---------- Part B 4: Leo's tiles ---------- */
  { id:'part-b-4', tab:'Part B · 4', title:"Leo's rectangle",
    figure: { unit:62, viewBox:'-20 -20 278 154', area:[], pieces:{}, pre:leo, outline:'' },
    steps: [
      {type:'start', title:"4. Leo's rectangle 🔲", text:'Leo says he <b>tiled</b> this rectangle with unit squares. Is he right?'},
      {type:'choice', q:'Look closely <b>between</b> Leo\'s squares. What do you see?', options:['Empty spaces (gaps)','The squares touch, no spaces'], answer:'Empty spaces (gaps)',
        hint:'Look at the lines between the squares. Is there white space between them?'},
      {type:'choice', q:'What does <b>tile</b> mean?', options:['Cover a space with no gaps and no overlaps','Put squares anywhere you want','Go around the outside'], answer:'Cover a space with no gaps and no overlaps',
        hint:'Think of tiles on a kitchen floor. Are there empty spaces between them?'},
      {type:'choice', q:'So, did Leo <b>tile</b> the rectangle?', options:['YES','NO'], answer:'NO', log:'Circle: NO',
        hint:'Tiling means no gaps. Do Leo\'s squares have gaps?', yes:'Circle it on your paper! ⭕'},
      {type:'choice', q:'Which math word should you use to explain?', options:['Perimeter','Tile','Polygon'], answer:'Tile',
        hint:'The question is about covering a space with squares. Which word means that?'},
      {type:'end', title:'You did it! 🎉', text:'Now write 1 or 2 sentences on your paper <b>in your own words</b>. Use the word <b>tile</b>, and tell what is wrong with Leo\'s squares.'}
    ]}
  ]
});
})();
