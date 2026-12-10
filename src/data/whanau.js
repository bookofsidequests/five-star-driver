// All the tuning numbers and words live here. Characters are archetypes, nobody is a villain.

// ---- Balance (tweak freely) ----
export const BALANCE = {
  annoy: 20,          // default annoyance each relative starts with
  big: 6,             // damage when you hit their weakness
  small: 2,           // damage for any other move
  tiny: 1,            // damage for Nod And Smile on a non-weakness
  drain: 1,           // patience lost when they speak...
  drainEvery: 2,      // ...on every Nth turn (their opener always counts)
  winRegen: 4,        // patience gained when someone joins the car
  lossRefill: 5,      // patience after losing a star
  bonusPatience: 1,   // what Nod And Smile restores
};

// ---- The five moves, in button order ----
export const MOVES = {
  subject: { label: 'Loudly Change Subject', cost: 1 },
  cuppa:   { label: 'Offer A Cuppa',          cost: 1 },
  nod:     { label: 'Nod And Smile',          cost: 0 },
  kai:     { label: 'Pass The Kai',           cost: 1 },
  radio:   { label: 'Turn Up The Radio',      cost: 1 },
};
export const MOVE_ORDER = ['subject', 'cuppa', 'nod', 'kai', 'radio'];

// ---- The cast, in the order they appear in the HUD ----
// weak: the move that does big damage. labels: button text overrides for that person.
export const WHANAU = {
  uncle: {
    key: 'uncle', name: 'Uncle With Opinions', weak: 'subject',
    opener: "I'm not being funny, but...",
    lines: [
      'Who thought a roundabout was a good idea?',
      'Parking in this town is a crime. A crime!',
      'That cone has been there since June.',
      "Kids these days don't even indicate.",
      "I'm just saying, a left turn is a left turn.",
    ],
    hint: 'He is winding up. Drown him out with a brand new subject...',
  },
  mil: {
    key: 'mil', name: 'Mother In Law', weak: 'cuppa',
    opener: "You've filled out!",
    lines: [
      'Have you eaten? You look like you have not.',
      'I only say it because I love you, darling.',
      'Is that the same jumper as last year?',
      'You drive so carefully, bless you.',
      'Pop the kettle on when we get there.',
    ],
    hint: 'She keeps eyeing a kettle. They look like they could use a cuppa...',
  },
  cuzzie: {
    key: 'cuzzie', name: 'Cuzzie', weak: 'kai', labels: { kai: 'Promise Maccas Later' },
    opener: 'Are we getting Maccas?',
    lines: [
      'Just a quick drive thru. Nobody will know.',
      'I can taste the nuggets already.',
      'Do they still do the apple pies?',
      "I'm not hungry. I'm just saying Maccas.",
      'Left at the golden arches. Left!',
    ],
    hint: 'Cuzzie only thinks about food. Promise something tasty...',
  },
  nan: {
    key: 'nan', name: 'Nan', weak: 'nod', special: 'nan', labels: { nod: 'Yes Nan' },
    opener: 'Yes dear, now where was I?',
    lines: [
      'Your grandfather and the tram. What a day.',
      'It was a Tuesday. Or a Thursday.',
      'And then the man from the council arrived.',
      'I told him straight: not in my garden.',
      'Which reminds me of the time with the ham.',
    ],
    hint: 'Nobody beats Nan. Nod, smile and see the story out.',
  },
  dad: {
    key: 'dad', name: 'Dad With Dad Jokes', weak: 'radio', labels: { radio: 'Groan Loudly' },
    opener: "Hi hungry, I'm Dad.",
    lines: [
      'I used to be a banker, but I lost interest.',
      'Why was the scarecrow promoted? Outstanding.',
      'I would tell a construction joke, but...',
      'What do you call cheese that is not yours?',
      'Nacho cheese! Get it? Nacho!',
    ],
    hint: 'Only one thing stops a dad joke. A really loud groan...',
  },
  auntie: {
    key: 'auntie', name: 'Auntie With Too Much Kai', weak: 'kai',
    opener: 'Take a plate, take two.',
    lines: [
      "There's pavlova, trifle and a little ham.",
      'You are not leaving without a container.',
      'I made too much. I always make too much.',
      'Just a small plate. A small plate. Sit.',
      'Have you tried the sausage rolls yet?',
    ],
    hint: 'She will not stop until someone takes a plate...',
  },
  niece: {
    key: 'niece', name: 'Niece In A Tutu', weak: 'radio',
    opener: 'Can I put my music on?',
    lines: [
      "It's only my one song. On repeat.",
      'I am practising my routine back here.',
      'Can you go faster? It matches the tempo.',
      'Do you have an aux cord? Please? Please?',
      'This is the best bit! Wait for it. Wait.',
    ],
    hint: 'She just wants her song. Turn it up...',
  },
  koro: {
    key: 'koro', name: 'Koro With The One Story', weak: 'nod', labels: { nod: 'Ask About The Fishing' },
    opener: 'Did I ever tell you about the fish?',
    lines: [
      'It was this big. No, bigger than that.',
      'Forty minutes I fought that thing.',
      "Your uncle was there. He'll tell you.",
      'I still have the photo somewhere.',
      'Best fishing trip of my life, that one.',
    ],
    hint: 'Koro lights up when you ask about the fishing...',
  },
  nephew: {
    key: 'nephew', name: 'Nephew With The Cards', weak: 'kai', labels: { kai: 'Offer To Swap Cards' },
    opener: 'Do you want to swap cards?',
    lines: [
      'I have two shiny ones. Two!',
      'This one is a holo. It is basically rare.',
      "I'll swap you a common for your sandwich.",
      'A fair trade, honest. Mostly fair.',
      'Do you have any with a dragon on them?',
    ],
    hint: 'He wants to trade. Offer a swap...',
  },
};
export const KEYS = Object.keys(WHANAU);

// ---- Christmas dinner: three phases, each needs a different move ----
export const DINNER = {
  name: 'Christmas Dinner',
  phases: [
    { weak: 'subject', annoy: 12, opener: 'Everyone talks at once. Nobody is listening!',
      hint: 'Too many voices. Someone has to change the subject, loudly.',
      lines: ['Pass the salt!', 'Who moved my chair?', 'Is that the cricket on?', 'Speak up, I cannot hear!'] },
    { weak: 'kai', annoy: 12, opener: 'Grace has gone on a long time. The food is cooling!',
      hint: 'The food is going cold. Get it moving around the table.',
      lines: ['Is anyone going to carve?', 'The gravy boat is empty!', 'Save me some ham!', 'Pass the pavlova this way!'] },
    { weak: 'radio', annoy: 12, opener: 'Who is doing the dishes? Anyone? Anyone?',
      hint: 'Nobody wants dishes. Turn up the music and get everyone up!',
      lines: ['I did them last year!', 'I have a sore knee.', "I'll dry if someone washes.", 'Is there more trifle?'] },
  ],
};
