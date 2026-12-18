// Puzzle index: subject, grades and search words for each game's card on the home page.
// To change a game's tags, edit its line here. Subjects: Math, Language, ESL, Science, Logic.
// grades: [lowest, highest]. thinking: true puts it under "Critical thinking and problem solving".
// words: extra words that search should find (skills, topics).
window.PuzzleCatalog = {
  "word-guess":       { subjects: ["Language", "ESL"],          grades: [3, 8], thinking: true,  words: "spelling, vocabulary, word clues, letters" },
  "category-match":   { subjects: ["Language", "Logic", "ESL"], grades: [3, 8], thinking: true,  words: "vocabulary, sorting, categories, connections, groups" },
  "number-logic":     { subjects: ["Math", "Logic"],     grades: [4, 8], thinking: true,  words: "number grid, no repeats, cages, adding, subtracting, multiplying, dividing" },
  "sudoku":           { subjects: ["Math", "Logic"],     grades: [3, 12], thinking: true,  words: "sudoku, number grid, no repeats, rows, columns, boxes, logic, 4 by 4, 6 by 6, 9 by 9, 16 by 16, 18 by 18" },
  "fraction-lab":     { subjects: ["Math"],              grades: [4, 6], thinking: false, words: "fractions, equivalent fractions, simplifying, comparing, common denominators, adding and subtracting fractions, mixed numbers" },
  "crossword":        { subjects: ["Language", "ESL"],          grades: [3, 8], thinking: false, words: "vocabulary, spelling, clues" },
  "word-search":      { subjects: ["Language", "ESL"],          grades: [3, 8], thinking: false, words: "spelling, vocabulary, word hunt" },
  "cross-number":     { subjects: ["Math"],              grades: [3, 6], thinking: false, words: "math facts, adding, subtracting, multiplication, division, place value" },
  "factor-drop":      { subjects: ["Math"],              grades: [4, 6], thinking: false, words: "factors, factor pairs, multiplication, arrays, area, falling blocks" },
  "balance-mobiles":  { subjects: ["Math", "Logic"],     grades: [4, 8], thinking: true,  words: "algebra, equations, balance, unknowns, weights, pre-algebra" },
  "fraction-mobiles": { subjects: ["Math"],              grades: [4, 6], thinking: true,  words: "fractions, equivalent fractions, balance, adding fractions, fraction pieces" },
  "cipher-lab":       { subjects: ["Language", "Logic", "ESL"], grades: [4, 8], thinking: true,  words: "codes, ciphers, Caesar, Atbash, Pigpen, secret messages, letter patterns" },
  "energy-motion":    { subjects: ["Science"],           grades: [4, 4], thinking: false, words: "energy, motion, speed, collisions, energy transfer, wind-up sub, heat, sound" },
  "shape-guide":      { subjects: ["Math"],              grades: [6, 6], thinking: false, words: "3D shapes, geometry, solids, faces, edges, vertices, nets, prisms, pyramids" },
  "chain-reaction":   { subjects: ["Science"],           grades: [4, 4], thinking: true,  words: "energy transfer, chain reaction machines, cause and effect, energy budget" },
  "surface-area":     { subjects: ["Math"],              grades: [6, 6], thinking: false, words: "surface area, area of rectangles, area of triangles, nets, geometry, 3D shapes" },
  "net-or-not":       { subjects: ["Math"],              grades: [6, 6], thinking: true,  words: "nets, 3D shapes, geometry, folding, spatial reasoning" },
  "build-the-net":    { subjects: ["Math"],              grades: [6, 6], thinking: true,  words: "nets, 3D shapes, geometry, folding, spatial reasoning" },
  "shape-detective":  { subjects: ["Math"],              grades: [6, 6], thinking: true,  words: "3D shapes, faces, edges, vertices, riddles, clues, geometry vocabulary" },
  "silly-stories":    { subjects: ["Language", "ESL"],          grades: [3, 5], thinking: false, words: "parts of speech, nouns, verbs, adjectives, adverbs, grammar, fill in the blank, funny stories, holidays, Christmas, New Year, Valentine, St. Patrick, Easter, animals, space, planets, sports, football, baseball, basketball" },
  "area-model":        { subjects: ["Math"],           grades: [4, 5], thinking: false, words: "multiplication, multi-digit multiplication, area model, partial products, place value, 4th grade, unit 6" },
  "rect-cutter":       { subjects: ["Math"],           grades: [4, 5], thinking: true,  words: "multiplication, area, rectangles, partial products, distributive property, area model, 4th grade, unit 6" },
  "missing-digit":     { subjects: ["Math", "Logic"],  grades: [4, 6], thinking: true,  words: "multiplication, division, missing digits, number sense, puzzles, 4th grade, unit 6" },
  "estimate-check":    { subjects: ["Math"],           grades: [4, 5], thinking: true,  words: "estimating, rounding, multiplication, division, reasonableness, does it make sense, 4th grade" },
  "fraction-lineup":   { subjects: ["Math"],           grades: [3, 5], thinking: false, words: "fractions, number line, comparing fractions, ordering fractions, equivalent fractions, mixed numbers, decimals, benchmarks, 4th grade, unit 2" },
  "place-value-vault": { subjects: ["Math", "Logic"],  grades: [4, 5], thinking: true,  words: "place value, rounding, large numbers, decimals, tenths, hundredths, expanded form, 4th grade, unit 4" },
  "sentence-builder": { subjects: ["Language", "ESL"], grades: [3, 12], thinking: false, words: "English learners, ESL, ELL, word order, sentences, grammar, questions" },
  "listen-tap":       { subjects: ["Language", "ESL"], grades: [3, 12], thinking: false, words: "English learners, ESL, ELL, listening, vocabulary, pictures, pronunciation, L and R sounds" },
  "fix-mistake":      { subjects: ["Language", "ESL"], grades: [3, 12], thinking: true,  words: "English learners, ESL, ELL, grammar, editing, mistakes, a and an, verbs, prepositions" },
  "verb-tense":       { subjects: ["Language", "ESL"], grades: [3, 12], thinking: false, words: "English learners, ESL, ELL, verbs, past tense, present, future, irregular verbs, time words" },
  "odd-one-out":      { subjects: ["Language", "ESL"], grades: [3, 12], thinking: true,  words: "English learners, ESL, ELL, vocabulary, categories, groups, sorting" }
};
