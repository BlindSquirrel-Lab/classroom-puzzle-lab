// =====================================================================
//  TEACHER CONTENT PACK
//  Edit the words below to match your classwork. Save, then refresh the
//  page in Chrome. Keep the first line ("window.TEACHER_PACK = {") and
//  the last line ("};") exactly as they are.
//
//  Rules of thumb:
//   - Put each word and hint in "double quotes".
//   - Put a comma after every item except the last one in a list.
//   - Word Guess words must be 4, 5, or 6 letters (letters only).
//   - Each Category Match puzzle needs exactly 4 groups of 4 words.
//   - Optional: add "level": "easy", "medium", or "challenge" to a word or
//     puzzle to show it only at that level. Untagged items show at every level.
//   - Fraction problems can be typed like: "1/3 + 1/4", "LCD 4 6",
//     "simplify 6/8", "compare 3/5 2/3", or "2/3 = ?/12".
//   - Number Logic operations: "+", "-", "x", "/". Medium uses
//     "mediumOperations" (try ["x"] for times-tables practice).
//   - "settings" at the bottom sets each game's starting level and lock.
//     "level": "" means students choose. The Teacher page can fill this in.
//     "mastery": true offers a level up after 3 wins in a row (false = off).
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
      { "word": "travel", "hint": "To go from one place to another, often far away." }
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
      }
    ]
  },

  "numberLogic": {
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

  "settings": {
    "mastery": true,
    "wordGuess":     { "level": "", "lockLevel": false },
    "categoryMatch": { "level": "", "lockLevel": false },
    "numberLogic":   { "level": "", "lockLevel": false },
    "fractions":     { "level": "", "lockLevel": false }
  }
};
