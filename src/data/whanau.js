// All the tuning numbers and words live here. Characters are archetypes, nobody is a villain.
//
// How a fight works: every line they say is a small puzzle. One word in it (the "key", shown in
// gold) tells you which move they need right now. Right move = big damage and a happy reply.
// Wrong move = a grumpy reply, a tiny dent and it costs patience. Repeating your last move does nothing.

// ---- Balance (tweak freely) ----
export const BALANCE = {
  annoy: 24,          // annoyance each relative starts with
  big: 7,             // damage for the move their line asks for
  small: 1,           // damage for any other move
  wrongCost: 1,       // patience lost for a wrong move (or a repeat)
  drain: 1,           // patience lost when they speak...
  drainEvery: 1,      // ...on every Nth turn (their opener always counts)
  dinnerDrainEvery: 3,// the dinner is longer, so it drains less often
  driveDrainSecs: 10, // seconds of driving per patience lost on the map
  winRegen: 2,        // patience gained when someone joins the car
  lossRefill: 5,      // patience after losing a star
  bonusPatience: 1,   // what Nod And Smile restores
};

// ---- The five moves, in button order ----
export const MOVES = {
  subject: { label: 'Loudly Change Subject' },
  cuppa:   { label: 'Pour A Cuppa' },
  nod:     { label: 'Nod And Smile' },
  kai:     { label: 'Share The Kai' },
  radio:   { label: 'Turn Up The Radio' },
};
export const MOVE_ORDER = ['subject', 'cuppa', 'nod', 'kai', 'radio'];

// Line format: [text, wantedMove, keyWord (shown gold), their happy reply, speaker (dinner only)]
// miss: what they say when you pick the wrong move. labels: button text overrides for that person.
export const WHANAU = {
  uncle: {
    key: 'uncle', name: 'Uncle With Opinions', labels: { subject: 'Loudly Change Subject' },
    opener: ["I'm not being funny, but...", 'subject', 'not being funny', "Fine. Fine! Let's talk footy."],
    lines: [
      ['That roundabout was designed by a madman.', 'subject', 'roundabout', 'Madman, yes. Anyway. Did you see the cricket?'],
      ['In my day we had ONE road. One.', 'nod', 'my day', 'Exactly! Finally, someone who gets it.'],
      ['Parking in this town is a crime. A crime!', 'subject', 'crime', 'Alright alright, I can take a hint.'],
      ["I'm parched just thinking about the council.", 'cuppa', 'parched', 'Milk, no sugar. Bless you.'],
      ["Hungry work, complaining. Any snacks?", 'kai', 'snacks', 'Mince pie? Do not mind if I do.'],
      ["It's too quiet in here. Makes a man think.", 'radio', 'quiet', "Is that the cricket? Turn it up!"],
      ['I said to the mayor, I said, listen mate.', 'nod', 'listen', 'And he DID listen. Eventually.'],
    ],
    miss: ["That isn't even related!", 'Hang on, I was mid point.', "Don't interrupt a man with opinions."],
  },
  mil: {
    key: 'mil', name: 'Mother In Law', labels: { kai: 'Take A Plate' },
    opener: ["You've filled out!", 'subject', 'filled out', 'Oh! Yes! Lovely weather for it.'],
    lines: [
      ['You look tired, darling. Sleeping at all?', 'cuppa', 'tired', 'A cuppa! You do spoil me.'],
      ['I made a casserole. Just in case.', 'kai', 'casserole', 'Take two! There is a third in the freezer.'],
      ['That jumper. New? Old? Hard to say.', 'nod', 'jumper', 'I knew you would agree with me.'],
      ["It's so quiet in this car, darling.", 'radio', 'quiet', 'Ooh, Christmas songs! Turn it UP.'],
      ['So when are you two having kids?', 'subject', 'kids', 'Oh. Yes. The weather. Lovely.'],
      ["I'm only saying because I care.", 'nod', 'care', 'I do. I really, really do.'],
      ["I'm gasping for a brew, darling.", 'cuppa', 'gasping', 'Oh, one sugar. Two. Make it three.'],
    ],
    miss: ["You're not listening, darling.", "That's not what I meant at all.", 'Well! I never.'],
  },
  cuzzie: {
    key: 'cuzzie', name: 'Cuzzie', labels: { kai: 'Promise Maccas Later' },
    opener: ['Are we getting Maccas?', 'kai', 'Maccas', 'Later! Pinky promise. Yes!'],
    lines: [
      ["Bro I'm literally starving.", 'kai', 'starving', "Maccas later? Bro. You're the best."],
      ['This car needs better tunes.', 'radio', 'tunes', 'BANGER. Turn it up, cuz.'],
      ['So like, are you coming to my gig?', 'nod', 'gig', "Sick. You're my number one fan."],
      ["It's freezing. Got anything hot?", 'cuppa', 'hot', 'Cheers cuz. Warm hands, warm heart.'],
      ['Can I tell you what my ex did?', 'subject', 'ex', 'Yeah nah, you are right. Moving on.'],
      ['Drive thru. Two minutes. Please.', 'kai', 'Drive thru', 'Nuggets later. I can wait. Barely.'],
    ],
    miss: ['Nah, not that, cuz.', 'Bro. Maccas. Focus.', 'I will allow it. But no.'],
  },
  nan: {
    key: 'nan', name: 'Nan', special: 'nan', labels: { nod: 'Yes Nan' },
    opener: ['Yes dear, now where was I?'],
    lines: [
      ['Your grandfather and the tram. What a day.'],
      ['It was a Tuesday. Or a Thursday. A day.'],
      ['And then the man from the council arrived.'],
      ['I told him straight: not in my garden.'],
      ['Which reminds me of the time with the ham.'],
    ],
    miss: ['Pardon, dear?', 'Speak up, I left my ears at home.', 'Is that the vicar?'],
  },
  dad: {
    key: 'dad', name: 'Dad With Dad Jokes', labels: { radio: 'Groan Loudly' },
    opener: ["Hi hungry, I'm Dad.", 'radio', "I'm Dad", 'Ha! Tough crowd. I will be here all week.'],
    lines: [
      ['I used to hate facial hair, but it grew on me.', 'radio', 'grew on me', 'Worth it. Worth every groan.'],
      ['I could eat a horse. Or a hotdog.', 'kai', 'eat', 'Hotdog it is. Do not tell your mother.'],
      ['Do you KNOW your tyre pressure? Do you?', 'subject', 'tyre pressure', 'Never mind. Nobody ever knows.'],
      ['Ah, I am tuckered out. Is there a flask in here?', 'cuppa', 'flask', 'Cheers. Dad needs a sit.'],
      ['Did you see my new shed? Eh? EH?', 'nod', 'shed', 'Thanks mate. It has shelves.'],
      ['What do you call a fish with no eyes? A fsh.', 'radio', 'fsh', 'He is crying with laughter. Alone.'],
    ],
    miss: ['Not even a chuckle?', 'Tough crowd.', 'Dad jokes are an art, you know.'],
  },
  auntie: {
    key: 'auntie', name: 'Auntie With Too Much Kai', labels: { kai: 'Take A Plate', cuppa: 'Say Yes To A Brew' },
    opener: ['Take a plate, take two.', 'kai', 'plate', 'Good. Now take a second plate.'],
    lines: [
      ["You're all skin and bone! Eat something.", 'kai', 'Eat', 'Seconds! And a container for later.'],
      ['I bake when I am worried, you know.', 'nod', 'worried', 'You are such a good listener.'],
      ['Who is for a brew? I have three kinds.', 'cuppa', 'brew', 'Earl Grey! Lovely. Biscuit with that?'],
      ["It's so quiet. Let me put the radio on.", 'radio', 'radio', 'Oh, that is lovely. Is that Bublé?'],
      ['Did you hear what happened with Marjorie?', 'subject', 'Marjorie', 'Right. Right. Not my business. Pavlova?'],
      ["Sit, sit, you'll love this trifle.", 'kai', 'trifle', 'Aren\'t you a darling. More custard.'],
    ],
    miss: ['No no, take a plate.', 'Lovely dear, but have you eaten?', 'Not even a sausage roll?'],
  },
  niece: {
    key: 'niece', name: 'Niece In A Tutu', labels: {},
    opener: ['Can I put my music on?', 'radio', 'music', 'YES. Chorus incoming. Hold on.'],
    lines: [
      ["Can you go faster? My song is 120 beats.", 'radio', 'song', 'HIT THE CHORUS. Everyone sing.'],
      ['Watch my routine! Watch! Watch!', 'nod', 'Watch', 'Did you see the spin? You saw the spin.'],
      ['Why do grown ups talk about the weather?', 'subject', 'weather', 'Ooh, a tractor! Look! A tractor!'],
      ["I'm thirsty. Any hot chocolate in your flask?", 'cuppa', 'hot chocolate', 'With marshmallows? Best day ever.'],
      ["I'm starving. Are there snacks?", 'kai', 'snacks', 'Yay. Crumbs on the seats. Sorry.'],
      ['Do my tutu sparkles look dumb?', 'nod', 'sparkles', 'I KNEW it. Sparkly forever.'],
    ],
    miss: ["That's not my song!", "You're boring me.", 'Uncle! They are not listening!'],
  },
  koro: {
    key: 'koro', name: 'Koro With The One Story', labels: { nod: 'Ask About The Fishing', kai: 'Try The Fish' },
    opener: ['Did I ever tell you about the fish?', 'nod', 'fish', 'Forty minutes I fought that thing!'],
    lines: [
      ['It was THIS big. No, bigger than that.', 'nod', 'THIS big', 'Bigger! You get it. Nobody else does.'],
      ["Been up since four. Throat's dry as.", 'cuppa', 'Throat', 'Black, one sugar. You are a good one.'],
      ['Smoked fish. My own recipe, that.', 'kai', 'Smoked fish', 'Try the skin. Best bit, the skin.'],
      ['Your uncle thinks he can fish. Ha!', 'subject', 'uncle', 'Anyway. Weather is turning.'],
      ['Quiet day on the water. Peaceful.', 'radio', 'Quiet', 'Is that the Hollies? Turn it up.'],
      ['And then the line went tight...', 'nod', 'tight', 'TIGHT. You were there. You felt it.'],
    ],
    miss: ['Not that. The fish!', 'Eh? Speak up.', 'Where was I? The fish.'],
  },
  nephew: {
    key: 'nephew', name: 'Nephew With The Cards', labels: { kai: 'Offer To Swap Cards' },
    opener: ['Do you want to swap cards?', 'kai', 'swap cards', 'Deal! No takebacks!'],
    lines: [
      ["I'll swap you my dragon for a snack.", 'kai', 'snack', 'Deal! Best trade of my life.'],
      ['Look at this holo! LOOK at it.', 'nod', 'holo', 'I know right? Worth like a million.'],
      ['Can I tell you every card in my deck?', 'subject', 'every card', 'Oh. Okay. Do you like dinosaurs?'],
      ['My hands are cold. Cold cold.', 'cuppa', 'cold', 'Warm cup. Warm hands. Thanks!'],
      ["I'm making up a song about my cards.", 'radio', 'song', 'It has a chorus! Turn it up!'],
      ["This one's worth, like, forty bucks.", 'nod', 'forty bucks', 'You get me. Nobody else gets me.'],
    ],
    miss: ["That's not a trade.", "You're not even looking at my cards.", 'Hmm. No.'],
  },
};
export const KEYS = Object.keys(WHANAU);

// ---- Christmas dinner: three courses. Different relatives chime in, each needs a different move ----
export const DINNER = {
  name: 'Christmas Dinner',
  phases: [
    {
      annoy: 18, opener: ['Everyone talks at once. Nobody is listening!', 'subject', 'talks at once', 'Quieter now. One conversation at a time.', null],
      lines: [
        ['And ANOTHER thing about the parking...', 'subject', 'parking', 'Fine. Footy. I can talk footy.', 'uncle'],
        ['Is everyone eating enough? Anyone?', 'kai', 'eating', 'Oh, lovely. You are eating.', 'mil'],
        ['Can we have music? This is boring.', 'radio', 'music', 'YES. Everyone dance!', 'niece'],
        ['Did I mention the fish? The BIG one?', 'nod', 'fish', 'You were listening. Beautiful.', 'koro'],
        ['Is that tea I smell, dear?', 'cuppa', 'tea', 'Two sugars. You are a good one.', 'nan'],
        ['Listen, can I tell you about my gig?', 'nod', 'gig', 'Sick. Best audience ever.', 'cuzzie'],
      ],
    },
    {
      annoy: 18, opener: ['Grace goes on and on. The food is cooling!', 'kai', 'food', 'Plates are moving. Amen!', null],
      lines: [
        ['Is the turkey nervous? It is stuffed.', 'radio', 'stuffed', 'Groaned! He is delighted.', 'dad'],
        ['There is more trifle. There is ALWAYS more.', 'kai', 'trifle', 'Seconds for all. Containers too.', 'auntie'],
        ['Check out my new holo card!', 'nod', 'holo', 'Worth a million. He knows.', 'nephew'],
        ['These crackers are a scandal. A SCANDAL.', 'subject', 'scandal', 'Hat on. Scandal forgotten.', 'uncle'],
        ['My throat is parched, darling.', 'cuppa', 'parched', 'Tea for the table!', 'mil'],
        ['I am so over this ham. Maccas?', 'subject', 'Maccas', 'No Maccas. Pavlova instead!', 'cuzzie'],
      ],
    },
    {
      annoy: 18, opener: ['Who is doing the dishes? Anyone? Anyone?', 'radio', 'dishes', 'Music on. Suddenly everyone is helping.', null],
      lines: [
        ['Who wants to dry? I will supervise.', 'subject', 'supervise', 'Nobody heard. Perfect.', 'dad'],
        ['I did the dishes last year!', 'nod', 'last year', 'Fair. She is right. She did.', 'niece'],
        ['Sore knee. Need a hot drink for it.', 'cuppa', 'hot drink', 'Warm. Settled. Knee fine now.', 'koro'],
        ['Take leftovers! Take them ALL!', 'kai', 'leftovers', 'Containers handed out. Victory.', 'auntie'],
        ['It is very, very quiet, isn\'t it?', 'radio', 'quiet', 'Nan taps her foot. Nan!', 'nan'],
        ['In MY day the dishes did themselves.', 'nod', 'my day', 'Vindicated. He carries two plates.', 'uncle'],
      ],
    },
  ],
};
