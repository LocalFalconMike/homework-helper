/* Math, Lesson 7 homework: Find the Area of Composite Shapes (sent home 2026-12-10). */
registerLesson({
  id: '2026-12-10-math-lesson-7',
  date: '2026-12-10',
  done: true,   // she finished this homework on paper (2026-12-10); shown as done on every device
  subject: 'Math',
  title: 'Lesson 7: Area of composite shapes',
  intro: 'Break shapes into rectangles, find each area, then add them up!',
  problems: [

  /* ---------- 1) Lee's garden ---------- */
  {
    id: 'problem-1', tab: 'Problem 1', title: "Lee's new garden",
    figure: {
      unit: 32, viewBox: '-60 -40 440 290', area: ['A', 'B'],
      pieces: { A: {x:0,y:0,w:5,h:6,color:'blue'}, B: {x:5,y:0,w:5,h:2,color:'orange'} },
      outline: 'M0 0H320V64H160V192H0Z',
      labels: '<text class="lb" x="160" y="-14">10 m</text><text class="lb" x="-12" y="102" style="text-anchor:end">6 m</text><text class="lb" x="330" y="38" style="text-anchor:start">2 m</text><text class="lb" x="240" y="92">5 m</text><text class="lb" x="176" y="140" style="text-anchor:start">4 m</text><text class="lb" x="80" y="220">? m</text><text class="lt" x="80" y="106">A</text><text class="lt" x="240" y="42">B</text>'
    },
    steps: [
      {type:'start', show:{pieces:['A','B']}, title:"Lee's new garden 🌱", text:"Lee's garden is made of two rectangles, A and B. Each square is 1 square meter. Let's find the area!"},
      {type:'choice', show:{pieces:['A','B'], focus:'A'}, q:"The whole top of the garden is 10 m. Rectangle B is 5 m long. How <b>wide</b> is rectangle A? (That's the ? at the bottom.)",
        options:['4 m','5 m','6 m','10 m'], answer:'5 m', log:'Missing side: 10 − 5 = 5 m',
        hint:'Start with the whole top, 10 m. Take away the part that belongs to B. What is left for A?',
        hint2:'Count the blue squares going across. I numbered them for you! 👀', count:{how:'row', piece:'A'}},
      {type:'number', show:{pieces:['A','B'], focus:'A'}, q:'{A}: 5 × 6 = ?', answer:30, log:'{#A}A: 5 × 6 = 30',
        hint:'Count by 5s six times: 5, 10, 15 … keep going!', hint2:'Count all the blue squares. I numbered them for you! 👀', count:{how:'piece', piece:'A'}},
      {type:'number', show:{pieces:['A','B'], focus:'B'}, q:'{B}: 5 × 2 = ?', answer:10, log:'{#B}B: 5 × 2 = 10',
        hint:'2 × 5 means two 5s. What is 5 + 5?', hint2:'Count all the orange squares. I numbered them for you! 👀', count:{how:'piece', piece:'B'}},
      {type:'number', show:{pieces:['A','B']}, q:'Total area: 30 + 10 = ?', answer:40, log:'Total: 30 + 10 = 40',
        hint:'30 is 3 tens. Add 1 more ten. How many tens now?', hint2:'Count every square in the garden. I numbered them for you! 👀', count:{how:'all'}},
      {type:'end', show:{pieces:['A','B']}, title:'You did it! 🎉', text:'Look at your paper. Do your missing side and your area match what you found here?'}
    ]
  },

  /* ---------- 2) Rectangle A beside tall rectangle B ---------- */
  {
    id: 'problem-2', tab: 'Problem 2', title: 'Find the area of rectangle A',
    figure: {
      unit: 22, viewBox: '-70 -30 360 420', area: ['A'],
      pieces: { A: {x:0,y:5,w:7,h:6,color:'blue'} },
      pre: '<rect class="grey" x="154" y="0" width="44" height="352" rx="3"/>',
      outline: 'M0 110H154V242H0Z M154 0H198V352H154Z',
      labels: '<text class="lb" x="77" y="270">7 cm</text><text class="lb" x="-14" y="182" style="text-anchor:end">? cm</text><text class="lb" x="146" y="62" style="text-anchor:end">5 cm</text><text class="lb" x="146" y="302" style="text-anchor:end">5 cm</text><text class="lb" x="208" y="182" style="text-anchor:start">16 cm</text><text class="lt" x="77" y="185">A</text><text class="lt" x="176" y="70">B</text>'
    },
    steps: [
      {type:'start', show:{pieces:['A']}, title:'Find the area of rectangle A 📐', text:"Rectangle A is stuck to the side of the tall rectangle B. We know A is 7 cm long. But how tall is it? Let's find out! Each square is 1 square cm."},
      {type:'number', show:{pieces:['A']}, q:'B is 16 cm tall. There is 5 cm <b>above</b> A and 5 cm <b>below</b> A. Put those together: 5 + 5 = ?', answer:10, log:'Above and below: 5 + 5 = 10',
        hint:'Two 5s! Hold up 5 fingers on each hand. How many fingers?'},
      {type:'number', show:{pieces:['A']}, q:'A gets the part of B that is left. 16 − 10 = ?', answer:6, log:'Missing side: 16 − 10 = 6 cm', yes:'That is how tall A is!',
        hint:'Take the 10 away from 16. What is left?', hint2:'Count the blue squares going up. I numbered them for you! 👀', count:{how:'col', piece:'A'}},
      {type:'number', show:{pieces:['A']}, q:'{A}: 7 × 6 = ?', answer:42, log:'{#A}A: 7 × 6 = 42',
        hint:'Remember the trick: 5 sixes is 30. Then 2 more sixes is 12. Now add them!', hint2:'Count all the blue squares. I numbered them for you! 👀', count:{how:'piece', piece:'A'}},
      {type:'end', show:{pieces:['A']}, title:'You did it! 🎉', text:'Look at your paper. Do your missing side and your area of A match what you found here?'}
    ]
  },

  /* ---------- 3) The L shape: which expressions? ---------- */
  (() => {
    const V = f => ({pieces:['blue','orange'], cut:'v', focus:f});
    const H = f => ({pieces:['green','pink'], cut:'h', focus:f});
    const ov = {pieces:['blue','pink'], overlap:true};
    return {
      id: 'problem-3', tab: 'Problem 3', title: 'The L shape',
      choices: { A:'(2 × 9) + (2 × 6)', B:'(2 × 7) + (2 × 8)', C:'(2 + 9) + (8 + 2)', D:'(2 × 9) + (2 × 8)' },
      figure: {
        unit: 40, viewBox: '-70 -40 470 450', area: ['blue', 'pink'],
        pieces: { blue:{x:0,y:0,w:2,h:9,color:'blue'}, orange:{x:2,y:7,w:6,h:2,color:'orange'}, green:{x:0,y:0,w:2,h:7,color:'green'}, pink:{x:0,y:7,w:8,h:2,color:'pink'} },
        outline: 'M0 0H80V280H320V360H0Z',
        labels: '<text class="lb" x="40" y="-14">2 cm</text><text class="lb" x="-12" y="186" style="text-anchor:end">9 cm</text><text class="lb" x="160" y="394">8 cm</text><text class="lb" x="330" y="326" style="text-anchor:start">2 cm</text><text class="lb" x="96" y="146" style="text-anchor:start">7 cm</text><text class="lb" x="200" y="266">6 cm</text>',
        cuts: {
          v: { label:'Cut up and down ✂️', line:'x1="80" y1="270" x2="80" y2="370"', done:'x1="80" y1="280" x2="80" y2="360"', show:V(),
            said:'Nice cut! ✂️ Now the L is a {blue} piece and an {orange} piece.',
            steps: [
              {type:'choice', show:V('blue'), q:'The {blue} piece is 2 cm wide. How <b>tall</b> is it?', options:['2 cm','7 cm','8 cm','9 cm'], answer:'9 cm',
                hint:'Find the arrow on the left side of the L. The blue piece goes from the very top all the way to the bottom.', hint2:'Count the blue squares going up. I numbered them for you! 👀', count:{how:'col', piece:'blue'}},
              {type:'number', show:V('blue'), q:'{blue} piece: 2 × 9 = ?', answer:18, log:'{#blue}2 × 9 = 18',
                hint:'2 × 9 means two 9s. What is 9 + 9?', hint2:'Count all the blue squares. I numbered them for you! 👀', count:{how:'piece', piece:'blue'}},
              {type:'choice', show:V('orange'), q:'The {orange} piece is 2 cm tall. How <b>long</b> is it?', options:['2 cm','6 cm','7 cm','8 cm'], answer:'6 cm',
                hint:'The whole bottom is 8 cm. But part of it belongs to the blue piece. How much is left for orange?', hint2:'Count the orange squares going across. I numbered them for you! 👀', count:{how:'row', piece:'orange'}},
              {type:'number', show:V('orange'), q:'{orange} piece: 2 × 6 = ?', answer:12, log:'{#orange}2 × 6 = 12',
                hint:'2 × 6 means two 6s. What is 6 + 6?', hint2:'Count all the orange squares. I numbered them for you! 👀', count:{how:'piece', piece:'orange'}},
              {type:'choice', show:V(), q:'Your pieces are <b>2 × 9</b> and <b>2 × 6</b>. Which choice matches?', options:'choices-left', answer:'A', mark:{A:'o'},
                hint:'Look at the choices below. Find the one with 2 × 9 AND 2 × 6 in it.', yes:'Circle it on your paper! ⭕'}
            ]},
          h: { label:'Cut side to side ✂️', line:'x1="-10" y1="280" x2="90" y2="280"', done:'x1="0" y1="280" x2="80" y2="280"', show:H(),
            said:'Nice cut! ✂️ Now the L is a {green} piece and a {pink} piece.',
            steps: [
              {type:'choice', show:H('pink'), q:'The {pink} piece is the whole bottom. It is 2 cm tall. How <b>long</b> is it?', options:['2 cm','6 cm','8 cm','9 cm'], answer:'8 cm',
                hint:'Look at the arrow under the L.', hint2:'Count the pink squares going across. I numbered them for you! 👀', count:{how:'row', piece:'pink'}},
              {type:'number', show:H('pink'), q:'{pink} piece: 2 × 8 = ?', answer:16, log:'{#pink}2 × 8 = 16',
                hint:'2 × 8 means two 8s. What is 8 + 8?', hint2:'Count all the pink squares. I numbered them for you! 👀', count:{how:'piece', piece:'pink'}},
              {type:'choice', show:H('green'), q:'The {green} piece is 2 cm wide. How <b>tall</b> is it?', options:['2 cm','7 cm','8 cm','9 cm'], answer:'7 cm',
                hint:'The whole side is 9 cm. But the bottom part belongs to the pink piece. How much is left on top?', hint2:'Count the green squares going up. I numbered them for you! 👀', count:{how:'col', piece:'green'}},
              {type:'number', show:H('green'), q:'{green} piece: 2 × 7 = ?', answer:14, log:'{#green}2 × 7 = 14',
                hint:'2 × 7 means two 7s. What is 7 + 7?', hint2:'Count all the green squares. I numbered them for you! 👀', count:{how:'piece', piece:'green'}},
              {type:'choice', show:H(), q:'Your pieces are <b>2 × 7</b> and <b>2 × 8</b>. Which choice matches?', options:'choices-left', answer:'B', mark:{B:'o'},
                hint:'Look at the choices below. Find the one with 2 × 7 AND 2 × 8 in it.', yes:'Circle it on your paper! ⭕'}
            ]}
        }
      },
      steps: [
        {type:'start', title:"Let's figure out the L shape together! 😊", text:"Each square in the picture is 1 square cm. If you pick a wrong answer, that's okay! You'll get a hint and can try again."},
        {type:'choice', q:'To find the area of a rectangle, do we <b>add</b> or <b>multiply</b> the sides?', options:['Add ➕','Multiply ✖️'], answer:'Multiply ✖️',
          hint:'Think about problem 1. For rectangle A you did 6 and 5 to get 30. Was that adding or multiplying?'},
        {type:'choice', q:'Look at the choices below. Which one <b>only adds</b>, with no times signs at all?', options:['A','B','C','D'], answer:'C', mark:{C:'x'},
          hint:'Look for the choice where every sign is a plus ➕.', yes:"Adding the sides doesn't find area, so C is crossed out. ❌"},
        {type:'cut', q:'The L is really <b>two rectangles</b> stuck together. Tap a red dashed line to cut it! ✂️', cuts:['v','h'],
          againQ:'Now cut the L a <b>different</b> way! Tap the other red dashed line. ✂️'},
        {type:'choice', show:ov, q:'Choice D uses the <b>whole</b> tall side (2 × 9) <b>and</b> the <b>whole</b> bottom (2 × 8). Look at the purple corner. How many times does D count it?', options:['1 time','2 times'], answer:'2 times',
          hint:'The whole tall side covers the purple corner. Does the whole bottom cover it too?'},
        {type:'choice', show:ov, q:'Should any square be counted <b>two</b> times?', options:['Yes','No'], answer:'No', mark:{D:'x'},
          hint:'Each square is only in the L once. So how many times should we count it?', yes:'D counts the corner twice, so its answer is too big. D is crossed out! ❌'},
        {type:'number', show:{pieces:['blue','orange'], cut:'v'}, q:'Now the total area! Add your {blue} and {orange} pieces: <b>18 + 12</b> = ?', answer:30, log:'Total: 18 + 12 = 30',
          hint:'Try 18 + 2 first. That makes 20. Then add the rest of the 12.', hint2:'Count every square in the L. I numbered them for you! 👀', count:{how:'all'}},
        {type:'number', show:{pieces:['green','pink'], cut:'h'}, q:"Let's check with your other cut! Add {green} and {pink}: <b>14 + 16</b> = ?", answer:30, log:'Check: 14 + 16 = 30',
          hint:'Try 14 + 6 first. That makes 20. Then add the rest of the 16.', hint2:'Count every square in the L. I numbered them for you! 👀', count:{how:'all'}},
        {type:'choice', show:{pieces:['green','pink'], cut:'h'}, q:'Look at <b>Your work</b>. Did you get the same total both times?', options:['Yes!','No'], answer:'Yes!',
          hint:'Look at the Total line and the Check line. Are the numbers the same?', yes:'Both ways give the same answer. That means you got it right!'},
        {type:'end', show:{pieces:['blue','orange'], cut:'v'}, title:'You did it! 🎉🎉', text:'Now finish your paper: circle the two choices that are circled here, and write your total on the <b>Total area</b> line.'}
      ]
    };
  })(),

  /* ---------- 4) Sam's gardens ---------- */
  {
    id: 'problem-4', tab: 'Problem 4', title: "Sam's two gardens",
    figure: {
      unit: 26, viewBox: '-64 -36 350 370', area: ['herbs', 'flowers'],
      pieces: { herbs:{x:0,y:0,w:4,h:6,color:'green',label:'Herbs'}, flowers:{x:0,y:6,w:9,h:5,color:'pink',label:'Flowers'} },
      outline: 'M0 0H104V156H234V286H0Z',
      labels: '<text class="lb" x="52" y="-12">4 ft</text><text class="lb" x="-12" y="84" style="text-anchor:end">6 ft</text><text class="lb" x="244" y="226" style="text-anchor:start">5 ft</text><text class="lb" x="117" y="312">9 ft</text><text class="lt" x="52" y="86" style="font-size:22px">Herbs</text><text class="lt" x="150" y="228" style="font-size:22px">Flowers</text>'
    },
    steps: [
      {type:'start', show:{pieces:['herbs','flowers']}, title:"Sam's two gardens 🌿🌸", text:"Sam has an herb garden and a flower garden. Each square is 1 square foot. Let's find the total area of both!"},
      {type:'choice', show:{pieces:['herbs','flowers'], focus:'herbs'}, q:'Which two sides belong to the {herbs} garden?', options:['4 ft and 6 ft','9 ft and 5 ft','4 ft and 9 ft'], answer:'4 ft and 6 ft',
        hint:'Look at the numbers right next to the Herbs rectangle. One is on top, one is on the side.'},
      {type:'number', show:{pieces:['herbs','flowers'], focus:'herbs'}, q:'{herbs}: 4 × 6 = ?', answer:24, log:'{#herbs}Herbs: 4 × 6 = 24',
        hint:'Try the 5s trick: 5 fours is 20. Then add 1 more four.', hint2:'Count all the green squares. I numbered them for you! 👀', count:{how:'piece', piece:'herbs'}},
      {type:'choice', show:{pieces:['herbs','flowers'], focus:'flowers'}, q:'Which two sides belong to the {flowers} garden?', options:['6 ft and 4 ft','4 ft and 5 ft','9 ft and 5 ft'], answer:'9 ft and 5 ft',
        hint:'Look at the numbers right next to the Flowers rectangle. One is on the bottom, one is on the side.'},
      {type:'number', show:{pieces:['herbs','flowers'], focus:'flowers'}, q:'{flowers}: 9 × 5 = ?', answer:45, log:'{#flowers}Flowers: 9 × 5 = 45',
        hint:'Count by 5s nine times: 5, 10, 15 … keep going!', hint2:'Count all the pink squares. I numbered them for you! 👀', count:{how:'piece', piece:'flowers'}},
      {type:'number', show:{pieces:['herbs','flowers']}, q:'Total area of both gardens: 24 + 45 = ?', answer:69, log:'Total: 24 + 45 = 69',
        hint:'Add the tens first: 20 + 40. Then add the ones: 4 + 5. Put them together!', hint2:'Count every square in both gardens. I numbered them for you! 👀', count:{how:'all'}},
      {type:'end', show:{pieces:['herbs','flowers']}, title:'You did it! 🎉🎉', text:'Now fill in your paper: Herbs, Flowers, and the total area in square feet.'}
    ]
  }
  ]
});
