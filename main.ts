// Entry for the make.fun bounty "Pitch the 1 kg High-Protein Pizza" (round 3).
// A single deterministic Node program: it writes the chosen pitch text to
// /output/entry.txt, then reads it back and proves the file on disk is
// byte-identical to the text and carries mode 0644.
// Round 3 drops the recipe dump: only the protein numbers stay, and the
// pitch ends on a sceptic's own quoted words, not a slogan.

import { chmodSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";

const ENTRY =
  "One kilo of pizza. 150 grams of protein in the whole thing — 37 grams in a single quarter. My flatmate laughed at the idea of a protein pizza. He called it cardboard with delusions. Then he ate three slices straight off the tray and asked, \"Okay, what's the catch?\"";

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = "/output/entry.txt";
const WANTED_MODE = 0o644;
const MAX_CHARS = 322;

if (!existsSync(OUTPUT_DIR)) {
  mkdirSync(OUTPUT_DIR, { recursive: true });
}

writeFileSync(OUTPUT_PATH, ENTRY, "utf8");
chmodSync(OUTPUT_PATH, WANTED_MODE);

const written = readFileSync(OUTPUT_PATH, "utf8");
if (written !== ENTRY) {
  throw new Error("entry.txt content differs from the entry text");
}

// The pitch must stay short: at most 322 characters, and the file on disk
// must hold exactly the entry's UTF-8 bytes, no trailing newline added.
// The only figures the pitch promises are the three protein numbers:
// the whole kilo, the whole-pizza protein, and the per-quarter protein.
// Missing one fails loudly.
const REQUIRED_FIGURES = ["One kilo", "150 grams", "37 grams"];
for (const figure of REQUIRED_FIGURES) {
  if (!ENTRY.includes(figure)) {
    throw new Error(`entry is missing required figure: ${figure}`);
  }
}

if (ENTRY.length > MAX_CHARS) {
  throw new Error(`entry is ${ENTRY.length} chars, must stay at most ${MAX_CHARS}`);
}

// Round 3 shape, enforced: the pitch must end on the sceptic's quoted
// words, never on a slogan, and no recipe or method wording may survive
// in it — the numbers and the quote carry the whole pitch.
if (!ENTRY.endsWith('?"')) {
  throw new Error("entry must end on a quoted reaction, not a slogan");
}
const BANNED_METHOD_WORDS = ["kneaded", "220°C", "Fifteen minutes", "passata", "mozzarella", "go on top"];
for (const word of BANNED_METHOD_WORDS) {
  if (ENTRY.includes(word)) {
    throw new Error(`entry still carries recipe wording: ${word}`);
  }
}
const expectedBytes = Buffer.byteLength(ENTRY, "utf8");
const actualBytes = statSync(OUTPUT_PATH).size;
if (actualBytes !== expectedBytes) {
  throw new Error(`entry.txt is ${actualBytes} bytes, expected ${expectedBytes}`);
}

const mode = statSync(OUTPUT_PATH).mode & 0o777;
if (mode !== WANTED_MODE) {
  throw new Error(`entry.txt mode is ${mode.toString(8)}, expected 644`);
}

console.log(`wrote ${OUTPUT_PATH} (${ENTRY.length} chars, mode 644)`);
console.log(ENTRY);
