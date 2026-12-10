/* Math, Unit 5 (Area and Perimeter) math words: study guide, flashcards and practice test.
   Sent home 2026-12-10. The real test is Tuesday, December 22. */
(() => {
/* small pictures like the ones on the study guide */
const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const grid = (x0, y0, cols, rows, c, cls = 'pf') => { let s = ''; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) s += `<rect class="${cls}" x="${x0 + x * c}" y="${y0 + y * c}" width="${c}" height="${c}"/>`; return s; };
const dots = (x0, y0, cols, rows, g) => { let s = ''; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) s += `<circle class="pd" cx="${x0 + x * g}" cy="${y0 + y * g}" r="${g * .34}"/>`; return s; };
const PIC = {
  area: svg(260, 110, grid(80, 10, 3, 2, 40)),
  perimeter: svg(260, 120, '<rect class="pl" x="60" y="25" width="140" height="70"/><rect class="pk" x="60" y="25" width="140" height="70" fill="none" style="stroke-width:5"/><text class="pt" x="130" y="18">4</text><text class="pt" x="130" y="114">4</text><text class="pt" x="46" y="66">2</text><text class="pt" x="214" y="66">2</text>'),
  length: svg(260, 110, '<rect class="pl" x="40" y="20" width="160" height="55"/><line class="pk" x1="40" y1="75" x2="200" y2="75"/><text class="pt" x="120" y="100">6 in</text><text class="pt" x="225" y="53">2 in</text>'),
  width: svg(260, 110, '<rect class="pl" x="40" y="20" width="160" height="55"/><line class="pk" x1="200" y1="20" x2="200" y2="75"/><text class="pt" x="120" y="100">6 in</text><text class="pt" x="225" y="53">2 in</text>'),
  measure: svg(260, 100, '<rect class="pl" x="20" y="50" width="220" height="30"/>' + [0,1,2,3,4,5].map(i => `<line class="pl" x1="${30 + i * 40}" y1="50" x2="${30 + i * 40}" y2="66"/><text class="pt" x="${30 + i * 40}" y="${78}" style="font-size:12px">${i}</text>`).join('') + '<rect class="pf" x="30" y="22" width="170" height="16" rx="3"/><path class="pl" d="M200 22l26 8-26 8z" style="fill:#fde68a"/>'),
  squareUnits: svg(260, 110, grid(70, 5, 4, 3, 32)),
  unitSquare: svg(260, 110, '<rect class="pf" x="100" y="20" width="50" height="50"/><text class="pt" x="125" y="92">1 unit</text><text class="pt" x="190" y="50">1 unit</text>'),
  tile: svg(260, 100, grid(60, 10, 4, 2, 36)),
  plane: svg(260, 90, '<circle class="pf" cx="55" cy="45" r="30"/><path class="pf" d="M130 15l32 60h-64z"/><rect class="pf" x="180" y="15" width="60" height="60"/>'),
  polygon: svg(260, 90, '<path class="pf" d="M50 15l32 60h-64z"/><rect class="pf" x="100" y="15" width="60" height="60"/><path class="pf" d="M210 12l32 23-12 40h-40l-12-40z"/>'),
  array: svg(260, 110, dots(70, 22, 4, 3, 34)),
  compose: svg(260, 90, '<path class="pf" d="M15 75V20l55 55z"/><path class="pf" d="M85 20h55v55z"/><text class="pt" x="165" y="54" style="font-size:24px">→</text><rect class="pf" x="190" y="20" width="55" height="55"/><line class="pl" x1="190" y1="20" x2="245" y2="75"/>'),
  decompose: svg(260, 110, grid(60, 10, 2, 1, 36) + grid(60, 46, 4, 2, 36) + '<line class="pk" x1="56" y1="46" x2="136" y2="46" style="stroke-dasharray:8 6"/>')
};

/* Part A answer letters (from the practice test) */
const SET1 = { A:'How wide something is. The width of a rectangle is the shorter side.', B:'To cover a space with no gaps and no overlaps.', C:'The amount of space inside a flat shape. We count the square units that cover it.', D:'The distance all the way around the outside of a flat shape.', E:'How long something is. The length of a rectangle is the longer side.' };
const SET2 = { A:'A square with sides that are each 1 unit long.', B:'Objects lined up in equal rows and columns that make a rectangle.', C:'To put parts together to make something new.', D:'A flat, closed shape with only straight sides.', E:'The units we use to measure area.' };
const match = (n, word, letter, hint, hint2) => ({type:'choice', q:`${n}. <b>${word}</b>: which letter matches?`, options:'choices-left', answer:letter, mark:{[letter]: `${n}. ${word}`}, hint, hint2, yes:`Write <b>${letter}</b> in the box next to ${word}.`});

const learn = (word, pic, options, answer, tip, hint) => ({type:'choice', pic, q:`What does <b>${word}</b> mean?`, options, answer, yes:tip, hint});

/* Leo's squares: 2 rows of 4 with gaps between them */
let leo = ''; for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) leo += `<rect x="${x * 62}" y="${y * 62}" width="50" height="50" rx="3" fill="#93c5fd" stroke="var(--line)" stroke-width="3"/>`;

registerLesson({
  id: '2026-12-10-math-unit-5-words',
  date: '2026-12-10',
  subject: 'Math',
  title: 'Unit 5 math words: practice test',
  intro: 'The real test is Tuesday, December 22. Learn the words first, then try the practice test!',
  problems: [

  /* ---------- Learn: measuring words ---------- */
  { id:'learn-measuring', tab:'Learn 1', title:'Learn the measuring words',
    steps: [
      {type:'start', title:'Measuring words 📏', text:'Let\'s learn 8 measuring words. Read each word, look at the picture, and pick what it means!'},
      learn('area', PIC.area, ['The space inside a flat shape. We count the squares that cover it.','The distance all the way around a shape.','How long something is.'], 'The space inside a flat shape. We count the squares that cover it.', 'Remember: <b>area covers the INSIDE</b>.', 'Look at the picture. The squares are filling up the inside.'),
      learn('perimeter', PIC.perimeter, ['How wide something is.','The distance all the way around the outside of a shape.','The space inside a flat shape.'], 'The distance all the way around the outside of a shape.', 'Remember: <b>perimeter goes AROUND the outside</b>, like a fence.', 'Look at the picture. The red line goes all the way around.'),
      learn('length', PIC.length, ['How long something is. It is the longer side.','How wide something is. It is the shorter side.','A square that is 1 unit on each side.'], 'How long something is. It is the longer side.', 'Remember: <b>length is the LONG side</b>.', 'The word length sounds like long!'),
      learn('width', PIC.width, ['To cover a space with no gaps.','How long something is. It is the longer side.','How wide something is. It is the shorter side.'], 'How wide something is. It is the shorter side.', 'Remember: <b>width is the SHORT side</b>.', 'The word width sounds like wide. Look at the red side in the picture.'),
      learn('measure', PIC.measure, ['To find out how big or how long something is with a tool, like a ruler.','To put parts together.','Things lined up in rows.'], 'To find out how big or how long something is with a tool, like a ruler.', 'You <b>measure</b> with a ruler!', 'Look at the picture. What tool is next to the pencil?'),
      learn('square units', PIC.squareUnits, ['One square that is 1 unit on each side.','The units we use to measure area.','The distance around a shape.'], 'The units we use to measure area.', 'Remember: <b>square units tell HOW MANY squares</b>.', 'We count lots of squares to find area. Which answer talks about area?'),
      learn('unit square', PIC.unitSquare, ['A square with sides that are each 1 unit long.','The units we use to measure area.','A flat shape with straight sides.'], 'A square with sides that are each 1 unit long.', 'Remember: <b>a unit square is ONE square</b>.', 'Look at the picture. It is just one little square.'),
      learn('tile', PIC.tile, ['To break something into parts.','To cover a space with no gaps and no overlaps.','How wide something is.'], 'To cover a space with no gaps and no overlaps.', 'Like tiles on a floor: <b>no gaps, no overlaps</b>!', 'Think of tiles on a kitchen floor. Are there any empty spaces between them?'),
      {type:'choice', q:'Don\'t mix them up! A carpet covers the whole floor of a room. Is that <b>area</b> or <b>perimeter</b>?', options:['Area','Perimeter'], answer:'Area', yes:'The carpet covers the INSIDE.', hint:'Does the carpet cover the inside, or go around the outside?'},
      {type:'choice', q:'Don\'t mix them up! Is a <b>unit square</b> one square, or how many squares?', options:['One square','How many squares'], answer:'One square', yes:'A unit square is ONE square. Square units tell how many.', hint:'Look at the picture of a unit square again in your mind. How many squares was it?'},
      {type:'end', title:'Great job! 🎉', text:'You learned all 8 measuring words. Try <b>Learn 2</b> next for the shape words!'}
    ]},

  /* ---------- Learn: shape words ---------- */
  { id:'learn-shape', tab:'Learn 2', title:'Learn the shape words',
    steps: [
      {type:'start', title:'Shape words 🔺', text:'Now let\'s learn 5 shape words. Look at each picture and pick what the word means!'},
      learn('plane figure', PIC.plane, ['A flat, closed shape you can draw on paper.','Things lined up in rows and columns.','To break something apart.'], 'A flat, closed shape you can draw on paper.', 'Circles, triangles and squares are all <b>plane figures</b>.', 'Look at the picture: a circle, a triangle and a square. They are all flat shapes.'),
      learn('polygon', PIC.polygon, ['A shape with curvy sides.','A flat, closed shape with only straight sides.','The space inside a shape.'], 'A flat, closed shape with only straight sides.', 'A circle is <b>not</b> a polygon, because it is curvy!', 'Look at the sides of the shapes in the picture. Are they straight or curvy?'),
      learn('rectangular array', PIC.array, ['To put parts together.','How long something is.','Objects lined up in equal rows and columns that make a rectangle.'], 'Objects lined up in equal rows and columns that make a rectangle.', 'Rows and rows of dots make a <b>rectangular array</b>.', 'Look at the dots. How are they lined up?'),
      learn('compose', PIC.compose, ['To put parts together to make something new.','To break something into smaller parts.','To cover a space.'], 'To put parts together to make something new.', 'Remember: <b>compose means PUT TOGETHER</b>.', 'Look at the picture. Two triangles go together and make a square.'),
      learn('decompose', PIC.decompose, ['To put parts together.','To break something into smaller parts. The parts together are the same as the whole.','To measure with a ruler.'], 'To break something into smaller parts. The parts together are the same as the whole.', 'Remember: <b>decompose means BREAK APART</b>. You did this with the L shape!', '"De" at the start means the opposite. What is the opposite of putting together?'),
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
    figure: { unit:50, viewBox:'-20 -20 240 190', area:['rug'], pieces:{ rug:{x:0,y:0,w:4,h:3,color:'teal',label:'rug'} }, outline:'M0 0H200V150H0Z' },
    steps: [
      {type:'start', show:{pieces:['rug']}, title:"1. Mia's rug 🧶", text:'Mia covered her rug with unit squares. What is the area of the rug?'},
      {type:'number', show:{pieces:['rug']}, q:'How many unit squares are in <b>one row</b> (going across)?', answer:4,
        hint:'Put your finger on the top row. Count the squares going across.', hint2:'I numbered the squares in a row for you! 👀', count:{how:'row', piece:'rug'}},
      {type:'number', show:{pieces:['rug']}, q:'How many <b>rows</b> are there (going down)?', answer:3,
        hint:'Count the rows from top to bottom.', hint2:'I numbered the rows for you! 👀', count:{how:'col', piece:'rug'}},
      {type:'number', show:{pieces:['rug']}, q:'3 rows of 4 squares: 3 × 4 = ?', answer:12, log:'Area: 3 × 4 = 12 square units',
        hint:'Count by 4s three times: 4, 8 … one more!', hint2:'Count every square. I numbered them for you! 👀', count:{how:'all'}},
      {type:'end', show:{pieces:['rug']}, title:'You did it! 🎉', text:'Write your number on the <b>Area</b> line on your paper. The words "square units" are already there for you.'}
    ]},

  /* ---------- Part B 2: Sam's fence ---------- */
  { id:'part-b-2', tab:'Part B · 2', title:"Sam's fence",
    figure: { unit:40, viewBox:'-80 -40 340 210', area:['garden'], pieces:{ garden:{x:0,y:0,w:5,h:3,color:'green',label:'garden'} }, outline:'M0 0H200V120H0Z',
      labels:'<text class="lb" x="100" y="-14">5 feet</text><text class="lb" x="210" y="66" style="text-anchor:start">3 feet</text><text class="lb" x="100" y="146">? feet</text><text class="lb" x="-12" y="66" style="text-anchor:end">? feet</text>' },
    steps: [
      {type:'start', show:{pieces:['garden']}, title:"2. Sam's fence 🏡", text:'Sam wants to put a fence around his garden. How many feet of fence does he need?'},
      {type:'choice', show:{pieces:['garden']}, q:'A fence goes <b>around</b> the garden. Should Sam find the area or the perimeter?', options:['AREA','PERIMETER'], answer:'PERIMETER', log:'Circle: PERIMETER',
        hint:'Area covers the INSIDE. Perimeter goes AROUND the outside. Where does a fence go?', yes:'A fence goes AROUND, so it is perimeter. Circle it on your paper! ⭕'},
      {type:'choice', show:{pieces:['garden']}, q:'The <b>bottom</b> side is across from the top side. How long is the bottom?', options:['3 feet','5 feet','8 feet'], answer:'5 feet',
        hint:'In a rectangle, the sides across from each other are the same length. Look at the top side.'},
      {type:'choice', show:{pieces:['garden']}, q:'The <b>left</b> side is across from the right side. How long is the left side?', options:['3 feet','5 feet','8 feet'], answer:'3 feet',
        hint:'The left side matches the right side. Look at the right side.'},
      {type:'number', show:{pieces:['garden']}, q:'Add <b>all 4 sides</b>: 5 + 3 + 5 + 3 = ?', answer:16, log:'Perimeter: 5 + 3 + 5 + 3 = 16 feet',
        hint:'Add the two 5s first: 5 + 5 = 10. Then the two 3s: 3 + 3 = 6. Now add those together!'},
      {type:'choice', show:{pieces:['garden']}, q:'Watch out! Should we <b>multiply</b> 5 × 3 for a fence?', options:['Yes','No'], answer:'No',
        hint:'Multiplying finds the squares INSIDE (area). Does the fence cover the inside?', yes:'5 × 3 would be the area. A fence needs the perimeter!'},
      {type:'end', show:{pieces:['garden']}, title:'You did it! 🎉', text:'On your paper: circle the right word, and write how many feet of fence Sam needs.'}
    ]},

  /* ---------- Part B 3: the array ---------- */
  { id:'part-b-3', tab:'Part B · 3', title:'The dot array',
    figure: { unit:46, dots:true, viewBox:'-20 -20 270 178', area:['dots'], pieces:{ dots:{x:0,y:0,w:5,h:3,color:'blue',label:'dots'} }, outline:'' },
    steps: [
      {type:'start', show:{pieces:['dots']}, title:'3. The rectangular array ⚫', text:'Look at this rectangular array. Let\'s write a multiplication sentence that tells about it.'},
      {type:'number', show:{pieces:['dots']}, q:'How many <b>rows</b> are there (lines going across)?', answer:3,
        hint:'A row goes side to side. Count the rows from top to bottom.', hint2:'I numbered the rows for you! 👀', count:{how:'col', piece:'dots'}},
      {type:'number', show:{pieces:['dots']}, q:'How many dots are in <b>each row</b>?', answer:5,
        hint:'Put your finger on the top row. Count the dots going across.', hint2:'I numbered the dots in a row for you! 👀', count:{how:'row', piece:'dots'}},
      {type:'number', show:{pieces:['dots']}, q:'3 rows of 5 dots: 3 × 5 = ?', answer:15, log:'3 × 5 = 15',
        hint:'Count by 5s three times: 5, 10 … one more!', hint2:'Count every dot. I numbered them for you! 👀', count:{how:'all'}},
      {type:'end', show:{pieces:['dots']}, title:'You did it! 🎉', text:'Write your multiplication sentence on the lines: rows × dots in each row = all the dots.'}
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
