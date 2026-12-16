/* Reading, Module 4 Week 3 (story: Two Bear Cubs): spelling list (long u spellings) and vocabulary words.
   Sent home with the Lesson 9 math, 2026-12-15. On the spelling test: 10 of the spelling words, plus both irregular words.
   Spelling steps use `say` so the phone reads the word aloud, and a sentence with a blank in case the sound is off. */
(() => {
/* the long u teams, with the sheet's rules and a memory line for each group */
const TEAM = {
  ue: {end:true, words:'due, blue, clue, rescue'},
  ew: {end:true, words:'new, chew'},
  eu: {end:false, words:'feud, Europe'},
  ui: {end:false, words:'fruit, juice, bruise, cruise 🍎🧃'},
  oo: {end:false, words:'moon, food, choose, maroon 🌙'},
  ou: {end:false, words:'soup, group 🥣'}
};
const rule = t => TEAM[t].end
  ? 'Is the long u sound at the <b>end</b> of the word? <b>ue</b> and <b>ew</b> only come at the end of a syllable.'
  : 'The long u sound is in the <b>middle</b> here. Middle teams are <b>eu, ui, oo, ou</b>. Which one does this word use?';
const blank = (w, t) => { const i = w.toLowerCase().indexOf(t); return w.slice(0, i) + ' _ _ ' + w.slice(i + 2); };

/* sort: which team fills the blank? */
const sort = (w, t, clue) => {
  const opts = TEAM[t].end ? ['ue', 'ew', 'oo', 'ui'] : ['eu', 'ui', 'oo', 'ou'];
  return {type:'choice', q:`<b>${blank(w, t)}</b>: which letters make the long u?`, text:clue, options:opts, answer:t,
    hint:rule(t), hint2:`Remember your sort: one group is ${TEAM[t].words.replace(new RegExp('\\b' + w + '\\b', 'i'), '…')}.`,
    log:`${w}: ${t}`, yes:`<b>${w}</b> is in the <b>${t}</b> group: ${TEAM[t].words}.`};
};

/* spell: hear it, read the sentence, type it */
const spell = (w, sentence, t, tip, tip2) => ({type:'word', say:`${w}. ${sentence.replace('___', w)} ${w}.`,
  q:'Listen, then type the word. 🎧', text:sentence.replace('___', '<b>_____</b>'), answer:w, log:w,
  hint:t ? rule(t) : tip, hint2:t ? `It looks like this: <b>${blank(w, t)}</b>. Which team goes in the blanks?` : tip2 || tip,
  yes:tip && t ? tip : ''});

/* vocabulary */
const VOCAB = { A:'a pause that shows you are unsure', B:'not seen by anyone', C:'sleepy and unable to think clearly',
  D:'taking more than you need', E:'something that is heavy to carry', F:'trying to keep someone from worrying' };
const match = (n, word, letter, hint) => ({type:'choice', q:`${n}. <b>${word}</b>: which meaning matches?`, options:'choices-left', answer:letter, mark:{[letter]: `${n}. ${word}`}, hint, log:`${word}: ${letter}`});
const learn = (word, options, k, tip, hint) => ({type:'choice', q:`<b>${word}</b>: what does it mean?`, text:`Say "${word}" out loud. Then tap the meaning.`, options, answer:options[k], yes:tip, hint});
const use = (sentence, options, answer, hint) => ({type:'choice', q:sentence.replace('___', '<b>_____</b>'), options, answer, hint, log:sentence.replace('___', answer)});

registerLesson({
  id: '2026-12-15-reading-module-4-week-3',
  date: '2026-12-15',
  done: true,   // she finished it (2026-12-16); shown as done on every device
  subject: 'Reading',
  title: 'Module 4 Week 3: Spelling and vocabulary',
  intro: 'Story: Two Bear Cubs. Sort the long u spellings, practise spelling them, then learn the vocabulary words!',
  problems: [

  /* ---------- Sort 1: ue, eu, ui ---------- */
  { id:'sort-1', tab:'Sort 1', title:'Sort it! ue, eu, ui',
    steps: [
      {type:'start', title:'Long u has lots of spellings! 🦄', text:'<b>ue, ew</b> come at the <b>end</b> of a syllable. <b>eu, ui, oo, ou</b> are usually in the <b>middle</b>. Pick the letters that finish each word.'},
      sort('due', 'ue', 'My library book is due on Friday. 📚'),
      sort('blue', 'ue', 'The color of the sky. 💙'),
      sort('clue', 'ue', 'A detective looks for one. 🔍'),
      sort('rescue', 'ue', 'To save someone. 🚒'),
      sort('feud', 'eu', 'A long fight between two groups.'),
      sort('Europe', 'eu', 'A big part of the world, where France is. 🗺️'),
      sort('fruit', 'ui', 'Apples and bananas. 🍎'),
      sort('juice', 'ui', 'You drink it at breakfast. 🧃'),
      sort('bruise', 'ui', 'A purple mark when you bump your knee.'),
      sort('cruise', 'ui', 'A trip on a big ship. 🚢'),
      {type:'end', title:'Sorted! 🎉', text:'Say each group out loud: <b>ue</b> due, blue, clue, rescue. <b>eu</b> feud, Europe. <b>ui</b> fruit, juice, bruise, cruise. Then try <b>Sort 2</b>!'}
    ]},

  /* ---------- Sort 2: oo, ou, ew ---------- */
  { id:'sort-2', tab:'Sort 2', title:'Sort it! oo, ou, ew',
    steps: [
      {type:'start', title:'More long u! 🌙', text:'Same rules: <b>ew</b> comes at the <b>end</b>. <b>oo</b> and <b>ou</b> are in the <b>middle</b>.'},
      sort('moon', 'oo', 'It shines at night. 🌙'),
      sort('food', 'oo', 'Something you eat. 🍕'),
      sort('choose', 'oo', 'To pick one.'),
      sort('maroon', 'oo', 'A dark red color.'),
      sort('soup', 'ou', 'You eat it hot, with a spoon. 🥣'),
      sort('group', 'ou', 'A bunch of people together. 👫'),
      sort('new', 'ew', 'Not old. ✨'),
      sort('chew', 'ew', 'What your teeth do to gum.'),
      {type:'end', title:'Sorted! 🎉', text:'Say each group out loud: <b>oo</b> moon, food, choose, maroon. <b>ou</b> soup, group. <b>ew</b> new, chew. Next, try <b>Spell 1</b>!'}
    ]},

  /* ---------- Spell 1 ---------- */
  { id:'spell-1', tab:'Spell 1', title:'Spelling practice 1',
    steps: [
      {type:'start', title:'Spelling practice ✏️', text:'Tap <b>Hear it 🔊</b> to hear the word. Then type it. If you can\'t hear it, read the sentence and fill in the blank.'},
      spell('due', 'My library book is ___ on Friday.', 'ue'),
      spell('blue', 'The sky is ___ today.', 'ue'),
      spell('clue', 'The detective found a ___.', 'ue'),
      spell('rescue', 'The firefighter came to ___ the cat.', 'ue', 'Two syllables: res + cue. Spell each part!'),
      spell('feud', 'The two families had a long ___.', 'eu'),
      spell('Europe', 'France and Italy are in ___.', 'eu', 'Europe is a place, so it starts with a capital <b>E</b>!'),
      spell('fruit', 'An apple is a kind of ___.', 'ui'),
      spell('juice', 'I drink orange ___.', 'ui'),
      spell('bruise', 'I bumped my knee and got a ___.', 'ui'),
      spell('cruise', 'We went on a ___ on a big ship.', 'ui'),
      {type:'end', title:'Great spelling! 🎉', text:'Write any word you missed 3 times on paper. Then try <b>Spell 2</b>!'}
    ]},

  /* ---------- Spell 2 ---------- */
  { id:'spell-2', tab:'Spell 2', title:'Spelling practice 2',
    steps: [
      {type:'start', title:'Spelling practice ✏️', text:'Tap <b>Hear it 🔊</b>, then type the word.'},
      spell('moon', 'The ___ shines at night.', 'oo'),
      spell('food', 'Pizza is my favorite ___.', 'oo'),
      spell('choose', 'You can ___ any book you like.', 'oo', 'It ends with a silent <b>e</b>: choos<b>e</b>.'),
      spell('maroon', '___ is a dark red color.', 'oo', 'Two syllables: ma + roon. Spell each part!'),
      spell('soup', 'I ate hot ___ with a spoon.', 'ou'),
      spell('group', 'We worked in a ___ of four.', 'ou'),
      spell('new', 'I got ___ shoes.', 'ew'),
      spell('chew', 'Dogs like to ___ bones.', 'ew'),
      {type:'end', title:'Great spelling! 🎉', text:'Write any word you missed 3 times on paper. Then try <b>Tricky words</b>!'}
    ]},

  /* ---------- Tricky words: irregular + bonus ---------- */
  { id:'tricky', tab:'Tricky words', title:'Irregular and bonus words',
    steps: [
      {type:'start', title:'Tricky words 🧩', text:'<b>truly</b> and <b>truth</b> are <b>irregular</b>: they don\'t follow the rules. Both will be on the test! Then try the bonus words.'},
      {type:'choice', q:'<b>true</b> ends with an e. When we make <b>truly</b>, what happens to the e?', options:['It goes away','It stays'], answer:'It goes away',
        hint:'Look at the list: t-r-u-l-y. Is there an e?', yes:'true → tru<b>ly</b>. The e drops off!'},
      spell('truly', 'I am ___ sorry.', null, 'Start with <b>true</b>, drop the e, add <b>ly</b>.'),
      spell('truth', 'Always tell the ___.', null, 'Start with <b>tru</b>, then the sound <b>th</b>. No e!'),
      {type:'start', title:'Bonus words ⭐', text:'These are extra hard. Give them a try!', button:'Bring it on! 💪'},
      spell('through', 'The train went ___ the tunnel.', null, 'It starts with <b>thr</b>. Then the long u is spelled with 4 letters!', 'thr _ _ _ _ : the 4 letters are <b>o, u, g, h</b>. Which order? Think of "tough" and "rough".'),
      spell('tissue', 'I blew my nose on a ___.', 'ue', 'Two syllables: tis + sue. It has a double <b>s</b>!'),
      spell('universe', 'The ___ has all the stars and planets.', null, 'Three parts: u + ni + verse. Long u is just the letter <b>u</b> at the start!'),
      spell('substitute', 'We had a ___ teacher today.', null, 'Three parts: sub + sti + tute. The end sounds like "toot" but is spelled <b>tute</b>.'),
      {type:'end', title:'You did it! 🎉', text:'Write <b>truly</b> and <b>truth</b> 3 times each on paper. They are always on the test!'}
    ]},

  /* ---------- Vocabulary: learn ---------- */
  { id:'vocab-learn', tab:'Vocab: learn', title:'Learn the vocabulary words',
    steps: [
      {type:'start', title:'Vocabulary words 📖', text:'6 words from <b>Two Bear Cubs</b>. Say each one out loud, then tap what it means.'},
      learn('drowsy', ['Sleepy and unable to think clearly','Very hungry','Not seen by anyone'], 0, 'Drowsy means very sleepy. 😴', 'Think of how you feel right before bed.'),
      learn('hesitation', ['Something heavy to carry','A pause that shows you are unsure','Taking more than you need'], 1, 'A hesitation is a little "ummm…" pause. 🤔', 'When you aren\'t sure, you stop for a second. What is that called?'),
      learn('burden', ['Trying to keep someone from worrying','Something that is heavy to carry','Sleepy'], 1, 'A burden is heavy, like a big backpack full of rocks. 🎒', 'Which meaning talks about carrying?'),
      learn('reassuring', ['Trying to keep someone from worrying','Not seen by anyone','A pause'], 0, 'A reassuring hug says "It\'s OK, don\'t worry!" 🤗', 'Re-ASSURE: you make someone sure everything is OK.'),
      learn('greedily', ['Not seen by anyone','Taking more than you need','Very slowly'], 1, 'Eating greedily means grabbing too much. 🍪🍪🍪', 'A greedy person wants it ALL.'),
      learn('unnoticed', ['Not seen by anyone','Sleepy','Heavy to carry'], 0, 'Un-noticed means NOT noticed. Sneaky! 🐭', '"Un" means not. Noticed means seen. So unnoticed means …'),
      {type:'end', title:'Great job! 🎉', text:'You learned all 6 words. Now try <b>Vocab: match</b>!'}
    ]},

  /* ---------- Vocabulary: match ---------- */
  { id:'vocab-match', tab:'Vocab: match', title:'Match it!', choices:VOCAB,
    steps: [
      {type:'start', title:'Match it! 🧩', text:'Read each word. Find the meaning that matches. Each letter is used one time.'},
      match(1, 'drowsy', 'C', 'Drowsy is how you feel right before bed.'),
      match(2, 'hesitation', 'A', 'A hesitation is a little pause when you aren\'t sure.'),
      match(3, 'burden', 'E', 'A burden is something you carry.'),
      match(4, 'reassuring', 'F', 'Reassuring words help someone stop worrying.'),
      match(5, 'greedily', 'D', 'Greedy means wanting too much.'),
      match(6, 'unnoticed', 'B', '"Un" means not. Noticed means seen.'),
      {type:'end', title:'All matched! 🎉', text:'Now try <b>Vocab: use it</b> to put the words in sentences.'}
    ]},

  /* ---------- Vocabulary: use it ---------- */
  { id:'vocab-use', tab:'Vocab: use it', title:'Use the words',
    steps: [
      {type:'start', title:'Use it! ✍️', text:'Pick the word that fits each sentence best.'},
      use('After a long day of play, the bear cubs felt ___ and took a nap.', ['drowsy','greedily','unnoticed'], 'drowsy', 'They took a nap. How did they feel?'),
      use('The mouse crept past the sleeping cat ___.', ['reassuring','unnoticed','drowsy'], 'unnoticed', 'The cat was asleep, so nobody saw the mouse.'),
      use('The cub ate the berries ___ and left none for his brother.', ['greedily','drowsy','hesitation'], 'greedily', 'He took more than he needed.'),
      use('Mom gave me a ___ smile before my big test.', ['burden','reassuring','unnoticed'], 'reassuring', 'Mom wanted to help me stop worrying.'),
      use('Carrying all the firewood up the hill was a ___.', ['hesitation','burden','reassuring'], 'burden', 'The wood was heavy to carry.'),
      use('There was a long ___ before he answered the hard question.', ['hesitation','burden','greedily'], 'hesitation', 'He paused because he was unsure.'),
      {type:'end', title:'You did it! 🎉', text:'Try making up your own sentence with each word. Say it out loud!'}
    ]}
  ]
});
})();
