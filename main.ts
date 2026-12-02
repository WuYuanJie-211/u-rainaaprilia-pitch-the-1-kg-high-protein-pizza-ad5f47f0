// Entry for the make.fun bounty "Pitch the 1 kg High-Protein Pizza" (round 4).
// A single deterministic Node program: it writes the chosen pitch text to
// /output/entry.txt, then reads it back and proves the file on disk is
// byte-identical to the text and carries mode 0644.
// Round 4 keeps only two numbers up front (one kilo, 150 g protein) and
// runs three beats: the pizza, the flatmate's quoted insult in the group
// chat, then his quoted retraction in the same chat after four slices.
// The ingredients live in one line inside the setup, never on their own.

import { chmodSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";

const ENTRY =
  "One kilo of pizza. 150 grams of protein. My flatmate watched me knead 250 g fat-free Greek yogurt into the flour and top it with chicken, mozzarella, tomato and spinach, then wrote in our group chat: \"Yogurt pizza. You've finally lost it.\" Four slices later, in the same chat: \"Okay. I take it back. Make another one.\"";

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
// The only figures the pitch promises up front are the two opening ones:
// the whole kilo and the whole-pizza protein. The 250 g yogurt belongs to
// the setup line, never to the opening. Missing one fails loudly.
const REQUIRED_FIGURES = ["One kilo", "150 grams", "250 g"];
for (const figure of REQUIRED_FIGURES) {
  if (!ENTRY.includes(figure)) {
    throw new Error(`entry is missing required figure: ${figure}`);
  }
}

if (ENTRY.length > MAX_CHARS) {
  throw new Error(`entry is ${ENTRY.length} chars, must stay at most ${MAX_CHARS}`);
}

// Round 4 shape, enforced: no per-serving arithmetic and no filler, the
// insult and the retraction must both be quoted, the retraction must come
// from the same group chat, and the pitch must end on that quoted
// retraction, never on a slogan.
if (!ENTRY.endsWith('."')) {
  throw new Error("entry must end on a quoted retraction, not a slogan");
}
const BANNED_FILLER = ["37 grams", "in the whole thing", "220°C", "Fifteen minutes", "Bake 15 minutes"];
for (const filler of BANNED_FILLER) {
  if (ENTRY.includes(filler)) {
    throw new Error(`entry still carries cut wording: ${filler}`);
  }
}
const quoteMarks = ENTRY.split('"').length - 1;
if (quoteMarks !== 4) {
  throw new Error(`entry must carry exactly two quoted lines, found ${quoteMarks} quote marks`);
}
if (!ENTRY.includes("in our group chat") || !ENTRY.includes("in the same chat")) {
  throw new Error("insult and retraction must both happen in the group chat");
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
