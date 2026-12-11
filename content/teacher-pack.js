// =====================================================================
//  TEACHER CONTENT PACK
//  Edit the words below to match your classwork. Save, then refresh the
//  page in Chrome. Keep the first line ("window.TEACHER_PACK = {") and
//  the last line ("};") exactly as they are.
//
//  Rules of thumb:
//   - Put each word and hint in "double quotes".
//   - Put a comma after every item except the last one in a list.
//   - Word Guess words must be 4, 5, 6, or 7 letters (letters only). Add
//     "theme": "Christmas" (or any name) to a word to give students a
//     "Words" menu for playing just that set.
//   - Each Category Match puzzle needs exactly 4 groups of 4 words.
//   - Optional: add "level": "easy", "medium", or "challenge" to a word or
//     puzzle to show it only at that level. Untagged items show at every level.
//   - Fraction problems can be typed like: "1/3 + 1/4", "LCD 4 6",
//     "simplify 6/8", "compare 3/5 2/3", or "2/3 = ?/12".
//   - Number Logic operations: "+", "-", "x", "/". Medium uses
//     "mediumOperations" (try ["x"] for times-tables practice).
//   - Crossword lists: each word needs a "clue". Word Search lists are just
//     words. Both take 3 to 12 letters, letters only.
//   - Cross-Number operations: "+", "-", "x", "/" for each level.
//   - Fraction Mobiles "pieces": which pieces "Fraction pieces" uses.
//     2 = halves, 3 = thirds, 4 = fourths, 5 = fifths, 6 = sixths,
//     8 = eighths, 10 = tenths, 12 = twelfths.
//   - Cipher Lab "messages": secret messages to crack (letters, spaces, and
//     . , ! ? ' - only; up to 160 characters). Add a "clue" and a "level" if
//     you like. "codes" picks which codes students see: "caesar", "atbash",
//     "pigpen". "useOnlyMyMessages": true skips the built-in messages.
//   - Silly Stories "stories": your own fill-in stories. Put each blank in
//     [square brackets], like [noun], [verb], [adjective], [plural noun],
//     [place], [number], [verb ending in -ing], [adverb], [past-tense verb],
//     [silly name], [exclamation]. Students fill in every blank you write.
//     "useOnlyMyStories": true skips the built-in stories.
//     "checkWords": false turns off the "Look again" spelling and word-type check.
//   - "settings" at the bottom sets each game's starting level and lock.
//     "level": "" means students choose. The Teacher page can fill this in.
//     "mastery": true offers a level up after 3 wins in a row (false = off).
//     "sound": "on" (students can turn it off), "off" (students can turn it
//     on), or "never" (always off, no switch for students).
//  The Teacher page (teacher.html) will check your pack for mistakes.
// =====================================================================

window.TEACHER_PACK = {
  "packName": "Starter Pack",

  "wordGuess": {
    "words": [
      { "word": "frog",   "hint": "A small green animal that hops and lives near ponds.", "level": "easy" },
      { "word": "moon",   "hint": "It shines in the night sky.", "level": "easy" },
      { "word": "kind",   "hint": "Being nice and helpful to others." },
      { "word": "seed",   "hint": "A plant grows from this." },
      { "word": "wind",   "hint": "Moving air you can feel but not see." },

      { "word": "plant",  "hint": "A living thing with roots, a stem, and leaves." },
      { "word": "cloud",  "hint": "White or gray, floating in the sky. It can bring rain." },
      { "word": "brave",  "hint": "Not afraid to do something hard." },
      { "word": "ocean",  "hint": "A very large body of salt water." },
      { "word": "solve",  "hint": "To find the answer to a problem." },
      { "word": "habit",  "hint": "Something you do so often you do it without thinking.", "level": "challenge" },
      { "word": "spell",  "hint": "To say or write the letters of a word in order." },

      { "word": "planet", "hint": "Earth is one. It travels around the Sun." },
      { "word": "friend", "hint": "Someone you like and trust." },
      { "word": "number", "hint": "Seven, ten, and one hundred are all one of these." },
      { "word": "listen", "hint": "To pay attention to sounds or words.", "level": "challenge" },
      { "word": "travel", "hint": "To go from one place to another, often far away." },

      // Added 2026-12-10: 20 new words per level, plus mythology for Challenge.
      { "word": "duck",    "hint": "A bird that swims and says quack.", "level": "easy" },
      { "word": "cake",    "hint": "A sweet treat you eat at a birthday party.", "level": "easy" },
      { "word": "rain",    "hint": "Water that falls from the clouds.", "level": "easy" },
      { "word": "star",    "hint": "It twinkles in the night sky.", "level": "easy" },
      { "word": "fish",    "hint": "It lives in water and breathes with gills.", "level": "easy" },
      { "word": "nest",    "hint": "A bird builds this to hold its eggs.", "level": "easy" },
      { "word": "bell",    "hint": "It rings: ding, dong!", "level": "easy" },
      { "word": "apple",   "hint": "A red or green fruit that grows on trees.", "level": "easy" },
      { "word": "horse",   "hint": "A big animal you can ride. It says neigh.", "level": "easy" },
      { "word": "smile",   "hint": "What your face does when you are happy.", "level": "easy" },
      { "word": "beach",   "hint": "Sand next to the ocean.", "level": "easy" },
      { "word": "train",   "hint": "It runs on tracks and pulls cars.", "level": "easy" },
      { "word": "grass",   "hint": "Green plants that cover a lawn.", "level": "easy" },
      { "word": "chair",   "hint": "You sit on it.", "level": "easy" },
      { "word": "pencil",  "hint": "You write with it and can erase the marks.", "level": "easy" },
      { "word": "garden",  "hint": "A place where flowers and vegetables grow.", "level": "easy" },
      { "word": "rabbit",  "hint": "A small animal with long ears that hops.", "level": "easy" },
      { "word": "winter",  "hint": "The coldest season of the year.", "level": "easy" },
      { "word": "orange",  "hint": "A fruit and a color.", "level": "easy" },
      { "word": "school",  "hint": "The place where you go to learn.", "level": "easy" },

      { "word": "calm",    "hint": "Quiet and peaceful, not upset.", "level": "medium" },
      { "word": "echo",    "hint": "A sound that bounces back to you.", "level": "medium" },
      { "word": "herd",    "hint": "A big group of cows or elephants.", "level": "medium" },
      { "word": "coin",    "hint": "A small, round piece of metal money.", "level": "medium" },
      { "word": "glow",    "hint": "To shine with a soft, steady light.", "level": "medium" },
      { "word": "canoe",   "hint": "A narrow boat you move with a paddle.", "level": "medium" },
      { "word": "giant",   "hint": "Very, very big.", "level": "medium" },
      { "word": "pride",   "hint": "A group of lions. Also a good feeling about what you did.", "level": "medium" },
      { "word": "honey",   "hint": "Sweet, sticky food made by bees.", "level": "medium" },
      { "word": "shark",   "hint": "A big ocean fish with sharp teeth.", "level": "medium" },
      { "word": "quiet",   "hint": "Making little or no sound.", "level": "medium" },
      { "word": "eagle",   "hint": "A large bird with sharp eyes. It hunts from the sky.", "level": "medium" },
      { "word": "bridge",  "hint": "It goes over a river so you can cross.", "level": "medium" },
      { "word": "island",  "hint": "Land with water all around it.", "level": "medium" },
      { "word": "castle",  "hint": "A big stone building where kings and queens lived.", "level": "medium" },
      { "word": "puzzle",  "hint": "A game or problem you solve by thinking.", "level": "medium" },
      { "word": "rocket",  "hint": "It blasts off into space.", "level": "medium" },
      { "word": "silent",  "hint": "Making no sound at all.", "level": "medium" },
      { "word": "desert",  "hint": "A dry place that gets very little rain.", "level": "medium" },
      { "word": "magnet",  "hint": "It pulls on iron and steel.", "level": "medium" },

      { "word": "zeal",    "hint": "Great energy and eagerness for something.", "level": "challenge" },
      { "word": "oath",    "hint": "A serious promise.", "level": "challenge" },
      { "word": "knot",    "hint": "What you tie in a rope or a shoelace.", "level": "challenge" },
      { "word": "wisp",    "hint": "A thin, curling bit of smoke or hair.", "level": "challenge" },
      { "word": "glyph",   "hint": "A picture or symbol used as writing.", "level": "challenge" },
      { "word": "rhyme",   "hint": "Cat and hat do this.", "level": "challenge" },
      { "word": "crypt",   "hint": "An underground room, often under a church.", "level": "challenge" },
      { "word": "vivid",   "hint": "Very bright and clear.", "level": "challenge" },
      { "word": "query",   "hint": "A question.", "level": "challenge" },
      { "word": "fjord",   "hint": "A long, narrow sea inlet between steep cliffs, as in Norway.", "level": "challenge" },
      { "word": "waltz",   "hint": "A smooth dance counted in threes.", "level": "challenge" },
      { "word": "rhythm",  "hint": "The beat in music or a poem.", "level": "challenge" },
      { "word": "oxygen",  "hint": "The gas in the air that we need to breathe.", "level": "challenge" },
      { "word": "zigzag",  "hint": "A line that turns sharply back and forth.", "level": "challenge" },
      { "word": "quartz",  "hint": "A hard, clear mineral. It is used in watches.", "level": "challenge" },
      { "word": "frenzy",  "hint": "Wild, excited activity.", "level": "challenge" },
      { "word": "jigsaw",  "hint": "A picture puzzle cut into pieces.", "level": "challenge" },
      { "word": "voyage",  "hint": "A long trip, often by sea or into space.", "level": "challenge" },
      { "word": "sizzle",  "hint": "The hissing sound of food frying.", "level": "challenge" },
      { "word": "galaxy",  "hint": "A huge group of stars. Ours is the Milky Way.", "level": "challenge" },
      { "word": "eclipse", "hint": "When the Moon blocks the Sun, or Earth's shadow covers the Moon.", "level": "challenge" },
      { "word": "glacier", "hint": "A huge, slow river of ice.", "level": "challenge" },
      { "word": "volcano", "hint": "A mountain that can erupt with hot lava.", "level": "challenge" },
      { "word": "gravity", "hint": "The force that pulls things down to the ground.", "level": "challenge" },
      { "word": "mystery", "hint": "Something that is hard to explain or figure out.", "level": "challenge" },

      // 7-letter words for Easy and Medium
      { "word": "rainbow", "hint": "Colors in the sky after the rain.", "level": "easy" },
      { "word": "dolphin", "hint": "A smart sea animal that clicks and whistles.", "level": "easy" },
      { "word": "kitchen", "hint": "The room where food is cooked.", "level": "easy" },
      { "word": "blanket", "hint": "It keeps you warm in bed.", "level": "easy" },
      { "word": "chicken", "hint": "A farm bird that lays eggs.", "level": "easy" },
      { "word": "pumpkin", "hint": "A big orange fruit you can carve.", "level": "easy" },
      { "word": "monster", "hint": "A scary creature in a story.", "level": "easy" },
      { "word": "giraffe", "hint": "The tallest animal, with a very long neck.", "level": "easy" },
      { "word": "popcorn", "hint": "A snack that pops when it gets hot.", "level": "easy" },
      { "word": "teacher", "hint": "A person who helps you learn.", "level": "easy" },
      { "word": "lantern", "hint": "A light you can carry, often with a handle.", "level": "medium" },
      { "word": "compass", "hint": "It shows which way is north.", "level": "medium" },
      { "word": "harvest", "hint": "Picking crops when they are ready.", "level": "medium" },
      { "word": "thunder", "hint": "The loud boom you hear in a storm.", "level": "medium" },
      { "word": "captain", "hint": "The leader of a ship or a team.", "level": "medium" },
      { "word": "penguin", "hint": "A bird that swims but cannot fly.", "level": "medium" },
      { "word": "library", "hint": "A place where you can borrow books.", "level": "medium" },
      { "word": "freedom", "hint": "Being free to make your own choices.", "level": "medium" },
      { "word": "journey", "hint": "A long trip from one place to another.", "level": "medium" },
      { "word": "crystal", "hint": "A clear, shiny stone with flat sides.", "level": "medium" },

      // Mythology (Challenge)
      { "word": "zeus",    "hint": "In Greek myths, king of the gods, who threw lightning bolts.", "level": "challenge" },
      { "word": "hera",    "hint": "In Greek myths, queen of the gods, wife of Zeus.", "level": "challenge" },
      { "word": "thor",    "hint": "In Norse myths, god of thunder, who carried a hammer.", "level": "challenge" },
      { "word": "odin",    "hint": "In Norse myths, the wise chief of the gods, with one eye.", "level": "challenge" },
      { "word": "loki",    "hint": "In Norse myths, a tricky shape-changing god.", "level": "challenge" },
      { "word": "ares",    "hint": "In Greek myths, god of war.", "level": "challenge" },
      { "word": "hades",   "hint": "In Greek myths, ruler of the underworld.", "level": "challenge" },
      { "word": "titan",   "hint": "In Greek myths, one of the giant gods who ruled before Zeus.", "level": "challenge" },
      { "word": "atlas",   "hint": "In Greek myths, a Titan who held up the sky. Also a book of maps.", "level": "challenge" },
      { "word": "hydra",   "hint": "In Greek myths, a monster that grew two heads for each one cut off.", "level": "challenge" },
      { "word": "satyr",   "hint": "In Greek myths, half man, half goat, who loved music.", "level": "challenge" },
      { "word": "freya",   "hint": "In Norse myths, goddess of love, who rode in a cart pulled by cats.", "level": "challenge" },
      { "word": "siren",   "hint": "In Greek myths, a creature whose song lured sailors onto rocks.", "level": "challenge" },
      { "word": "medusa",  "hint": "In Greek myths, a monster with snakes for hair. Her look turned people to stone.", "level": "challenge" },
      { "word": "apollo",  "hint": "In Greek myths, god of the sun, music, and poetry.", "level": "challenge" },
      { "word": "athena",  "hint": "In Greek myths, goddess of wisdom. Athens is named for her.", "level": "challenge" },
      { "word": "hermes",  "hint": "In Greek myths, the messenger god, with winged sandals.", "level": "challenge" },
      { "word": "sphinx",  "hint": "A creature with a lion's body and a human head. It asked riddles.", "level": "challenge" },
      { "word": "kraken",  "hint": "In Norse legends, a giant sea monster like a huge squid.", "level": "challenge" },
      { "word": "nectar",  "hint": "In Greek myths, the drink of the gods. Also the sweet juice in flowers.", "level": "challenge" },
      { "word": "centaur", "hint": "In Greek myths, half human, half horse.", "level": "challenge" },
      { "word": "pegasus", "hint": "In Greek myths, a horse with wings.", "level": "challenge" },
      { "word": "cyclops", "hint": "In Greek myths, a giant with one eye in the middle of its forehead.", "level": "challenge" },
      { "word": "phoenix", "hint": "A bird that bursts into flame and is born again from its ashes.", "level": "challenge" },
      { "word": "olympus", "hint": "In Greek myths, the mountain where the gods lived.", "level": "challenge" },

      // Added 2026-12-11: Christmas words. Students can pick "Christmas" in the Words menu.
      { "word": "noel", "hint": "Another word for Christmas, heard in carols.", "theme": "Christmas" },
      { "word": "gift", "hint": "Something you give to someone. Also called a present.", "theme": "Christmas" },
      { "word": "sled", "hint": "You ride it down a snowy hill.", "theme": "Christmas" },
      { "word": "tree", "hint": "Families decorate this with lights and ornaments.", "theme": "Christmas" },
      { "word": "wish", "hint": "You make one on your list to Santa.", "theme": "Christmas" },
      { "word": "toys", "hint": "Elves make these in Santa's workshop.", "theme": "Christmas" },
      { "word": "angel", "hint": "A figure with wings that some families put on top of the tree.", "theme": "Christmas" },
      { "word": "carol", "hint": "A song people sing at Christmas.", "theme": "Christmas" },
      { "word": "holly", "hint": "A plant with shiny, prickly leaves and red berries.", "theme": "Christmas" },
      { "word": "jolly", "hint": "Happy and cheerful, like Santa.", "theme": "Christmas" },
      { "word": "santa", "hint": "He brings presents on Christmas Eve.", "theme": "Christmas" },
      { "word": "cocoa", "hint": "A hot chocolate drink for a cold day.", "theme": "Christmas" },
      { "word": "elves", "hint": "Santa's helpers in the toy workshop.", "theme": "Christmas" },
      { "word": "sleigh", "hint": "Santa rides in this. Reindeer pull it.", "theme": "Christmas" },
      { "word": "tinsel", "hint": "Shiny silver strands hung on a tree.", "theme": "Christmas" },
      { "word": "wreath", "hint": "A ring of evergreen branches hung on a door.", "theme": "Christmas" },
      { "word": "ribbon", "hint": "You tie this in a bow on a present.", "theme": "Christmas" },
      { "word": "cookie", "hint": "Kids leave these out for Santa with milk.", "theme": "Christmas" },
      { "word": "mitten", "hint": "It keeps your hand warm. Your thumb has its own spot.", "theme": "Christmas" },
      { "word": "candle", "hint": "It gives light with a small flame.", "theme": "Christmas" },
      { "word": "snowman", "hint": "You build this out of snow, with a carrot nose.", "theme": "Christmas" },
      { "word": "chimney", "hint": "Santa comes down this into the house.", "theme": "Christmas" },
      { "word": "present", "hint": "Something wrapped up to give someone.", "theme": "Christmas" },
      { "word": "holiday", "hint": "A special day, like Christmas, when many people don't work or go to school.", "theme": "Christmas" },
      { "word": "rudolph", "hint": "The reindeer with a red nose.", "theme": "Christmas" },
      { "word": "sparkle", "hint": "To shine with little flashes of light, like tinsel.", "theme": "Christmas" }
    ]
  },

  "categoryMatch": {
    "puzzles": [
      {
        "title": "Around School",
        "groups": [
          { "name": "Things in a backpack", "words": ["pencil", "folder", "eraser", "lunchbox"] },
          { "name": "School subjects",      "words": ["math", "science", "reading", "music"] },
          { "name": "Places at school",     "words": ["library", "gym", "office", "cafeteria"] },
          { "name": "Words for a test",     "words": ["quiz", "exam", "check", "review"] }
        ]
      },
      {
        "title": "ESL Everyday Words",
        "groups": [
          { "name": "Kitchen things",  "words": ["spoon", "bowl", "oven", "sink"] },
          { "name": "Weather words",   "words": ["sunny", "rainy", "windy", "snowy"] },
          { "name": "Feelings",        "words": ["happy", "tired", "angry", "excited"] },
          { "name": "Action verbs",    "words": ["run", "jump", "write", "read"] }
        ]
      },
      {
        "title": "Math Facts",
        "groups": [
          { "name": "Equals 12", "words": ["3 x 4", "6 + 6", "20 - 8", "24 / 2"] },
          { "name": "Equals 10", "words": ["5 x 2", "7 + 3", "15 - 5", "30 / 3"] },
          { "name": "Equals 18", "words": ["9 x 2", "9 + 9", "25 - 7", "36 / 2"] },
          { "name": "Equals 20", "words": ["4 x 5", "11 + 9", "28 - 8", "40 / 2"] }
        ]
      },
      // Added 2026-12-11: Christmas puzzles (all levels). Each category is in 2 puzzles with different words.
      {
        "title": "Christmas 1: Sweets and Trimmings",
        "groups": [
          { "name": "Christmas candy",       "words": ["candy cane", "gumdrops", "peppermint bark", "ribbon candy"] },
          { "name": "Christmas decorations", "words": ["wreath", "tinsel", "garland", "nutcracker"] },
          { "name": "Christmas food",        "words": ["ham", "turkey", "stuffing", "gravy"] },
          { "name": "Christmas movies",      "words": ["Home Alone", "Elf", "The Polar Express", "Klaus"] }
        ]
      },
      {
        "title": "Christmas 2: Treats and Tales",
        "groups": [
          { "name": "Christmas candy",            "words": ["peanut brittle", "chocolate coins", "toffee", "rock candy"] },
          { "name": "Christmas decorations",      "words": ["ornament", "stocking", "lights", "mistletoe"] },
          { "name": "Christmas desserts",         "words": ["gingerbread", "fruitcake", "yule log", "pecan pie"] },
          { "name": "Christmas story characters", "words": ["Scrooge", "Tiny Tim", "the Grinch", "Cindy Lou Who"] }
        ]
      },
      {
        "title": "Christmas 3: Dinner and a Movie",
        "groups": [
          { "name": "Christmas food",             "words": ["mashed potatoes", "cranberry sauce", "dinner rolls", "green beans"] },
          { "name": "Christmas desserts",         "words": ["sugar cookies", "pumpkin pie", "snickerdoodles", "Christmas pudding"] },
          { "name": "Christmas movies",           "words": ["The Santa Clause", "Jingle All the Way", "It's a Wonderful Life", "Miracle on 34th Street"] },
          { "name": "Christmas story characters", "words": ["Rudolph", "Frosty", "Mrs. Claus", "Jacob Marley"] }
        ]
      },
      // Added 2026-12-10: Challenge puzzles for junior high and high school, with red herrings.
      {
        "title": "Element Families",
        "level": "challenge",
        "groups": [
          { "name": "Noble gases", "words": ["neon", "argon", "krypton", "xenon"] },
          { "name": "Alkali metals", "words": ["lithium", "sodium", "potassium", "cesium"] },
          { "name": "Halogens", "words": ["fluorine", "chlorine", "bromine", "iodine"] },
          { "name": "Named after planets", "words": ["uranium", "neptunium", "plutonium", "mercury"] }
        ]
      },
      {
        "title": "Physics Words",
        "level": "challenge",
        "groups": [
          { "name": "Units named after scientists", "words": ["newton", "joule", "watt", "kelvin"] },
          { "name": "Simple machines", "words": ["lever", "pulley", "wedge", "screw"] },
          { "name": "Forms of energy", "words": ["kinetic", "thermal", "nuclear", "sound"] },
          { "name": "Parts of a wave", "words": ["crest", "trough", "amplitude", "wavelength"] }
        ]
      },
      {
        "title": "Double Meanings",
        "level": "challenge",
        "groups": [
          { "name": "Bones", "words": ["femur", "tibia", "radius", "ulna"] },
          { "name": "Parts of a circle", "words": ["arc", "diameter", "sector", "tangent"] },
          { "name": "Music terms", "words": ["tempo", "forte", "octave", "chord"] },
          { "name": "Cell organelles", "words": ["nucleus", "ribosome", "vacuole", "lysosome"] }
        ]
      },
      {
        "title": "Number Personalities",
        "level": "challenge",
        "groups": [
          { "name": "Prime numbers", "words": ["31", "47", "59", "97"] },
          { "name": "Perfect squares", "words": ["49", "64", "81", "121"] },
          { "name": "Perfect cubes", "words": ["8", "27", "125", "216"] },
          { "name": "Fibonacci numbers", "words": ["13", "21", "34", "55"] }
        ]
      },
      {
        "title": "Wordplay",
        "level": "challenge",
        "groups": [
          { "name": "Hides an animal (CATalog)", "words": ["catalog", "pigment", "beard", "anthem"] },
          { "name": "Sounds like a letter", "words": ["bee", "sea", "tea", "you"] },
          { "name": "Palindromes", "words": ["level", "radar", "kayak", "civic"] },
          { "name": "___board", "words": ["key", "chalk", "card", "surf"] }
        ]
      },
      {
        "title": "Gods, Days and Plays",
        "level": "challenge",
        "groups": [
          { "name": "Greek letters", "words": ["alpha", "delta", "sigma", "omega"] },
          { "name": "Planets named for Roman gods", "words": ["mars", "venus", "saturn", "jupiter"] },
          { "name": "Days named for gods", "words": ["tuesday", "wednesday", "thursday", "friday"] },
          { "name": "Shakespeare title characters", "words": ["hamlet", "macbeth", "othello", "lear"] }
        ]
      },
      {
        "title": "American History",
        "level": "challenge",
        "groups": [
          { "name": "First four presidents", "words": ["washington", "adams", "jefferson", "madison"] },
          { "name": "State capitals", "words": ["austin", "denver", "boston", "salem"] },
          { "name": "Words in the Preamble", "words": ["union", "justice", "liberty", "welfare"] },
          { "name": "Ancient American peoples", "words": ["aztec", "maya", "inca", "olmec"] }
        ]
      },
      {
        "title": "Around the World",
        "level": "challenge",
        "groups": [
          { "name": "Rivers", "words": ["nile", "danube", "ganges", "amazon"] },
          { "name": "Deserts", "words": ["sahara", "gobi", "mojave", "atacama"] },
          { "name": "Mountain ranges", "words": ["andes", "alps", "urals", "rockies"] },
          { "name": "Brands named after Greek myths", "words": ["nike", "pandora", "ajax", "hermes"] }
        ]
      }
    ]
  },

  "numberLogic": {
    "mediumOperations": ["+", "x"],
    "challengeOperations": ["+", "-", "x", "/"]
  },

  "crossword": {
    "puzzles": [
      {
        "title": "Christmas",
        "words": [
          { "word": "reindeer", "clue": "These animals pull Santa's sleigh." },
          { "word": "stocking", "clue": "A big sock you hang up for Santa to fill." },
          { "word": "ornament", "clue": "A decoration you hang on the tree." },
          { "word": "mistletoe", "clue": "A plant hung over a doorway. Some people kiss under it." },
          { "word": "gingerbread", "clue": "A spiced cookie, often made into a little man or a house." },
          { "word": "snowflake", "clue": "Every one is a six-sided shape, and no two look the same." },
          { "word": "nutcracker", "clue": "A wooden soldier toy that opens nuts. There is a famous ballet about it." },
          { "word": "chimney", "clue": "Santa comes down this into the house." },
          { "word": "sleigh", "clue": "Santa rides in this through the sky." },
          { "word": "wreath", "clue": "A ring of evergreen branches hung on a door." },
          { "word": "carol", "clue": "A song people sing at Christmas." },
          { "word": "present", "clue": "Something wrapped up to give someone." }
        ]
      },
      {
        "title": "Weather and Sky",
        "words": [
          { "word": "cloud",    "clue": "White or gray, floating in the sky." },
          { "word": "rain",     "clue": "Water that falls from clouds." },
          { "word": "thunder",  "clue": "The loud boom you hear in a storm." },
          { "word": "rainbow",  "clue": "Colors in the sky after rain." },
          { "word": "snow",     "clue": "Cold, white flakes that fall in winter." },
          { "word": "sunny",    "clue": "A bright day with no clouds." },
          { "word": "wind",     "clue": "Moving air you can feel but not see." },
          { "word": "storm",    "clue": "Bad weather with wind and rain." },
          { "word": "planet",   "clue": "Earth is one. It travels around the Sun." },
          { "word": "star",     "clue": "A tiny light in the night sky. The Sun is one." },
          { "word": "moon",     "clue": "It shines at night and changes shape." },
          { "word": "weather",  "clue": "Rain, sun, wind, and snow are all kinds of this." }
        ]
      }
    ]
  },

  "wordSearch": {
    "puzzles": [
      {
        "title": "Christmas",
        "words": ["christmas", "reindeer", "snowman", "stocking", "ornament", "tinsel", "wreath", "sleigh", "presents", "gingerbread", "mittens", "snowflake"]
      },
      {
        "title": "Around School",
        "words": ["pencil", "folder", "eraser", "library", "teacher", "recess", "lunch", "music", "science", "reading", "math", "desk"]
      }
    ]
  },

  "crossNumber": {
    "easyOperations": ["+", "-"],
    "mediumOperations": ["+", "x"],
    "challengeOperations": ["+", "-", "x", "/"]
  },

  "fractions": {
    "skills": ["lcd", "equivalent", "simplify", "compare", "add", "subtract"],
    "maxDenominator": 20,
    "useOnlyMyProblems": false,
    "problems": [
      "LCD 4 6",
      "simplify 6/8",
      "compare 3/5 2/3",
      "2/3 = ?/12",
      "1/3 + 1/4",
      { "problem": "1 1/2 + 2/3", "level": "challenge" }
    ]
  },

  "fractionMobiles": {
    "pieces": [2, 3, 4, 6, 8, 12]
  },

  "cipherLab": {
    "codes": ["caesar", "atbash", "pigpen"],
    "useOnlyMyMessages": false,
    "messages": [
      { "message": "SPELLING TEST ON FRIDAY", "clue": "A reminder", "level": "medium" },
      { "message": "ENERGY", "clue": "It makes things move", "level": "easy" },
      { "message": "STORED ENERGY CAN BECOME MOTION. A WIND-UP TOY ZOOMS WHEN YOU LET IT GO.", "level": "challenge" }
    ]
  },

  // Energy into Motion: which activities students see.
  // "race" = More energy, more speed; "where" = Where did the energy go?; "bump" = Bump!
  "energyMotion": {
    "activities": ["race", "where", "bump"]
  },

  // Silly Stories: your own stories, for example
  //   { "title": "Field Day", "story": "On field day, I ran to the [noun] ...", "level": "" }
  "sillyStories": {
    "useOnlyMyStories": false,
    "checkWords": true,
    "stories": []
  },

  "settings": {
    "mastery": true,
    "sound": "on",
    "wordGuess":     { "level": "", "lockLevel": false },
    "categoryMatch": { "level": "", "lockLevel": false },
    "numberLogic":   { "level": "", "lockLevel": false },
    "fractions":     { "level": "", "lockLevel": false },
    "crossword":     { "level": "", "lockLevel": false },
    "wordSearch":    { "level": "", "lockLevel": false },
    "crossNumber":   { "level": "", "lockLevel": false },
    "factorDrop":    { "level": "", "lockLevel": false },
    "balanceMobiles":  { "level": "", "lockLevel": false },
    "fractionMobiles": { "level": "", "lockLevel": false },
    "cipherLab":       { "level": "", "lockLevel": false },
    "energyMotion":    { "level": "", "lockLevel": false },
    "chainReaction":   { "level": "", "lockLevel": false },
    "surfaceArea":     { "level": "", "lockLevel": false },
    "netOrNot":        { "level": "", "lockLevel": false },
    "buildTheNet":     { "level": "", "lockLevel": false },
    "shapeDetective":  { "level": "", "lockLevel": false },
    "sillyStories":    { "level": "", "lockLevel": false },
    "areaModel": { "level": "", "lockLevel": false },
    "rectangleCutter": { "level": "", "lockLevel": false },
    "missingDigit": { "level": "", "lockLevel": false },
    "estimateCheck": { "level": "", "lockLevel": false },
    "fractionLineup": { "level": "", "lockLevel": false },
    "placeValueVault": { "level": "", "lockLevel": false }
  }
};
