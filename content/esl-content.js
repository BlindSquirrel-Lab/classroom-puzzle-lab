// =====================================================================
//  ESL CONTENT: built-in English-learner content for the ESL level of the
//  language games, and for the five ESL games (Sentence Builder, Listen
//  and Tap, Fix the Mistake, Verb Tense Sort, Odd One Out).
//  Style rules: no dashes in student text. Explanations start with
//  "Reason:" (the game adds the label). Quote marks go around only the
//  word or letter, with the period outside: no "s".
// =====================================================================
window.ESL_CONTENT = {

  // ---------- Category Match: 4 groups of 4 ----------
  categoryMatch: [
    { title: "At home", groups: [
      { name: "Rooms", words: ["kitchen", "bedroom", "bathroom", "garage"] },
      { name: "Furniture", words: ["sofa", "table", "bed", "desk"] },
      { name: "Kitchen things", words: ["fork", "spoon", "plate", "cup"] },
      { name: "For cleaning", words: ["soap", "towel", "broom", "sponge"] } ] },
    { title: "Food and drinks", groups: [
      { name: "Fruit", words: ["apple", "banana", "grape", "peach"] },
      { name: "Vegetables", words: ["carrot", "potato", "onion", "lettuce"] },
      { name: "Drinks", words: ["tea", "juice", "milk", "coffee"] },
      { name: "Breakfast foods", words: ["eggs", "toast", "cereal", "pancakes"] } ] },
    { title: "People", groups: [
      { name: "Family", words: ["aunt", "uncle", "cousin", "grandma"] },
      { name: "Jobs", words: ["nurse", "pilot", "chef", "farmer"] },
      { name: "People at school", words: ["teacher", "student", "principal", "coach"] },
      { name: "Feelings", words: ["happy", "sad", "angry", "scared"] } ] },
    { title: "Around town", groups: [
      { name: "Places", words: ["bank", "park", "library", "pharmacy"] },
      { name: "Ways to travel", words: ["bus", "taxi", "train", "bike"] },
      { name: "Shopping words", words: ["price", "receipt", "sale", "cash"] },
      { name: "Directions", words: ["left", "right", "straight", "behind"] } ] },
    { title: "Time", groups: [
      { name: "Days", words: ["Monday", "Tuesday", "Friday", "Sunday"] },
      { name: "Months", words: ["March", "July", "October", "December"] },
      { name: "Seasons", words: ["spring", "summer", "fall", "winter"] },
      { name: "Times of day", words: ["morning", "noon", "evening", "midnight"] } ] },
    { title: "Travel", groups: [
      { name: "At the airport", words: ["gate", "passport", "luggage", "flight"] },
      { name: "At the hotel", words: ["lobby", "room service", "reservation", "checkout"] },
      { name: "Paying", words: ["credit card", "tip", "bill", "change"] },
      { name: "Weather", words: ["sunny", "cloudy", "windy", "rainy"] } ] },
    { title: "At work", groups: [
      { name: "Office things", words: ["printer", "stapler", "laptop", "folder"] },
      { name: "Meeting words", words: ["agenda", "minutes", "presentation", "deadline"] },
      { name: "Email words", words: ["reply", "forward", "attach", "subject"] },
      { name: "People at work", words: ["manager", "colleague", "client", "intern"] } ] },
    { title: "Action words", groups: [
      { name: "Cooking", words: ["bake", "boil", "fry", "chop"] },
      { name: "Moving your body", words: ["run", "jump", "swim", "climb"] },
      { name: "Talking", words: ["say", "tell", "ask", "answer"] },
      { name: "Thinking", words: ["think", "know", "guess", "remember"] } ] }
  ],

  // ---------- Cipher Lab: short, useful sentences ----------
  cipher: [
    ["GOOD MORNING", "A hello before noon"], ["THANK YOU", "What you say after a gift"],
    ["SEE YOU LATER", "A way to say goodbye"], ["WHERE IS THE BUS", "A question when you travel"],
    ["I LIKE TEA", "A drink I enjoy"], ["NICE TO MEET YOU", "What you say to someone new"],
    ["HOW ARE YOU", "A friendly question"], ["THE STORE IS OPEN", "You can go shopping now"],
    ["IT IS COLD TODAY", "A weather report"], ["MY NAME IS SAM", "Telling someone who you are"],
    ["EXCUSE ME", "A polite way to get attention"], ["HAVE A NICE DAY", "A friendly goodbye"],
    ["THE TRAIN IS LATE", "Bad news at the station"], ["I AM HUNGRY", "Time to eat"],
    ["CAN YOU HELP ME", "Asking for help"], ["THE MEETING IS AT TEN", "A time at work"],
    ["PLEASE SIT DOWN", "A polite request"], ["HAPPY BIRTHDAY", "A wish for a special day"],
    ["I LOVE MY FAMILY", "Words about the people at home"], ["SEE YOU TOMORROW", "Goodbye until the next day"]
  ],

  // ---------- Silly Stories: everyday stories (nouns, verbs, adjectives) ----------
  stories: [
    { title: "A Busy Morning", theme: "Everyday life",
      story: "Every morning, I wake up at seven. First, I drink {a} [adjective|hot] cup of [noun|coffee]. Then I [verb|walk] to the bus stop with my [adjective|big] [noun|bag]. On the bus, I like to [verb|read] {a} [noun|book]. When I get to work, my [adjective|friendly] boss says, \"Good morning!\" I [verb|smile] and sit down at my [noun|desk]." },
    { title: "My Trip to the City", theme: "Everyday life",
      story: "Last summer, my family took {a} [adjective|long] trip to the city. We stayed in {a} [adjective|small] hotel next to {a} [noun|park]. Every day we wanted to [verb|eat] at a new restaurant. My little brother ordered {a} [noun|sandwich] and {a} [adjective|cold] [noun|drink]. At night we liked to [verb|walk] by the river and look at the [adjective|bright] lights. It was the best [noun|vacation] ever!" },
    { title: "A New Job", theme: "Everyday life",
      story: "Today was my first day at {a} [adjective|new] job. My manager gave me {a} [noun|laptop] and {a} [adjective|blue] [noun|notebook]. In the meeting, I had to [verb|talk] about my ideas. Everyone was very [adjective|kind]. At lunch, my colleague showed me how to [verb|order] food from the [noun|cafe]. After work, I went home and told my [noun|family] all about it." }
  ],

  // ---------- Sentence Builder ----------
  // Easy: tiles are chunks split by " / ". Medium and Challenge: one tile per word.
  sentences: {
    easy: [
      ["🐕⚽", "The dog / is chasing / a ball."], ["🍎", "I / eat / an apple."],
      ["🏫", "We / go / to school."], ["🌧️", "It / is raining / today."],
      ["📖", "She / is reading / a book."], ["☕", "He / drinks / coffee."],
      ["🚌", "They / take / the bus."], ["🐱🛏️", "The cat / is sleeping / on the bed."],
      ["🍕", "We / like / pizza."], ["⚽", "My brother / plays / soccer."]
    ],
    medium: [
      ["🏊", "Do you like to swim?"], ["🍳", "My mother cooks dinner every night."],
      ["😴", "I do not sleep in the afternoon."], ["✈️", "Is your flight on time?"],
      ["🛒", "She is buying milk at the store."], ["📱", "He does not have a phone."],
      ["🎂", "Today is my sister's birthday."], ["🚲", "Can I borrow your bike?"],
      ["☀️", "It is hot and sunny outside."], ["📚", "Where is the library?"]
    ],
    challenge: [
      ["", "Yesterday we visited our grandparents in the city."], ["", "I stayed home because I was sick."],
      ["", "She wanted to go, but she was too tired."], ["", "After dinner, we usually take a walk."],
      ["", "Could you send me the report by Friday?"], ["", "I have lived here for three years."],
      ["", "If it rains tomorrow, we will stay inside."], ["", "He was late because the train was delayed."],
      ["", "Before the meeting, please read the agenda."], ["", "We are going to travel to Japan next summer."]
    ]
  },

  // ---------- Listen and Tap ----------
  pictures: {
    "Food": [["🍎", "apple"], ["🍌", "banana"], ["🍞", "bread"], ["🥛", "milk"], ["🧀", "cheese"], ["🥚", "egg"], ["🍇", "grapes"], ["🥕", "carrot"]],
    "Animals": [["🐶", "dog"], ["🐱", "cat"], ["🐟", "fish"], ["🐦", "bird"], ["🐴", "horse"], ["🐮", "cow"], ["🐷", "pig"], ["🐭", "mouse"]],
    "Home": [["🛏️", "bed"], ["🪑", "chair"], ["🚪", "door"], ["🪟", "window"], ["🕒", "clock"], ["🛋️", "sofa"], ["💡", "light"], ["🔑", "key"]],
    "School": [["✏️", "pencil"], ["📖", "book"], ["🎒", "backpack"], ["✂️", "scissors"], ["📏", "ruler"], ["🖍️", "crayon"], ["💻", "computer"], ["📅", "calendar"]],
    "Body": [["✋", "hand"], ["👁️", "eye"], ["👂", "ear"], ["👃", "nose"], ["👄", "mouth"], ["🦶", "foot"], ["🦷", "tooth"], ["💪", "arm"]],
    "Weather": [["☀️", "sun"], ["🌧️", "rain"], ["❄️", "snow"], ["🌈", "rainbow"], ["⚡", "lightning"], ["🌬️", "wind"], ["☁️", "cloud"], ["🌙", "moon"]],
    "Clothes": [["👕", "shirt"], ["👖", "pants"], ["👟", "shoes"], ["🧢", "cap"], ["🧦", "socks"], ["🧥", "coat"], ["👗", "dress"], ["🧤", "gloves"]],
    "Travel": [["✈️", "airplane"], ["🚗", "car"], ["🚌", "bus"], ["🚆", "train"], ["🚲", "bike"], ["🚢", "ship"], ["🚕", "taxi"], ["🗺️", "map"]]
  },
  // Challenge: two words that differ by one sound.
  pairs: [
    [["💡", "light"], ["➡️", "right"]], [["🔒", "lock"], ["🪨", "rock"]], [["🥛", "glass"], ["🌱", "grass"]],
    [["👑", "crown"], ["🤡", "clown"]], [["🌧️", "rain"], ["🛣️", "lane"]], [["▶️", "play"], ["🙏", "pray"]],
    [["🍖", "pork"], ["🍴", "fork"]], [["🏆", "best"], ["🦺", "vest"]], [["⛵", "boat"], ["🗳️", "vote"]],
    [["🚰", "sink"], ["🤔", "think"]], [["🐭", "mouse"], ["👄", "mouth"]], [["🐑", "sheep"], ["🚢", "ship"]]
  ],

  // ---------- Fix the Mistake ----------
  // Easy: [wrong sentence, right sentence, reason]. Pick the correct one.
  fixEasy: [
    ["I have a apple.", "I have an apple.", "Use \"an\" before a vowel sound: an apple, an egg."],
    ["She have two cats.", "She has two cats.", "With he, she or it, use \"has\"."],
    ["They is my friends.", "They are my friends.", "With they, use \"are\"."],
    ["He go to work every day.", "He goes to work every day.", "With he, she or it, add \"s\" to the verb."],
    ["I am from the Korea.", "I am from Korea.", "Most country names have no \"the\"."],
    ["There is three chairs.", "There are three chairs.", "For more than one thing, use \"there are\"."],
    ["I can to swim.", "I can swim.", "After \"can\", use the verb with no \"to\"."],
    ["She is doctor.", "She is a doctor.", "Use \"a\" before a job: a doctor, a teacher."],
    ["We was late.", "We were late.", "With we, use \"were\"."],
    ["Do she like tea?", "Does she like tea?", "With he, she or it, ask with \"does\"."]
  ],
  // Medium and Challenge: tap the wrong word, then pick the fix.
  // [sentence, wrong word, right word, two other choices, reason]
  fix: {
    medium: [
      ["Yesterday I go to the store.", "go", "went", ["goes", "going"], "\"Yesterday\" means the past. \"go\" becomes \"went\"."],
      ["He don't like coffee.", "don't", "doesn't", ["not", "isn't"], "With he, she or it, use \"doesn't\"."],
      ["My sister is taller then me.", "then", "than", ["that", "when"], "Use \"than\" to compare two things."],
      ["I didn't went to school.", "went", "go", ["goes", "gone"], "After \"didn't\", use the simple verb: \"go\"."],
      ["She is good in math.", "in", "at", ["on", "to"], "We say \"good at\" something."],
      ["We arrived to the hotel late.", "to", "at", ["on", "for"], "We say \"arrive at\" a place like a hotel."],
      ["I have many homeworks.", "homeworks", "homework", ["homeworking", "homeworked"], "\"Homework\" has no \"s\". You can't count it."],
      ["The childrens are playing.", "childrens", "children", ["child", "childs"], "\"Children\" already means more than one. It has no \"s\"."],
      ["She speaks English very good.", "good", "well", ["goodly", "best"], "Use \"well\" to say how someone does something."],
      ["Is this your bag? No, it is my.", "my", "mine", ["me", "I"], "At the end of a sentence, use \"mine\"."]
    ],
    challenge: [
      ["The meeting is in Monday.", "in", "on", ["at", "by"], "Use \"on\" with days: on Monday."],
      ["I look forward to meet you.", "meet", "meeting", ["met", "meets"], "After \"look forward to\", use the \"ing\" form."],
      ["Please send me the informations.", "informations", "information", ["informing", "informs"], "\"Information\" has no \"s\". You can't count it."],
      ["She has worked here for 2019.", "for", "since", ["from", "at"], "Use \"since\" with a starting point, like a year."],
      ["Each of the managers have an office.", "have", "has", ["having", "are"], "\"Each\" means one at a time, so use \"has\"."],
      ["I am used to work late.", "work", "working", ["worked", "works"], "After \"used to\" (meaning familiar with), use the \"ing\" form."],
      ["The price has raised by 10 percent.", "raised", "risen", ["rose", "rised"], "Prices \"rise\". With \"has\", use \"risen\"."],
      ["Let's make a meeting tomorrow.", "make", "have", ["do", "take"], "In English, we \"have\" a meeting."],
      ["He gave me an advice.", "an", "some", ["a", "many"], "You can't count \"advice\", so say \"some advice\"."],
      ["I'm interesting in this job.", "interesting", "interested", ["interest", "interests"], "Use \"interested\" for how you feel."]
    ]
  },

  // ---------- Verb Tense Sort (change the verb) ----------
  // [sentence with ___, base verb, right answer(s), choices, time words, reason]
  verbs: {
    easy: [
      ["Last night I ___ a movie.", "watch", ["watched"], ["watch", "watched", "will watch"], "Last night", "\"Last night\" tells you it's the past."],
      ["Tomorrow we ___ our grandmother.", "visit", ["will visit"], ["visited", "visit", "will visit"], "Tomorrow", "\"Tomorrow\" tells you it's the future."],
      ["Every day she ___ to work.", "walk", ["walks"], ["walked", "walks", "will walk"], "Every day", "\"Every day\" tells you it happens again and again, so use the present."],
      ["Yesterday they ___ soccer.", "play", ["played"], ["play", "played", "will play"], "Yesterday", "\"Yesterday\" tells you it's the past."],
      ["Next week I ___ a new job.", "start", ["will start"], ["started", "start", "will start"], "Next week", "\"Next week\" tells you it's the future."],
      ["Right now he ___ dinner.", "cook", ["is cooking"], ["cooked", "is cooking", "will cook"], "Right now", "\"Right now\" tells you it's happening at this moment."],
      ["Two days ago we ___ the museum.", "visit", ["visited"], ["visit", "visited", "will visit"], "Two days ago", "\"Two days ago\" tells you it's the past."],
      ["Every morning I ___ coffee.", "drink", ["drink"], ["drank", "drink", "will drink"], "Every morning", "\"Every morning\" tells you it happens again and again, so use the present."],
      ["Last year she ___ in Seoul.", "live", ["lived"], ["live", "lived", "will live"], "Last year", "\"Last year\" tells you it's the past."],
      ["Tonight we ___ pizza.", "order", ["will order"], ["ordered", "order", "will order"], "Tonight", "\"Tonight\" is later today, so use the future."]
    ],
    medium: [
      ["Yesterday I ___ my keys.", "lose", ["lost"], ["lose", "lost", "losed"], "Yesterday", "\"lose\" becomes \"lost\" in the past."],
      ["Last week she ___ a new car.", "buy", ["bought"], ["buyed", "bought", "buy"], "Last week", "\"buy\" becomes \"bought\" in the past."],
      ["We ___ lunch at noon every day.", "eat", ["eat"], ["ate", "eat", "eats"], "every day", "\"Every day\" means the present. With we, use \"eat\"."],
      ["He ___ to Busan last month.", "go", ["went"], ["goed", "went", "gone"], "last month", "\"go\" becomes \"went\" in the past."],
      ["Tomorrow they ___ us the report.", "send", ["will send"], ["sent", "will send", "sended"], "Tomorrow", "\"Tomorrow\" tells you it's the future."],
      ["I ___ him at the airport yesterday.", "see", ["saw"], ["seen", "saw", "seed"], "yesterday", "\"see\" becomes \"saw\" in the past."],
      ["She always ___ the bus to work.", "take", ["takes"], ["took", "takes", "taking"], "always", "\"Always\" means it happens again and again. With she, use \"takes\"."],
      ["Last night we ___ a great dinner.", "have", ["had"], ["haved", "had", "has"], "Last night", "\"have\" becomes \"had\" in the past."],
      ["Next month I ___ to New York.", "fly", ["will fly"], ["flew", "will fly", "flied"], "Next month", "\"Next month\" tells you it's the future."],
      ["He ___ a letter to the manager yesterday.", "write", ["wrote"], ["writed", "wrote", "written"], "yesterday", "\"write\" becomes \"wrote\" in the past."]
    ],
    challenge: [
      ["Last summer we ___ to Japan.", "fly", ["flew"], [], "Last summer", "\"fly\" becomes \"flew\" in the past."],
      ["She has ___ here for five years.", "work", ["worked"], [], "has", "After \"has\", use \"worked\"."],
      ["I ___ my wallet on the train yesterday.", "leave", ["left"], [], "yesterday", "\"leave\" becomes \"left\" in the past."],
      ["They ___ the contract last Friday.", "sign", ["signed"], [], "last Friday", "\"Last Friday\" tells you it's the past."],
      ["The meeting ___ at nine this morning.", "begin", ["began"], [], "this morning", "\"begin\" becomes \"began\" in the past."],
      ["I have never ___ sushi before.", "eat", ["eaten"], [], "have never", "After \"have\", use \"eaten\"."],
      ["We ___ about the budget tomorrow.", "talk", ["will talk", "are going to talk"], [], "tomorrow", "\"Tomorrow\" tells you it's the future."],
      ["Last week she ___ me a great idea.", "give", ["gave"], [], "Last week", "\"give\" becomes \"gave\" in the past."],
      ["Right now the team ___ on the new plan.", "work", ["is working"], [], "Right now", "\"Right now\" means it's happening at this moment."],
      ["He ___ the news an hour ago.", "hear", ["heard"], [], "an hour ago", "\"hear\" becomes \"heard\" in the past."]
    ]
  },

  // ---------- Odd One Out ----------
  // [four words, the odd one, what the other three are, two wrong group choices]
  odd: {
    easy: [
      [["apple", "banana", "chair", "orange"], "chair", "fruit"],
      [["dog", "cat", "car", "rabbit"], "car", "animals"],
      [["red", "blue", "green", "table"], "table", "colors"],
      [["shirt", "pants", "shoes", "milk"], "milk", "clothes"],
      [["Monday", "Friday", "Sunday", "March"], "March", "days of the week"],
      [["bus", "train", "taxi", "bread"], "bread", "ways to travel"],
      [["eye", "nose", "ear", "pencil"], "pencil", "parts of the face"],
      [["mother", "father", "sister", "doctor"], "doctor", "family"],
      [["rain", "snow", "wind", "lamp"], "lamp", "weather"],
      [["one", "three", "seven", "blue"], "blue", "numbers"]
    ],
    medium: [
      [["happy", "angry", "kitchen", "tired"], "kitchen", "feelings", ["colors", "places"]],
      [["run", "jump", "table", "swim"], "table", "actions", ["things", "feelings"]],
      [["doctor", "teacher", "chef", "garden"], "garden", "jobs", ["places", "foods"]],
      [["kitchen", "bedroom", "bathroom", "sandwich"], "sandwich", "rooms in a house", ["foods", "jobs"]],
      [["spring", "summer", "winter", "Tuesday"], "Tuesday", "seasons", ["days", "months"]],
      [["fork", "spoon", "knife", "pillow"], "pillow", "things you eat with", ["things in a bedroom", "tools"]],
      [["hot", "cold", "warm", "loud"], "loud", "temperature words", ["sound words", "colors"]],
      [["pharmacy", "bank", "library", "banana"], "banana", "places in a town", ["foods", "jobs"]],
      [["quickly", "slowly", "happily", "table"], "table", "words that tell how", ["things", "feelings"]],
      [["cousin", "aunt", "uncle", "neighbor"], "neighbor", "family members", ["people at work", "jobs"]]
    ],
    challenge: [
      [["invoice", "receipt", "bill", "holiday"], "holiday", "papers about money", ["travel words", "feelings"]],
      [["increase", "rise", "grow", "decline"], "decline", "words that mean \"go up\"", ["words that mean \"go down\"", "colors"]],
      [["colleague", "manager", "client", "sofa"], "sofa", "people at work", ["furniture", "family"]],
      [["departure", "arrival", "layover", "salary"], "salary", "flight words", ["money words", "food words"]],
      [["honest", "polite", "kind", "rude"], "rude", "good qualities in a person", ["bad qualities", "weather words"]],
      [["agenda", "meeting", "presentation", "vacation"], "vacation", "work meeting words", ["travel words", "school subjects"]],
      [["always", "often", "usually", "never"], "never", "words for something that happens a lot", ["times of day", "places"]],
      [["analyze", "compare", "predict", "sleep"], "sleep", "thinking words", ["feelings", "foods"]],
      [["budget", "profit", "revenue", "weather"], "weather", "money words in business", ["travel words", "feelings"]],
      [["fact", "opinion", "idea", "banana"], "banana", "thinking words", ["jobs", "colors"]]
    ]
  },

  // Sound help for Listen and Tap (opens on YouTube in a new tab).
  soundHelp: { title: "L and R sounds, by Papa Teach Me", url: "https://www.youtube.com/watch?v=6wTJKj_GI_o" }
};
