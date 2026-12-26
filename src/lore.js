// All the words in the game. Sources: MN 86 (Angulimala Sutta), its commentary, and the other texts named inline.
export const GOAL = 999;

export const INTRO = [
  'His parents named him Ahimsaka, the Harmless One.',
  'At Takkasilā, jealous classmates turned his teacher against him. The teacher named an impossible fee: a thousand fingers.',
  'Now they call him Aṅgulimāla, Finger Garland. Ahead of him walks a single monk, in no hurry at all.',
];

export const POWERS = {
  paritta:   { name: 'Paritta',   gloss: 'Protective chant. Blocks one hit.', color: 0xfff0b8, time: 0 },
  jivaka:    { name: 'Jīvaka’s herb', gloss: 'From the Buddha’s physician. Restores your gear.', color: 0x7be08a, time: 0 },
  iddhi:     { name: 'Iddhi',     gloss: 'Psychic power. Run on the air.', color: 0x8fd0ff, time: 6 },
  vessantara:{ name: 'Vessantara’s gift', gloss: 'The prince who gave everything. Fingers count double.', color: 0xffc24a, time: 10 },
  kanthaka:  { name: 'Kanthaka',  gloss: 'Prince Siddhattha’s horse. Ride through anything.', color: 0xffffff, time: 5.5 },
  tanha:     { name: 'Taṇhā',     gloss: 'Craving. It pulls every finger to you.', color: 0xff5d7a, time: 9 },
  samadhi:   { name: 'Samādhi',   gloss: 'Stillness of mind. Time slows down.', color: 0xb59cff, time: 6 },
};

// Māra's five hindrances (nīvaraṇa), one at a time.
export const HINDRANCES = [
  { id: 'desire',  name: 'Kāmacchanda',      gloss: 'Sensual desire. Do not touch Māra’s red jewels.' },
  { id: 'illwill', name: 'Byāpāda',          gloss: 'Ill will. Anger makes you run faster.' },
  { id: 'sloth',   name: 'Thīna-middha',     gloss: 'Sloth and torpor. Your eyes grow heavy.' },
  { id: 'restless',name: 'Uddhacca-kukkucca',gloss: 'Restlessness. The world will not hold still.' },
  { id: 'doubt',   name: 'Vicikicchā',       gloss: 'Doubt. The road ahead disappears.' },
];

export const DEATHS = {
  manuscripts: ['Overdue', 'He tripped on the palm-leaf manuscripts he was once top of the class in.'],
  altar:       ['Burnt offering', 'He ran into the sacred fire. The Brahmins say this is not how you do it.'],
  cloth:       ['Hung out to dry', 'Student robes on a washing line. Takkasilā had the last word.'],
  column:      ['Pillar of learning', 'His teacher always said the answer was right in front of him.'],
  elephant:    ['Trampled', 'The Buddha once calmed the elephant Nāḷāgiri with loving-kindness. Ahimsaka tried running at it.'],
  jars:        ['Broken pots', 'All conditioned things break. The jars went first.'],
  fence:       ['Fenced in', 'The villagers of Kosala left in a hurry. They remembered to shut the gate.'],
  yoke:        ['Under the yoke', 'Trouble follows an unskilled mind as the wheel follows the ox. The yoke arrived even sooner.'],
  oxcart:      ['The wheel follows', 'First verses of the Dhammapada: suffering follows like a cartwheel. This one was parked.'],
  bull:        ['Ox-herding', 'There are ten famous pictures about finding the ox. None of them look like this.'],
  log:         ['Felled', 'A sāla log. He has chased down deer, horses and elephants, but not that.'],
  roots:       ['Rooted', 'Craving, cut but not uprooted, grows back. So do these.'],
  bough:       ['Low branch', 'He leapt from tree to tree like the monkey mind, and met one on the way.'],
  banyan:      ['Shade', 'A good tree for sitting under. A poor one for running into.'],
  termite:     ['The anthill', 'In the Vammika Sutta, the anthill that smokes by night and flames by day is this very body. It hurt.'],
  tiger:       ['Fed the tiger', 'A bodhisatta once gave his body to a hungry tigress. Ahimsaka did it by accident.'],
  spears:      ['The king’s spears', 'King Pasenadi’s men set these out for him. They will be pleased.'],
  crates:      ['Market day', 'Sāvatthī was the richest market in Kosala. He has now visited it.'],
  torana:      ['Gate crash', 'The gate of Sāvatthī was open. It was also low.'],
  cetiya:      ['Shrine', 'You are meant to walk around it, three times, clockwise.'],
  cavalry:     ['Five hundred horsemen', 'The king rode out with five hundred horsemen to stop him. One was enough.'],
  firepit:     ['The great blaze', 'In Avīci the fire has no gaps. Neither did his timing.'],
  ironbough:   ['Simbali tree', 'In Avīci the trees have iron thorns, sixteen finger-breadths long. He counted.'],
  cauldron:    ['Lohakumbhī', 'The copper cauldron. It is said to take thirty thousand years to sink to the bottom.'],
  hound:       ['Hounds of Avīci', 'No one trained these dogs. They came with the kamma.'],
  stones:      ['Stoned', 'Clods, sticks and potsherds, thrown from far off.'],
  shade:       ['Māra’s army', 'Desire, discontent, hunger, craving, sloth, fear, doubt. He met them all at once.'],
};
export const DEATH_CLOSERS = [
  'The monk is still walking.',
  'The monk did not speed up.',
  'Ahead, the monk has not looked back once.',
];
export const HIT_LINES = ['The shield is gone.', 'The bow and quiver are gone.'];

export const ENDING = {
  // Theragāthā 871 and Dhammapada 173, in our own words
  arahant: ['The moon, free of cloud', 'Nine hundred and ninety-nine fingers taken. Nine hundred and ninety-nine kindnesses given back. Whoever covers the harm he did with good lights up this world, like the moon when the clouds let go of it.'],
};

// ---------- the second half: Ahimsaka the monk (MN 86, after his ordination) ----------
export const MONK = {
  hits: [['His bowl is broken.', '“Bear it, brahmin. Bear it.”'], ['His robe is torn.', 'One more hit like that and he cannot go on.']],
  death: ['Bear it', 'He walked back with his head cut, his bowl broken and his robe in shreds. “Bear it, brahmin,” said the Buddha. He got up the next morning and went out again.'],
  closers: ['The Buddha is waiting for him.', 'Tomorrow, another alms round.', 'He was harmed today. He harmed no one.'],
  opening: [['A', 'He turned around. For me.'], ['A', 'No sword. My hands feel so light.']],
  metta: [['A', 'May you be well.'], ['A', 'Be at ease, friend.'], ['A', 'No one here will hurt you.'], ['M', 'That was one of my BEST ones!'], ['M', 'Stop being nice to them!']],
  truth: [['A', 'Since my noble birth, I have harmed no living being. By this truth, be safe.']],
  hurt: [['A', 'It hurts. I will bear it.'], ['A', 'That one, I earned.'], ['V', 'That is for my brother!'], ['V', 'Go back to your forest!'], ['M', 'You could always pick up a sword again.']],
  near: [['A', 'Careful. Careful.'], ['V', 'He did not even shout at us.'], ['M', 'Almost.']],
  idle: [['A', 'He is still ahead. Now I know why.'], ['A', 'I stopped, and now I can keep up.'], ['V', 'Is that... no. It cannot be.'], ['M', 'You miss it. Admit you miss it.'], ['V', 'He is collecting WHAT now?']],
  counts: [[25, 'A', 'Twenty-five. One for each. Every one.'], [100, 'V', 'He bowed to me. HIM. To ME.'], [250, 'K', 'If I saw him shaved and robed? I would bow to him... That is HIM?'], [400, 'M', 'Come back! We had something!'], [500, 'W', 'He said, “By this truth, may you be well.” Mother and child, both well!'], [700, 'A', 'Seven hundred. This time I feel every one.'], [900, 'V', 'Leave some rice out for him tomorrow.'], [980, 'A', 'I am not counting to be finished.']],
  places: {
    jetavana: [['V', 'A new monk! He looks... familiar.'], ['A', 'So quiet. You can hear the leaves.'], ['V', 'Gold on the ground and nobody picks it up.']],
    savatthi: [['K', 'Guards, stand down. He has no weapon. He has no ANYTHING.'], ['F', 'Fresh mangoes! ...For you? Free.'], ['G', 'We built all those gates for this man?']],
    kosala: [['V', 'He is back! With a bowl! Just a bowl!'], ['V', 'You can come home now, everyone.'], ['A', 'I am sorry about the village.']],
    taxila: [['S', 'Top of the class, finally.'], ['T', 'I should not have asked for the fingers.'], ['A', 'I forgive you, teacher.']],
    jalini: [['W', 'We came as one. Just me. It is safe now.'], ['A', 'My old forest. It was never the trees that were frightening.'], ['W', 'Forty of us, and not one lost finger!']],
  },
  sight: { shade: [['A', 'He is only hungry. Send him kindness.'], ['M', 'Boo. ...Why is it smiling?']], stones: [['V', 'Throw them! It is Aṅgulimāla!'], ['A', 'Stones. Let them turn to flowers.']], elephant: [['A', 'The Buddha calmed one of these once. Breathe.']], bull: [['A', 'Easy, big one.']], tiger: [['A', 'We both used to be the scary thing here.']], horse: [['K', 'No! Not at HIM! Turn around!']] },
  powers: { vessantara: ['A', 'He gave everything. I will give double.'], iddhi: ['A', 'Light. So this is what light means.'], paritta: ['A', 'They chant my words now, for mothers giving birth.'] },
};

// ---------- talk. Everyone has something to say except the monk, who only speaks once, at the end. ----------
export const WHO = { A: ['Ahimsaka', '#ffc65c'], M: ['Māra', '#ff5a9a'], K: ['King Pasenadi', '#5ad8ff'], T: ['Teacher', '#7af0d0'], S: ['Student', '#7af0d0'], V: ['Villager', '#c8f060'], F: ['Fruit seller', '#ff9a50'], G: ['Gate guard', '#5ad8ff'], W: ['Traveller', '#c8f060'], H: ['Hell warden', '#ff7a4a'], C: ['Crow', '#c0b8ff'] };
export const OPENING = [['A', 'One monk. Alone. Ten fingers. This will be quick.'], ['A', 'You there! Monk! Why are you walking? Everyone else runs!'], ['A', 'He is strolling. Why can I not catch a man who is strolling?']];
export const SIGHT = { // shouted the first time each thing comes up in a run
  manuscripts: [['A', 'Palm-leaf books! I got full marks on those!'], ['T', 'Those are due back on Tuesday!']], altar: [['A', 'Fire! Jump the fire!'], ['T', 'That is a sacred flame, young man!']], cloth: [['A', 'Laundry! Slide!'], ['S', 'My clean robes!']], column: [['A', 'Who puts a pillar in a road?']], elephant: [['A', 'Elephant! ELEPHANT!'], ['S', 'He has no brakes either!']],
  jars: [['V', 'Not the good jars!'], ['A', 'Pots! Over or through!']], fence: [['A', 'They ran away and still shut the gate.']], yoke: [['A', 'Yoke! Head down!']], oxcart: [['A', 'Parked. In the middle. Of the road.']], bull: [['V', 'Mind the bull! He is upset!'], ['A', 'Nobody told me about a bull!']],
  log: [['A', 'Log! Jump!']], roots: [['A', 'Even the trees grab at people here.']], bough: [['A', 'Low branch! Duck!']], banyan: [['A', 'Big tree. Go around. Go around!']], termite: [['A', 'Is that anthill smoking?']], tiger: [['A', 'I am the scary thing in this forest! Me!'], ['W', 'The tiger is running from him!']],
  spears: [['G', 'Spears down! He is coming!'], ['A', 'Spears! Up and over!']], crates: [['F', 'MY MANGOES!'], ['F', 'You break it, you buy it!']], torana: [['G', 'Close the gate! Lower! LOWER!']], cetiya: [['A', 'A shrine. Go around. I am not that far gone.']], horse: [['K', 'Five hundred horsemen! Send one!'], ['A', 'Cavalry! They sent cavalry!']],
  stones: [['V', 'Throw them!']],
  firepit: [['A', 'Hot! Hot! Hot!']], ironbough: [['A', 'Iron thorns. Of course they are iron.']], cauldron: [['H', 'Soup is on.'], ['H', 'We saved you a pot.']], hound: [['A', 'Good dog? No. Bad dog. BAD DOG!']], shade: [['M', 'Boo.'], ['A', 'One of Māra’s! Cut it down!']],
};
export const PLACETALK = {
  taxila: [['S', 'Is that the boy who was top of the class?'], ['T', 'I said a thousand fingers. I did not think he would do it!'], ['S', 'Hands in your pockets, everyone!'], ['A', 'I had a scholarship, you know.'], ['S', 'He still owes me lunch.']],
  kosala: [['V', 'It is him! Leave the cow! LEAVE THE COW!'], ['A', 'Hello? Anyone? Anyone with fingers?'], ['V', 'We are not home!'], ['A', 'Lovely village. Very quiet.'], ['A', 'That one was on fire when I got here.']],
  jalini: [['W', 'We came as forty. That was the plan. That was the whole plan.'], ['A', 'Home sweet home.'], ['A', 'Who lit the mushrooms?'], ['W', 'Mittens! I told you to wear mittens!'], ['A', 'I have run down deer, horses and elephants. And him? Nothing.']],
  savatthi: [['K', 'That is one man? That one, there? With the necklace?'], ['F', 'Gloves! Get your gloves!'], ['G', 'He is through the gate. He is through the other gate.'], ['K', 'Write this down: we need better gates.'], ['F', 'Fresh ladyfingers! ...Sorry. Bad time.']],
  avici: [['H', 'You are early.'], ['H', 'No gaps, no breaks, no weekends.'], ['A', 'This is only a glimpse, right? Right?'], ['H', 'Your room is ready.'], ['A', 'And he just walks through it. Of course he does.']],
};
export const POWERTALK = { paritta: ['A', 'Mother used to chant this one.'], jivaka: ['A', 'Tastes awful. Works, though.'], iddhi: ['A', 'I am flying! He is still ahead! HOW?'], vessantara: ['A', 'He gave away his kingdom. I will take the fingers.'], kanthaka: ['A', 'A royal horse! Go! GO!'], tanha: ['M', 'Yes. Want more. Want all of it.'], samadhi: ['A', 'Oh. It is quiet in here.'] };
export const HINDTALK = { desire: ['M', 'Shiny, are they not? Take one. Take two.'], illwill: ['M', 'Angry? Good. Faster.'], sloth: ['M', 'So tired. Just rest your eyes.'], restless: ['M', 'Did you leave the lamp on?'], doubt: ['M', 'Is that even the right monk?'] };
export const HURTTALK = [['A', 'My shield! I paid for that!'], ['A', 'Not the bow!'], ['C', 'Finders keepers!'], ['C', 'Ours now!'], ['M', 'That looked like it hurt.']];
export const NEARTALK = [['A', 'Ha! Missed me!'], ['A', 'Too close!'], ['S', 'Did you SEE that?'], ['A', 'Still ten fingers. Mine, I mean.'], ['M', 'Almost.']];
export const SMASHTALK = [['A', 'Out of my way!'], ['A', 'I said MOVE!'], ['V', 'Who is going to clean that up?']];
export const RAGETALK = [['A', 'Bloody-handed, they call me? Watch!'], ['M', 'There he is. There is my boy.']];
export const COUNTTALK = [[25, 'A', 'Twenty-five. Warming up.'], [100, 'A', 'One hundred! Only... a lot to go.'], [250, 'A', 'Two hundred and fifty. My neck hurts.'], [400, 'M', 'Four hundred. I am so proud.'], [500, 'A', 'Halfway! Monk! I am halfway!'], [700, 'A', 'Seven hundred. Why does it not feel like anything?'], [900, 'A', 'Nine hundred. Nearly. Nearly.'], [980, 'M', 'Do not think. Just finish it.']];
export const IDLE = [['A', 'Stop, monk! Stop!'], ['A', 'He is WALKING. I am RUNNING.'], ['A', 'Slow down! Slower! How are you slower and further away?'], ['M', 'He thinks he is chasing the monk.'], ['A', 'I once outran a horse. A good one.']];
