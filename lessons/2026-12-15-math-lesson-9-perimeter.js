/* Math, Area and Perimeter Lesson 9 homework: Find the Perimeter of Polygons (sent home 2026-12-15).
   Already handed in, so it is marked done; it stays here for practice.
   Every shape is walked one side at a time: the sides walked so far turn red and the running total
   shows in the middle. Problem 5's "___ says" uses a made-up name (Max) instead of the worksheet's. */
(() => {
/* a polygon (points in px, listed clockwise) with one label per side.
   Returns fig(walked, sum, texts): labels for this step, with walked sides in red, the running sum
   at `mid`, and optional replacement side texts (e.g. '? m' until she finds it). */
const poly = (pts, sides, mid, off = 16) => (walked = [], sum = '', texts = null) => {
  let s = '';
  for (const i of walked) { const [a, b] = [pts[i], pts[(i + 1) % pts.length]];
    s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" style="stroke:#e11d48;stroke-width:9;stroke-linecap:round"/>`; }
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
    const nx = dy / len, ny = -dx / len, t = (texts || sides)[i];
    if (!t) return;
    const x = (a[0] + b[0]) / 2 + nx * off, y = (a[1] + b[1]) / 2 + ny * off + 6 + (ny < -.5 ? -4 : ny > .5 ? 6 : 0);
    const anchor = nx > .4 ? 'start' : nx < -.4 ? 'end' : 'middle';
    s += `<text class="lb" x="${x.toFixed(1)}" y="${y.toFixed(1)}" style="text-anchor:${anchor}">${t}</text>`;
  });
  if (sum) s += `<text class="lt" x="${mid[0]}" y="${mid[1] + 9}">${sum}</text>`;
  return s;
};
const path = pts => 'M' + pts.map(p => p.join(' ')).join('L') + 'Z';
const figure = (pts, color, labels) => {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  return { unit:20, viewBox:`${x0 - 72} ${y0 - 42} ${w + 144} ${h + 84}`, area:[], pieces:{},
    pre:`<path d="${path(pts)}" fill="${color}" opacity=".45"/>`, outline:path(pts), labels };
};
const all = n => [...Array(n).keys()];

/* 1) right triangle: 6 in. up the left, 8 in. along the bottom, 10 in. on the slant */
const TRI = [[0, 0], [160, 120], [0, 120]];
const tri = poly(TRI, ['10 in.', '8 in.', '6 in.'], [48, 82]);

/* 2) pentagon with five 6 cm sides */
const PENT = [-90, -18, 54, 126, 198].map(d => [Math.round(100 + 95 * Math.cos(d * Math.PI / 180)), Math.round(100 + 95 * Math.sin(d * Math.PI / 180))]);
const pent = poly(PENT, Array(5).fill('6 cm'), [100, 108]);

/* 3) Sam's rectangle: 14 m long, 5 m wide (she labels the sides) */
const RECT = [[0, 0], [280, 0], [280, 100], [0, 100]];
const rect = poly(RECT, ['14 m', '5 m', '14 m', '5 m'], [140, 50]);

/* 4) the L shape: top 8, right 3, inside 4 and 4, bottom 4, left 7 (feet), 1 ft = 30 px */
const ELL = [[0, 0], [240, 0], [240, 90], [120, 90], [120, 210], [0, 210]];
const ell = poly(ELL, ['8 ft.', '3 ft.', '4 ft.', '4 ft.', '4 ft.', '7 ft.'], [60, 120]);

/* 5) trapezoid: top 6, legs 5, bottom 12 (inches), 1 in. = 20 px */
const TRAP = [[60, 0], [180, 0], [240, 80], [0, 80]];
const trap = poly(TRAP, ['6 in.', '5 in.', '12 in.', '5 in.'], [120, 40]);

const sides = (n, hint) => ({type:'number', q:'How many <b>sides</b> does this shape have?', answer:n,
  hint:hint || 'Put your finger on one corner. Walk around the outside and count each straight side.'});
const units = (q, right, wrong) => ({type:'choice', q, options:[right, wrong], answer:right,
  hint:'Perimeter is a length around the outside, not squares inside. "Square" units are for area.'});

registerLesson({
  id: '2026-12-15-math-lesson-9-perimeter',
  date: '2026-12-15',
  done: true,   // she finished this homework on paper (2026-12-15); shown as done on every device
  subject: 'Math',
  title: 'Lesson 9: Perimeter of polygons',
  intro: 'Perimeter is the distance around the outside. Walk around each shape and add all the sides!',
  problems: [

  /* ---------- 1) triangle ---------- */
  { id:'problem-1', tab:'Problem 1', title:'The triangle',
    figure: figure(TRI, '#fde68a', tri()),
    steps: [
      {type:'start', title:'1. The triangle 🔺', text:'Find the perimeter of the triangle. <b>Perimeter</b> = add all the sides!'},
      sides(3),
      {type:'number', show:{labels:tri([2, 1], '6 + 8')}, q:'Let\'s walk around! 🚶 Go up the left side and along the bottom: 6 + 8 = ?', answer:14,
        text:'Not sure? Tap <b>Break it down</b>.',
        hint:'Make a ten! 6 + 4 = 10, then add the 4 that are left over.',
        after:{q:'So 6 + 8 = ?', text:''},
        help:[
          {type:'number', show:{labels:tri([2, 1], '6 + 8')}, q:'Let\'s make a ten! 🔟 Take 4 from the 8 and give it to the 6: 6 + 4 = ?', answer:10, hint:'6 and 4 are friends that make 10. Count up from 6: 7, 8, 9, …'},
          {type:'number', show:{labels:tri([2, 1], '6 + 8')}, q:'8 take away 4 leaves 4. Now 10 + 4 = ?', answer:14, hint:'10 and 4 more. Count up from 10: 11, 12, …'}
        ]},
      {type:'number', show:{labels:tri([2, 1, 0], '14 + 10')}, q:'We have 14 so far. Walk up the slanted side: 14 + 10 = ?', answer:24, log:'Work: 6 + 8 + 10 = 24',
        hint:'Adding 10 is easy: the ones stay the same and the tens go up by 1.', hint2:'14 has 1 ten. Add 1 more ten. 2 tens and 4 ones is …?',
        yes:'You walked all the way around!'},
      units('The sides are in <b>inches</b>. The perimeter is 24 …', 'inches', 'square inches'),
      {type:'end', show:{labels:tri(all(3), '24')}, title:'You did it! 🎉', text:'Look at your paper. Does your work add 6, 8 and 10? Does your <b>Perimeter</b> line match?'}
    ]},

  /* ---------- 2) pentagon ---------- */
  { id:'problem-2', tab:'Problem 2', title:'The pentagon',
    figure: figure(PENT, '#93c5fd', pent()),
    steps: [
      {type:'start', title:'2. The pentagon ⬟', text:'Find the perimeter of the pentagon. A <b>pentagon</b> has 5 sides.'},
      sides(5, 'Put your finger on the top corner. Walk around and count each side. "Penta" means 5!'),
      {type:'choice', q:'Look at the numbers. Are all the sides the <b>same</b> length?', options:['Yes, all 6 cm','No'], answer:'Yes, all 6 cm',
        hint:'Read each number on the sides. Are any different?'},
      {type:'number', show:{labels:pent([0, 1], '6 + 6')}, q:'Walk around! 🚶 First two sides: 6 + 6 = ?', answer:12, hint:'6 + 6 is a double. Like two egg boxes of 6.'},
      {type:'number', show:{labels:pent([0, 1, 2], '12 + 6')}, q:'12 so far. Add the bottom side: 12 + 6 = ?', answer:18,
        hint:'Just add the ones: 2 + 6 = 8. The ten stays.', hint2:'Start at 12 and count up 6 on your fingers.'},
      {type:'number', show:{labels:pent([0, 1, 2, 3], '18 + 6')}, q:'18 so far. Add the next side: 18 + 6 = ?', answer:24,
        hint:'Make a ten! 18 + 2 = 20. Then add the 4 that are left over.', hint2:'Start at 18 and count up 6 on your fingers: 19, 20, …'},
      {type:'number', show:{labels:pent(all(5), '24 + 6')}, q:'24 so far. Add the last side: 24 + 6 = ?', answer:30, log:'Work: 6 + 6 + 6 + 6 + 6 = 30',
        hint:'4 + 6 makes a ten! So 24 + 6 jumps to the next ten.', hint2:'Start at 24 and count up 6: 25, 26, …',
        yes:'All the way around!'},
      {type:'choice', show:{labels:pent(all(5), '30')}, q:'Speedy trick! ⚡ 5 sides that are each 6 cm. Adding 6 five times is the same as …', options:['5 × 6','5 + 6'], answer:'5 × 6',
        hint:'Adding the same number again and again is multiplying.', yes:'5 sixes: 5 × 6 = 30. Same answer!'},
      {type:'end', show:{labels:pent(all(5), '30')}, title:'You did it! 🎉', text:'Look at your paper. Does your <b>Perimeter</b> line say the same number of centimeters?'}
    ]},

  /* ---------- 3) Sam's rectangle ---------- */
  { id:'problem-3', tab:'Problem 3', title:"Sam's rectangle",
    figure: figure(RECT, '#86efac', rect([], '', ['?', '?', '?', '?'])),
    steps: [
      {type:'start', title:"3. Sam's rectangle ▭", text:'Sam\'s rectangle has two sides that are 14 meters long and two sides that are 5 meters wide. <b>Label</b> the sides and find the perimeter.'},
      {type:'choice', q:'The <b>long</b> sides are 14 m. Where are they: top and bottom, or left and right?', options:['Top and bottom','Left and right'], answer:'Top and bottom', log:'Top and bottom: 14 m',
        hint:'Look at the rectangle. Which sides are longer: the ones across, or the ones going up and down?'},
      {type:'choice', show:{labels:rect([], '', ['14 m', '?', '14 m', '?'])}, q:'The left and right sides are the short ones. How long are they?', options:['5 m','14 m'], answer:'5 m', log:'Left and right: 5 m',
        hint:'Width is the short side. The worksheet says the short sides are … meters wide.'},
      {type:'number', show:{labels:rect([0, 2], '14 + 14')}, q:'Add the two long sides: 14 + 14 = ?', answer:28,
        text:'Not sure? Tap <b>Break it down</b>.', hint:'Add the tens, then the ones.',
        after:{q:'So 14 + 14 = ?', text:''},
        help:[
          {type:'number', show:{labels:rect([0, 2], '14 + 14')}, q:'Tens first! Each 14 has a 10. 10 + 10 = ?', answer:20, hint:'1 ten and 1 more ten. Count by 10s: 10, …'},
          {type:'number', show:{labels:rect([0, 2], '14 + 14')}, q:'Now the ones. Each 14 has a 4. 4 + 4 = ?', answer:8, hint:'4 + 4 is a double.'},
          {type:'number', show:{labels:rect([0, 2], '14 + 14')}, q:'Put them back together: 20 + 8 = ?', answer:28, hint:'2 tens and 8 ones.'}
        ]},
      {type:'number', show:{labels:rect([1, 3], '5 + 5')}, q:'Add the two short sides: 5 + 5 = ?', answer:10, hint:'5 + 5 is a double, like two hands. ✋✋'},
      {type:'number', show:{labels:rect(all(4), '28 + 10')}, q:'Now put them together: 28 + 10 = ?', answer:38, log:'Work: (14 + 14) + (5 + 5) = 38',
        hint:'Adding 10: the ones stay the same and the tens go up by 1.', hint2:'28 has 2 tens. One more ten makes … tens and 8 ones.'},
      units('The sides are in <b>meters</b>. The perimeter is 38 …', 'meters', 'square meters'),
      {type:'end', show:{labels:rect(all(4), '38')}, title:'You did it! 🎉', text:'Look at your paper. Did you write 14 on the long sides and 5 on the short sides? Does your <b>Perimeter</b> match?'}
    ]},

  /* ---------- 4) the L shape ---------- */
  { id:'problem-4', tab:'Problem 4', title:'The L shape',
    figure: figure(ELL, '#fbcfe8', ell()),
    steps: [
      {type:'start', title:'4. The L shape 📐', text:'Find the perimeter of the shape. Careful: some sides are hiding in the corner! 👀'},
      sides(6, 'Count slowly. There are 2 sides tucked inside the corner, on the right.'),
      {type:'number', show:{labels:ell([0, 1], '8 + 3')}, q:'Walk around! 🚶 Start on top, then go down the right: 8 + 3 = ?', answer:11,
        hint:'Make a ten! 8 + 2 = 10, then 1 more.', hint2:'Start at 8 and count up 3: 9, 10, …'},
      {type:'number', show:{labels:ell([0, 1, 2], '11 + 4')}, q:'11 so far. Walk left into the corner: 11 + 4 = ?', answer:15,
        hint:'Just add the ones: 1 + 4 = 5. The ten stays.'},
      {type:'number', show:{labels:ell([0, 1, 2, 3], '15 + 4')}, q:'15 so far. Walk down: 15 + 4 = ?', answer:19,
        hint:'Just add the ones: 5 + 4 = 9. The ten stays.'},
      {type:'number', show:{labels:ell([0, 1, 2, 3, 4], '19 + 4')}, q:'19 so far. Walk along the bottom: 19 + 4 = ?', answer:23,
        hint:'Make a ten! 19 + 1 = 20, then 3 more.', hint2:'Start at 19 and count up 4: 20, 21, …'},
      {type:'number', show:{labels:ell(all(6), '23 + 7')}, q:'23 so far. Walk up the left side: 23 + 7 = ?', answer:30, log:'Work: 8 + 3 + 4 + 4 + 4 + 7 = 30',
        hint:'3 + 7 makes a ten! So 23 + 7 jumps to the next ten.', hint2:'Start at 23 and count up 7 on your fingers.',
        yes:'You walked all 6 sides!'},
      {type:'choice', show:{labels:ell(all(6), '30')}, q:'If you skip the 2 sides inside the corner, would you get the right perimeter?', options:['Yes','No'], answer:'No',
        hint:'The perimeter goes ALL the way around. Does the walk go into the corner?', yes:'Every side counts, even the ones tucked in the corner!'},
      {type:'end', show:{labels:ell(all(6), '30')}, title:'You did it! 🎉', text:'Look at your paper. Did you add all 6 sides? Does your <b>Perimeter</b> line say the same number of feet?'}
    ]},

  /* ---------- 5) the trapezoid ---------- */
  { id:'problem-5', tab:'Problem 5', title:'Agree or disagree?',
    figure: figure(TRAP, '#99f6e4', trap()),
    steps: [
      {type:'start', title:'5. Agree or disagree? 🤔', text:'<b>Max says</b> the perimeter of the trapezoid is <b>23 inches</b>. Let\'s find out if Max is right!'},
      sides(4),
      {type:'number', show:{labels:trap([0, 1], '6 + 5')}, q:'Walk around! 🚶 Top, then down the right: 6 + 5 = ?', answer:11,
        hint:'5 + 5 = 10. 6 is one more than 5, so 6 + 5 is one more than 10.', hint2:'Start at 6 and count up 5 on your fingers.'},
      {type:'number', show:{labels:trap([0, 1, 2], '11 + 12')}, q:'11 so far. Walk along the bottom: 11 + 12 = ?', answer:23,
        text:'Not sure? Tap <b>Break it down</b>.', hint:'Add the tens, then the ones.',
        after:{q:'So 11 + 12 = ?', text:''},
        help:[
          {type:'number', show:{labels:trap([0, 1, 2], '11 + 12')}, q:'Tens first! 10 + 10 = ?', answer:20, hint:'Count by 10s: 10, …'},
          {type:'number', show:{labels:trap([0, 1, 2], '11 + 12')}, q:'Now the ones: 1 + 2 = ?', answer:3, hint:'Hold up 1 finger, then 2 more.'},
          {type:'number', show:{labels:trap([0, 1, 2], '11 + 12')}, q:'Put them back together: 20 + 3 = ?', answer:23, hint:'2 tens and 3 ones.'}
        ]},
      {type:'choice', show:{labels:trap([0, 1, 2], '23')}, q:'23! That\'s Max\'s number. 🤔 Look at the red sides. Have we walked <b>all the way</b> around?', options:['Yes','No, one side is left'], answer:'No, one side is left',
        hint:'Which side is not red yet?', yes:'The left side is not red yet!'},
      {type:'number', show:{labels:trap(all(4), '23 + 5')}, q:'Walk up the last side: 23 + 5 = ?', answer:28, log:'Work: 6 + 5 + 12 + 5 = 28',
        hint:'Just add the ones: 3 + 5 = 8. The tens stay.', hint2:'Start at 23 and count up 5 on your fingers.'},
      {type:'choice', show:{labels:trap(all(4), '28')}, q:'Max said 23. The real perimeter is 28. Do you <b>agree</b> or <b>disagree</b> with Max?', options:['Agree','Disagree'], answer:'Disagree', log:'Circle: Disagree',
        hint:'Is 23 the same as 28?', yes:'Circle <b>Disagree</b> on your paper! ⭕'},
      {type:'choice', show:{labels:trap(all(4), '28')}, q:'Why did Max get 23? Which sentence <b>explains</b> it?', options:['Max forgot to add one of the 5 inch sides.','Max multiplied instead of adding.','Max added every side right.'], answer:'Max forgot to add one of the 5 inch sides.',
        hint:'We got 23 too, before we walked the last side. Which side was missing then?',
        yes:'6 + 5 + 12 = 23 only adds 3 sides. The trapezoid has 4!'},
      {type:'end', show:{labels:trap(all(4), '28')}, title:'You did it! 🎉', text:'Write on the <b>Explain</b> line in your own words. Tell what Max forgot, and that all 4 sides add up to 28 inches.'}
    ]}
  ]
});
})();
