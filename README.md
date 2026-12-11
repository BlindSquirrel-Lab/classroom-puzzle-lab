# Classroom Puzzle Lab

Simple puzzle games for the classroom. They run in one Chrome tab, with no logins, no student accounts, no ads, and no tracking. Nothing is sent over the internet.

**Games**
1. **Word Guess**: find a hidden 4, 5, 6, or 7-letter word in 6 tries. Has clues and letter hints.
2. **Category Match**: sort 16 words into 4 groups.
3. **Number Logic**: number-grid puzzles at Easy, Medium, and Challenge levels. A new puzzle is made every time.
4. **Fraction Lab**: rounds of 5 questions on least common denominators, equivalent fractions, simplifying, comparing, adding, and subtracting.
5. **Crossword**: fill in words from clues. The grid is built fresh from your word list every time.
6. **Word Search**: find the hidden words in a grid of letters.
7. **Cross-Number**: a crossword with numbers. Every clue is a math problem, and answers cross and share digits.
8. **Factor Drop**: number blocks fall. Change each block's shape to a factor pair (12 = 3 × 4 = 2 × 6) and fill whole rows.
9. **Balance Mobiles**: every bar on a hanging mobile balances. Find the weight of each shape.
10. **Fraction Mobiles**: balance a mobile with fractions. Three kinds of puzzle: *Missing fraction* (3/4 = ?/8), *Fraction shapes* (the mobile weighs 1; what fraction is each shape?), and *Fraction pieces* (hang 1/2, 1/4 ... pieces until they balance a shaded fraction).
11. **Cipher Lab**: crack secret messages in Caesar, Atbash or Pigpen code with a turning code wheel, or make a code for a partner.
12. **Energy into Motion** (4th grade energy, 4-PS3): three activities. *More energy, more speed* (wind-up subs race, with 4 levels: Easy, Medium, Intermediate, Challenge), *Where did the energy go?* (something coasts and slows; pick where its energy went), and *Bump!* (a blue ball rolls down a ramp, or gets a push on the flat floor, and passes its energy to a red ball).
13. **3D Shape Field Guide** (6th grade 3D shapes and surface area): a reference page for 10 solids (cube, rectangular, triangular and hexagonal prisms; square, triangular and pentagonal pyramids; cylinder, cone, sphere). Students drag a shape to spin it like they are holding it (arrow keys work too), press **Unfold** to open it into its net with faces labeled A, B, C…, and read its faces, edges, vertices, base, real-world examples and how to find its surface area. *See-through* shows the hidden edges.
14. **Chain Reaction Machine**: build a Rube Goldberg-style machine. Put parts in order to ring a bell a set number of units away (units = distance) without going over an energy budget.
15. **Surface Area Workshop** (6th grade): find the area of each face of a 3D shape (labeled A, B, C… like the class worksheets), then add them up. Easy: rectangular prisms and cubes, with each face's b × h shown. Medium: triangular prisms. Challenge: square and triangular pyramids (slant height) and word problems where only some faces count (a roof, a tent with no floor, an open box). Hints name the likely mistake, like a missing ½.
16. **Net or Not?** (6th grade): look at a flat pattern and decide if it folds into the shape, then watch it fold to check. A real net closes up; a broken one leaves a hole or puts two faces in the same spot (they turn red). Easy: cubes, where broken patterns have 5 or 7 squares. Medium: cubes where every pattern has 6 squares. Challenge: rectangular, triangular, pentagonal, hexagonal and octagonal prisms; square, rectangular, triangular, pentagonal and hexagonal pyramids. 6 patterns a round; 5 right wins.
17. **Build the Net** (6th grade): build your own net one face at a time (tap a + on an open edge to attach the face that goes there), then press Fold it to see if it closes up with every face in its own spot. Faces the same size share a color. Easy: cube. Medium: square and rectangular prisms and pyramids, plus triangular and pentagonal prisms. Challenge: triangular, pentagonal and hexagonal prisms and pyramids, plus the octagonal prism. Every pyramid comes with its matching prism. After a net works, students can try to find a different one.
18. **Shape Detective** (6th grade): riddle cards. Read the clue ("I have 9 edges.") and pick the mystery shape out of a lineup of 10 solids. Every clue fits only one shape by itself; "Another clue" gives an easier one. A wrong guess crosses that shape off and says which clue it breaks. Easy: face shapes, bases and real-world look-alikes. Medium: face, edge and vertex counts first. Challenge: nets, sums and comparisons first. 6 cases a round; 4 solved on the first guess wins.
19. **Silly Stories** (grades 3 to 5): fill-in-the-blank stories for parts of speech. Students type a noun, a verb, an adjective and so on without seeing the story, then the story appears with their words highlighted. **Read it to me** reads it aloud (hidden when Sounds is set to Never). 12 built-in stories (Christmas, New Year's, Valentine's Day, St. Patrick's Day, Easter, animals, space, sports), all written for this site, in `content/silly-stories.js`. Four levels: Easy (noun, verb, adjective; 6 blanks; word bank under each blank), Medium (adds plural noun, place, number, -ing verb; 8 blanks; word bank behind a button), Intermediate (adds adverb, past-tense verb; 10 blanks), Challenge (adds made-up name, exclamation, -er and -est words; 12 blanks). Teachers add their own stories on the Teacher page with blanks like `[noun]`; students fill in every blank a teacher writes. **Look again** (on unless a teacher turns it off on the Teacher page): before the story shows, a yellow note points out a word that may be misspelled ("Did you mean purple?") or the wrong kind of word ("Happy is usually an adjective. This blank wants a noun."; "Try the plain action word, like jump."; "The past tense of run is ran."). Students can tap the suggestion or **Keep my word**; it never blocks them. It uses about 2,000 common kid words in `content/word-list.js` (plurals, -ing, -ed, -er, -est and -ly forms are made automatically), so a real word that is not on the list gets "Is it spelled right?" and can be kept. Made-up names and exclamations are never checked. **Blocked words** (`js/word-filter.js`, always on): swear words, potty words, private body parts, slurs and name-calling get a red note and must be changed, in every blank, including made-up names. It catches tricks like p00p, poooop and p o o p, but leaves clean words alone (button, hello, peacock, Essex). The word lists are stored encoded so they don't show if someone opens the file.
20. **Area Model Builder** (4th grade, multi-digit multiplication): each number is split by place value (234 = 200 + 30 + 4). Students fill in every box of the area model (a partial product), then add the boxes. Boxes are sized by place value. A wrong box gets a hint ("Think 8 × 3 = 24, then put on 2 zeros"). 4 levels. 5 problems a round; 4 clean wins.
21. **Rectangle Cutter** (4th grade, multi-digit multiplication): a rectangle drawn to scale on a grid (34 by 26). Students cut it into easy pieces by dragging a dashed line or typing where to cut, find each piece's area, and add them up. Expert works backward: the pieces show their areas and one side, and students find the other sides. 4 levels. 5 a round; 4 clean wins.
22. **Missing Digit Detective** (4th grade and up): a finished multiplication or division problem with some digits hidden (2_4 × 1_ = 3,_44). Students find each digit. Every puzzle has exactly one answer. "Hint" fills in one digit. 6 a round; 4 clean wins.
23. **Estimate and Check** (4th grade): pick the best of three estimates (one is 10 times off, a place value slip), then find the exact answer. An answer far from the estimate gets a "check your place value" note. 1 point for each step; 6 problems a round; 10 of 12 points wins.
24. **Fraction Line-Up** (3rd to 5th grade): tap or drag fraction cards onto a number line. A wrong card gets a benchmark hint ("5/8 is a little more than 1/2. Move it right."). Challenge adds a bonus: name a number between two of the cards. 5 a round; 4 clean wins.
25. **Place Value Vault** (4th grade): some digits of a big number are hidden. Students read place value clues ("The tens digit is worth 70", "3 more than the ones digit", "worth 10 times as much as the thousands digit") to set the dials, then round the number to open the vault. 5 a round; 4 clean wins.

All words and categories come from a **Teacher Content Pack** you can edit.

---

## Preview it on your Mac

**Easiest way:**
1. Open Finder and go to your home folder, then `Classroom-Puzzle-Lab`.
2. Right-click `index.html`, choose **Open With**, then **Google Chrome**.

That's it. Everything works this way, including your own word lists.

**Optional, a local web server** (this acts more like a real website):
1. Open the **Terminal** app.
2. Paste this line and press Return:

```bash
cd ~/Classroom-Puzzle-Lab && python3 -m http.server 8000
```

3. In Chrome, go to `http://localhost:8000`
4. When you're done, click the Terminal window and press **Control + C** to stop it.

---

## Add your classwork words

For a step-by-step guide written for teachers (build a pack, save it, send games to students), open **teacher-guide.html** (linked from the top of the Teacher page).

There are two ways. Use **Way 1** for words every student should get. Use **Way 2** to quickly try a list on one computer.

### Way 1: Edit the content pack file (all students)

1. Open `content/teacher-pack.js` in a plain text editor. TextEdit works if you first turn off curly quotes: in TextEdit choose **Edit → Substitutions** and uncheck **Smart Quotes**. (A free editor like VS Code also works.)
2. Change the words. Keep the first line `window.TEACHER_PACK = {` and the last line `};` as they are.
3. Save, then refresh Chrome (press **Command + R**).
4. Open the **Teacher** page (top right corner) to check for mistakes.

**Word Guess words** go in this list. Words must be **4, 5, 6, or 7 letters, letters only**. The clue is optional but helps a lot.

```js
"wordGuess": {
  "words": [
    { "word": "plant", "hint": "A living thing with roots, a stem, and leaves." },
    { "word": "moon",  "hint": "It shines in the night sky." },
    { "word": "planet" }
  ]
},
```

Students pick 4, 5, 6, or 7 letters on the game screen. If a length has no words, that button is greyed out.

**Category Match puzzles**: each puzzle needs a title and **exactly 4 groups of 4 words**. A word can only be in one group. Words can be anything short, including math facts like `"3 x 4"`.

```js
"categoryMatch": {
  "puzzles": [
    {
      "title": "Unit 3 Science",
      "groups": [
        { "name": "States of matter", "words": ["solid", "liquid", "gas", "plasma"] },
        { "name": "Parts of a plant", "words": ["root", "stem", "leaf", "flower"] },
        { "name": "Weather tools",    "words": ["thermometer", "barometer", "rain gauge", "wind vane"] },
        { "name": "Energy sources",   "words": ["sun", "wind", "coal", "water"] }
      ]
    }
  ]
},
```

Oops! In that example, "wind" is in two groups. The Teacher page will catch that and tell you.

**Number Logic** makes its own puzzles. You can choose which operations the Medium and Challenge levels use. For example, for times-tables practice on Medium, and a Challenge level without dividing:

```js
"numberLogic": {
  "mediumOperations": ["x"],
  "challengeOperations": ["+", "-", "x"]
}
```

Use `"+"`, `"-"`, `"x"`, `"/"`. Medium uses adding and multiplying unless you change it. You can also pick Medium's operations on the Teacher page under **Class settings**.

**Crossword lists**: each word needs a clue. Words can be 3 to 12 letters, letters only (no spaces). Give each list at least 6 words; 10 or more is better. The game picks some of them each time and builds a new grid.

```js
"crossword": {
  "puzzles": [
    {
      "title": "Unit 3 Science",
      "words": [
        { "word": "solid",  "clue": "Matter that keeps its own shape." },
        { "word": "liquid", "clue": "Matter that flows and takes the shape of its container." },
        { "word": "gas",    "clue": "Matter that spreads out to fill any space." }
      ]
    }
  ]
},
```

Words that share letters with other words fit best. A word with no letters in common with the rest can't cross anything, and the Teacher page will warn you. Even with no crossword lists, the game uses your Word Guess words that have a clue.

**Word Search lists**: just words, 3 to 12 letters, at least 4 per list. With no word search lists, the game uses your Word Guess words.

```js
"wordSearch": {
  "puzzles": [
    { "title": "Spelling Week 5", "words": ["because", "friend", "people", "would", "school", "again"] }
  ]
},
```

Crossword and Word Search lists can have a `"level"` too, just like Category Match puzzles.

**Cross-Number** makes its own puzzles. You choose the operations for each level:

```js
"crossNumber": {
  "easyOperations":      ["+", "-"],
  "mediumOperations":    ["x"],
  "challengeOperations": ["+", "-", "x", "/"]
}
```

`["x"]` on Easy or Medium gives times-tables practice (factors up to 10 on Easy, 12 on Medium).

**Factor Drop** makes its own blocks, so there is nothing to type in the pack. You can still set a starting level for it on the Teacher page. Controls: ← → move, ↑ change shape, ↓ down one row, Space drops, P pauses. On a touch screen, use the big buttons, or tap the board to change the shape. A block can be changed any time until it lands and locks.

**Balance Mobiles** and **Fraction Mobiles** make a new puzzle every time and check that it has exactly one answer (except Fraction pieces, which has many right answers on purpose). The mobile tips toward the heavier side as students type, so they can see why a guess is off. In Fraction shapes, any equal fraction counts (2/8 is right when the answer is 1/4).

**Fraction pieces** works differently: one side holds a shaded circle (or bar), like a whole circle marked 1 or three-fourths of a circle marked 3/4. The shaded part has a solid outline; the part that is not shaded has a dotted outline. Students tap pieces (1/2, 1/4, 1/3 ...) or drag them onto the mobile to hang them on the empty side (with two empty sides, a dragged piece hangs on the side it is dropped nearest), and tap a piece on the mobile to take it off. Any set of 2 or more pieces that balances is right. When it balances, the pieces join into one shape. Then students can press **Find another way** to find a different set, and the game says when they used the fewest pieces possible. **Pieces look like: Circles / Bars / Squares** switches the drawings (squares split into a grid: fourths are 2 by 2, sixths 2 by 3, twelfths 3 by 4). Each piece's number sits beside it, on the outside of the mobile, not under it.

**Add it up** gathers the pieces on the side being built into one shape filled to their total: blue up to the goal, red past it (an outer ring on circles), with a dotted line at the goal. It shows the sum too, with the common denominator, for example "So far: 1/2 + 1/4 = 2/4 + 1/4 = 3/4, Goal: 3/4", and says too light, just right, or too heavy. On Challenge it shows the picture and the words but no numbers. Students can press it as often as they like; it clears when the pieces change.

**The level:** every mobile (Balance Mobiles too) has a small spirit level set into the middle of each bar. The bubble floats toward the lighter, higher side and the level turns green when both sides weigh exactly the same. A soft "ding" plays when a bar comes level; the **Balance ding: on/off** button under the puzzle turns it off (saved on that device). On the Teacher page, **Class settings → Sounds** sets it for the class: on, off, or always off with no switch for students. Bars tip up to 30 degrees, and even a tiny difference tips at least 12 degrees, so very small fractions still show.

To choose which pieces it uses, check the boxes under **Fraction Mobiles pieces** on the Teacher page, or set this in your pack (2 = halves, 3 = thirds, 4 = fourths, 5 = fifths, 6 = sixths, 8 = eighths, 10 = tenths, 12 = twelfths):

```
"fractionMobiles": {
  "pieces": [2, 4, 8]
}
```

**Cipher Lab** has built-in messages for grades 3 to 8, and you can add your own. Students crack a message by typing the real letter under each code letter; typing one letter fills every box with the same code letter. Or they can click a letter on the wheel (or the strip, or the Pigpen chart): the code letter and its real letter light up together, and the real letter fills every box under that code letter. On Easy, a real letter used for two different code letters turns orange with a reminder that each real letter goes with only one code letter. On Medium and Challenge, students have to remember that rule themselves. **Hint** (Easy and Medium) fills in one code letter. Up to a third of the different code letters in a message can be hinted (at least 1) and the round still counts; the button shows how many are left. More hints still work, but finishing that message does not count as a win or toward moving up a level. Students who guess the whole message early can type it in the **"Type your answer here"** box under the scroll and press **Check my answer**: only the letters are compared (spaces, punctuation and capitals don't matter). A wrong try says how many words are right and in the right place. **Check** is unlimited on Easy and Medium. On Challenge, a message counts toward stars only if it is solved within as many checks as its most common letter appears (a message with 13 E's allows 13 checks; each typed whole-message try uses one); the button shows how many are left, and more checks still work but that message won't earn a star. **Caesar** uses a code wheel: the middle shows the key number, and students turn the outer ring (drag it, or use the arrow buttons) so the code letters line up with the real letters inside. **Atbash** flips the alphabet (A is Z). **Pigpen** draws each letter as the lines around it in a grid. **Make a code** lets students type a message, pick a key, and copy or print the coded version for a partner.

Add your own messages in the pack (letters, spaces and . , ! ? ' - only, up to 160 characters). A clue and a level are optional:

```
"cipherLab": {
  "codes": ["caesar", "atbash", "pigpen"],
  "messages": [
    { "message": "SPELLING TEST ON FRIDAY", "clue": "Something coming up this week", "level": "medium" }
  ],
  "useOnlyMyMessages": false
}
```

Uncheck a code under **Cipher Lab codes** on the Teacher page to hide it from students.

**Energy into Motion** uses built-in scenes, so there is nothing to type in the pack. In the sub race, distances are whole steps on a track marked 0 to 10. A heavy sub carries a crate marked with its weight: 2× needs 2 winds for each step, 3× needs 3, and so on up to 5×; a light sub needs 1. The sub race has a fourth level, **Intermediate**, between Medium and Challenge (3×, 4× and 5× weight). Where did the energy go? and Bump! keep 3 levels; if Intermediate is chosen or locked, they play at Medium. In Bump!, the blue ball starts on the flat floor (with a push) or at the top of a low, middle or high ramp, and weighs 1×, 2× or 3× (the weight is written on the ball). A higher start gives more energy, and a heavier ball carries more. The red ball rolls start (1 to 4) × weight steps, on a track marked 0 to 12. Green energy bars show the energy growing on the ramp and passing to the red ball at the bump. A blue ball heavier than the red ball keeps a little energy and rolls on a bit after the bump. After each bump, a message explains why. The "clunk" and win chime follow the Sounds setting. To hide an activity, uncheck it under **Energy into Motion activities** on the Teacher page, or set this in your pack:

```
"energyMotion": {
  "activities": ["race", "where", "bump"]
}
```

**Chain Reaction Machine** makes a new machine puzzle every time and checks that it has at least one answer (often more). Students tap parts to add them to a row of slots, use the arrows to reorder, and press **Run machine**. A side-view picture of the machine plays each part in turn: the marble rolls down the ramp, the dominoes tip, and so on, until the bell rings or the machine stops (a **Skip animation** button jumps to the end). The picture steps down like a staircase wherever it needs to, so the marble only goes up when a part lifts it. When the marble hits the bell, the bell swings away and the clapper rings it. Each part card reads like a deal: "Costs 2 energy → moves 4 units" (free parts say "Free"). Two trackers show the distance planned against the bell and the energy used against the budget. The bell rings as soon as the marble goes far enough; going past it is fine. After a win, the game tells students how much energy the thriftiest machine uses (a ⭐ on Medium and Challenge for matching it). On Medium and Challenge the tray is a **parts box**: a part marked ×2 can be used twice (free parts always come one to a box, so they can't be stacked for free distance). Fast parts (Spring launcher, Slingshot) go short distances quickly; slow parts (Conveyor belt, Water wheel, Pulley bucket) take longer. If the energy runs out, a part can't start, or the Sponge soaks up the energy, the machine stops and says why. The numbers are made up for good puzzles, not real measurements. There is nothing to type in the pack; set the starting level on the Teacher page. A free-board mode (place parts anywhere, with height) is planned.

**Typing rules that matter:**
- Every word goes inside `"double quotes"`.
- Put a comma between items, but **not** after the last item in a list.
- If the games stop showing your words, open the Teacher page. It will point to the problem.

**Fraction Lab** makes its own problems, and you can add problems from a class assignment. Type each problem in one of these ways:

```js
"fractions": {
  "skills": ["lcd", "equivalent", "simplify", "compare", "add", "subtract"],
  "maxDenominator": 12,
  "useOnlyMyProblems": false,
  "problems": [
    "LCD 4 6",
    "simplify 6/8",
    "compare 3/5 2/3",
    "2/3 = ?/12",
    "1/3 + 1/4",
    "3/4 - 1/6",
    { "problem": "1 1/2 + 2/3", "level": "challenge" }
  ]
},
```

- `"skills"`: remove any skill your class hasn't learned yet.
- `"maxDenominator"`: the largest bottom number in made-up problems (4 to 20).
- `"useOnlyMyProblems": true` uses only your problems when there are enough for the level and skill. With `false`, about half the questions are yours.
- Mixed numbers have a space: `1 1/2`. Spaces around `+` and `-` are optional.
- The Teacher page checks every problem and tells you if one can't be read.

**Hints and second tries.** If a student's first answer is wrong, they get a hint and one more try. The hint points to their actual mistake when it can (for 1/3 + 1/4 = 2/7: "It looks like you added the tops and the bottoms…"; "Check the sign. This one is subtract."; for the LCD of 4 and 9, typing 24: "24 works for 4, but 9 does not go into 24 evenly"). Otherwise it nudges toward the next step ("Count by 6s…", "The bottom changed from 3 to 12…"). Hints never give the answer. Easy hints say the most and Challenge hints say the least. After a second wrong answer, the game shows the answer and the steps.

**Scoring.** Right on the first try = 1 point. Right after a hint = ½ point (a half-green dot). A round is 5 questions, and **4 points** wins the round for mastery, so students can't level up on hints alone.

**How Fraction Lab checks answers.** A right answer is never marked wrong:
- **Easy:** students tap one of 4 answers. Fraction bar pictures and a **Show me how** button help.
- **Medium:** students type answers. An unsimplified answer like `2/4` counts as right, with a note: "In simplest form, that's 1/2."
- **Challenge:** an unsimplified answer gets "Almost! Can you simplify it?" with no penalty. If the student answers unsimplified again, it counts as right with the note.
- **"Simplify" questions** always ask for simplest form, since that's the skill being practiced.
- A common denominator that isn't the *least* one, like 24 for 1/4 and 1/6, gets "Almost! Is there a smaller one?"
- Improper fractions (5/4) and mixed numbers (1 1/4) both count. Decimals get a reminder to use a fraction.
- When an answer is wrong, the game shows the right answer and the steps. If a student added the tops and the bottoms (1/3 + 1/4 = 2/7), it points that out.

### Way 2: Teacher page (just this computer)

1. Click **Teacher** in the top corner.
2. Paste a pack into the box, or click **Open a file** and choose a `.json` file (try `content/sample-pack.json`).
3. Click **Check pack**, then **Use this pack**.

This only changes the games in that one Chrome browser. Click **Go back to the built-in pack** to undo. **Download this pack** saves a copy you can share or keep.

---

## Levels

Every game has **Easy**, **Medium**, and **Challenge**.

| | Easy | Medium | Challenge |
|---|---|---|---|
| **Word Guess** | 7 tries, clue shown, first letter given | 6 tries, clues when asked | 6 tries, no hints |
| **Category Match** | Group names shown, 6 mistakes | Names hidden, 4 mistakes, "So close!" help | Names hidden, 3 mistakes, no help |
| **Number Logic** | 4×4 with numbers filled in | 4×4 cages with + and × | 6×6 cages with + − × ÷ |
| **Fraction Lab** | Denominators up to 6, tap answers, pictures | Up to 12, type answers | Up to 20, mixed numbers, LCD of 3 fractions |
| **Crossword** | About 6 words, word bank, first letters given, 3 reveals | About 8 words, 2 reveals | Up to 12 words, no reveals, Check only counts mistakes |
| **Word Search** | 8×8, 6 words, across and down, 3 hints | 10×10, 8 words, adds diagonals, 2 hints | 12×12, 10 words, any direction including backwards |
| **Cross-Number** | 2-digit answers, + and − | 2 and 3-digit answers, + and × | 3 and 4-digit answers, + − × ÷, no reveals |
| **Balance Mobiles** | 1 bar, 2 shapes, total shown, 1 hint | 2 bars, 3 shapes, total shown, 1 hint | 3 bars, 4 shapes, one weight given instead of the total, no hints |
| **Fraction Mobiles** | Missing fraction: 3/4 = ?/8. Fraction shapes: 2 shapes | Missing top or bottom number, or a sum like 3/4 = 1/4 + ?/8. Fraction shapes: 3 shapes | Two missing fractions on a hanging bar. Fraction shapes: 4 shapes, no hints |
| **Fraction pieces** | Make 1, 1/2, or 3/4 with halves and fourths, labels on | Any fraction up to 1, with thirds, sixths, eighths and one extra piece that may not help | Two bars (A and B) must both balance; piece labels hidden so students read the shading; no hints |
| **Cipher Lab** | Short messages. Caesar key (1 to 6) given; Pigpen shows each symbol under its letter | Sentences. Caesar key hidden, with a hint card ("code X = real E"); Pigpen shows the grid only | Two sentences with a short clue, no hints. Checks that count = how often the most common letter appears. Caesar crack tool: letter-count bars, "Try X as E", short-word helper and a live preview. Make a code |
| **Energy into Motion** | Race: two light subs, predict which goes farther. Where: 3 right places + "It disappeared". Bump: compare two bumps that differ in one thing (start or weight) | Race: heavy subs too (2×). *Intermediate (race only): 3×, 4× and 5× weight against a light sub.* Where: 3 right places mixed with 3 wrong ones. Bump: drag a flag to where the red ball will stop (within 1 step wins) | Race: how many winds does Sub B need to tie (up to 50)? First 3 races: a weighted sub and a light one; then mixes like 3× against 2×. Where: also pick where MOST of the energy went. Bump: pick the start (flat or ramp height) and the ball's weight to hit a target number |
| **Chain Reaction Machine** | 5 parts, one of each, 4 slots, any order works, totals shown | 8 parts in a parts box (some ×2), 5 slots; each part needs a roll or a push from the one before; each hand-off loses 1 energy | All 12 parts in a parts box, including the Sponge trap, 6 slots, a time goal, no connection warnings or distance total |
| **Silly Stories** | Noun, verb, adjective. 6 blanks, word bank under each | Adds plural noun, place, number, -ing verb. 8 blanks, word bank behind a button | Intermediate: adds adverb, past-tense verb, 10 blanks. Challenge: adds made-up name, exclamation, -er and -est words, 12 blanks. No word bank |
| **Factor Drop** | 8 wide, numbers up to 20, slow, 6 rows to win | 10 wide, up to 30, 8 rows | 12 wide, up to 40, speeds up, no landing shadow, no "Next" list, 2 skips, 10 rows. **Expert** (a 4th level): 16 wide, numbers up to 72 shown as a multiplication (4 × 9), fewer small blocks, 1 skip, 12 rows |
| **Area Model Builder** | 2-digit × 1-digit (2 boxes) | 2-digit × 2-digit (4 boxes) | 3-digit × 2-digit (6 boxes). **Expert**: 4-digit × 2-digit, and a 0 can hide in the top number |
| **Rectangle Cutter** | 2-digit × 1-digit, one cut on the long side | 2-digit × 2-digit, cuts start at the tens | 2-digit × 2-digit, students choose where to cut (any cut works). **Expert**: work backward from the piece areas to find the sides and the whole area |
| **Missing Digit Detective** | 2-digit × 1-digit, 2 hidden digits | 2-digit × 2-digit or 3-digit × 1-digit, 3 hidden digits | 3-digit × 2-digit, 4-digit × 1-digit, or 4-digit ÷ 1-digit, 3 or 4 hidden digits |
| **Estimate and Check** | 2-digit × 1-digit | 2-digit × 2-digit and 3-digit × 1-digit | 3-digit × 2-digit, 4-digit × 1-digit, and 4-digit ÷ 1-digit |
| **Fraction Line-Up** | 0 to 1, 3 cards from one family of denominators (like 2, 4, 8), small ticks | 0 to 1, 4 cards, any 4th grade denominators (2, 3, 4, 5, 6, 8, 10, 12, 100) | 0 to 2, 4 cards with fractions greater than 1, mixed numbers and decimals, plus a bonus question |
| **Place Value Vault** | 4- or 5-digit numbers, 2 hidden digits; round to a ten or hundred | 6-digit numbers, 3 hidden digits, clues that compare digits; round to a thousand or ten thousand | Up to millions with tenths and hundredths, 3 or 4 hidden digits, decimal and fraction clues, "10 times as much"; round to a whole number, a tenth, or a big place |

### Give a word or puzzle a level (optional)

Add `"level"` to a word or a category puzzle. Then it only shows at that level. Anything without a level shows at every level.

```js
{ "word": "habit", "hint": "Something you do without thinking.", "level": "challenge" },
```

```js
{
  "title": "Unit 1 Review",
  "level": "easy",
  "groups": [ ... ]
}
```

### Set levels for your class ahead of time

**Easiest:** open the **Teacher** page and press **Class settings**.
1. For each game, choose a starting level, or **Students choose**.
2. Check **Lock** if students should not be able to change it. They will see "set by your teacher" instead of the level buttons.
3. Click **Make a class link** to send the settings to students with a link, or **Download teacher-pack.js (for the website)** and move the file into the `content` folder, replacing the old `teacher-pack.js`, to change them for everyone.

Or type it into `content/teacher-pack.js` yourself, at the bottom:

```js
"settings": {
  "wordGuess":     { "level": "easy",   "lockLevel": true },
  "categoryMatch": { "level": "medium", "lockLevel": false },
  "numberLogic":   { "level": "",       "lockLevel": false }
}
```

`"level": ""` means students choose. Each Chromebook remembers the last level a student picked.

### Sharing links and class links

On the **Teacher** page, **Share a game** makes one link: pick a game and a level, then **Copy**. For example `.../index.html#word-guess?level=easy`. A link only sets the starting level: students can still switch unless the level is locked. A locked level wins over a link.

- **This game only** adds `&only=1`: students stay in that game for that browser tab (the All puzzles and Teacher buttons are hidden; the home page sends them back). `only=0` or closing the tab ends it.
- **Send my words and settings with the link** adds `&pack=...`: a *class link*. It carries the parts of the teacher's pack that differ from the website's `teacher-pack.js`, compressed (deflate, then base64url). It sits after the `#`, so it is never sent to the web server. When a student opens it, the words are kept for that browser tab (sessionStorage) and the `pack=` part is taken out of the address. A class link wins over a pack saved on the computer and over the built-in pack.
- Teachers fill in their words under **Use my own words** (`js/teacher-words.js`), with no JSON typing. The page keeps a draft in the browser until they press **Start over**.

### Mastery: moving up and down

Mastery is **on** by default. Under the level buttons, students see stars: ☆☆☆.
- **3 wins in a row** at a level fills the stars, and the game offers the next level up ("You mastered Easy! Ready for Medium?").
- **2 misses in a row** offers to step back down to practice.
- Students choose **Move up** or **Stay here**. The game never switches levels without asking.

What counts as a miss: running out of tries or mistakes, pressing **Show answers**, or skipping to a new word or puzzle after starting one.

To turn it off, uncheck **Mastery** on the Teacher page, or set `"mastery": false` in `settings`. Mastery is always off for a game whose level is locked.

**Shared Chromebooks:** there are no student accounts, so stars and levels are saved on the Chromebook, not for each student. When a new student sits down, click **Start fresh on this computer** at the bottom of the home page.

---

## Demos and Present mode

### Watch a demo
Every game has a **▶ Watch a demo** button at the top. The game plays one short Easy puzzle by itself, slowly, with a caption at the bottom of the screen that explains each step. An orange ring points at what the caption is about.
- **Pause** stops the demo. **Next step** skips ahead. **Stop demo** (or the Esc key) ends it.
- Students can't click the game while a demo plays, so it can't get mixed up.
- At the end: **Watch again** or **Play it myself**.
- A demo never counts toward stars.
- To send students straight to a demo, add `?demo=1` to a game's link, for example `#factor-drop?demo=1`.

### Present mode (for the projector)
Click **Present** at the top right. Until you click **Stop presenting** (or close the tab):
- Text and boards are bigger on a wide screen.
- Stars are hidden and nothing counts toward mastery.
- Games get answer buttons for teaching: **Show the word** (Word Guess), **Show groups** (Category Match), **Show answer** (Number Logic and Fraction Lab), and **Show me how** at every Fraction Lab level. Crossword, Word Search, Cross-Number and the Mobiles games already have their own answer buttons.

---

## Folder guide

```
Classroom-Puzzle-Lab/
├── index.html              The puzzle home page (open this)
├── teacher.html            Teacher page: check, try, and download packs
├── README.md               This guide
├── content/
│   ├── teacher-pack.js     YOUR WORDS (edit this one)
│   └── sample-pack.json    Same words as a plain .json file, for the Teacher page
├── css/style.css           Colors, sizes, light and dark mode
└── js/
    ├── app.js              Home screen and switching between games
    ├── catalog.js          Puzzle index tags: subject, grades, search words
    ├── pack.js             Reads and checks the content pack
    ├── theme.js            Light/dark mode button
    ├── teacher.js          Teacher page
    ├── fraction-math.js    Fraction math and answer checking
    ├── grid-layout.js      Builds crossword grids (Crossword, Cross-Number)
    ├── grid-play.js        The typing board for Crossword and Cross-Number
    ├── demo.js             The demo player (captions, Pause, Next step, Stop)
    ├── demos.js            The demo for each game
    └── games/
        ├── word-guess.js
        ├── category-match.js
        ├── number-logic.js
        ├── fraction-lab.js
        ├── crossword.js
        ├── word-search.js
        ├── cross-number.js
        ├── factor-drop.js
        ├── mobiles.js          Balance Mobiles and Fraction Mobiles
        ├── cipher-lab.js       Cipher Lab (Caesar, Atbash, Pigpen)
        ├── energy-motion.js    Energy into Motion (race, where did it go, bump)
        ├── chain-reaction.js   Chain Reaction Machine (row of slots)
        └── silly-stories.js    Silly Stories (stories are in content/silly-stories.js)
```

**Adding a game later:** make a new file in `js/games/`, have it call `PuzzleLab.registerGame({...})` like the others, and add one `<script>` line for it in `index.html`. It shows up on the home screen automatically, and on the website's home page too (`home/index.html` reads the game list from the app). Give it a short `tagline` (a few words) for its home-page card; without one, the card shows its `description`. Also add a line for it in `js/catalog.js` (subjects, grades, problem solving yes/no, and search words) so the puzzle index on the home page can find it.

## Why the words are in a `.js` file and not `.json`

Chrome won't let a page read a separate `.json` file when you double-click `index.html` to open it. A `.js` file loads fine, so double-clicking still works on a Mac or a Chromebook. Apart from its first and last lines, the file is written exactly like JSON.

## Putting it online later (optional)

The folder is a plain static website. It can go on GitHub Pages or any simple web host as is. Nothing needs to be installed or built.

**After an update on a website with a cache (like Cloudflare on Bluehost):** the code and style addresses in `index.html` and `teacher.html` end in `?v=` and a date, for example `js/app.js?v=2026-12-04`. Change that date in both files (find and replace) each time you upload a new version, so browsers fetch the new code instead of an old saved copy.

**Pages always check for a newer copy:** the `.htaccess` file tells browsers and Cloudflare to check with the website before reusing a saved copy of a page (`index.html`, `teacher.html`, `teacher-guide.html`). Keep it in the upload. Files whose names start with a dot can be hidden in cPanel File Manager; turn on Settings → Show Hidden Files to see it.

**Uploading to melissaboyd.org (Bluehost):** run `sh tools/make-upload-zip.sh` to build `site-upload.zip`. It puts the app in a `puzzles/` folder and `home/index.html` at the top as the site's home page. In cPanel File Manager, upload the zip to `public_html`, Extract it there, then delete the zip.
