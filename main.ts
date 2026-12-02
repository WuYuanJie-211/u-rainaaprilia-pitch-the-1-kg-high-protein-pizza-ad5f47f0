// Entry for the make.fun bounty "Pitch the 1 kg High-Protein Pizza" (round 2).
// A single deterministic Node program: it writes the chosen pitch text to
// /output/entry.txt, then reads it back and proves the file on disk is
// byte-identical to the text and carries mode 0644.

import { chmodSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";

const ENTRY =
  "250g fat-free Greek yogurt kneaded into 250g flour makes the base; 100g tomato passata, 200g charred chicken, 150g low-fat mozzarella and 50g spinach go on top. Fifteen minutes at 220°C and the whole 1kg pizza holds 150g protein — 37g a quarter. Golden, bubbling and properly filling: Friday-night flavour, not a lunchbox.";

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
// Every figure the pitch promises must actually be in the text: all six
// ingredient weights, the bake temperature and time, the whole-pizza
// protein and the per-quarter protein. Missing one fails loudly.
const REQUIRED_FIGURES = ["250g", "100g", "200g", "150g", "50g", "220°C", "Fifteen minutes", "1kg", "37g"];
for (const figure of REQUIRED_FIGURES) {
  if (!ENTRY.includes(figure)) {
    throw new Error(`entry is missing required figure: ${figure}`);
  }
}

if (ENTRY.length > MAX_CHARS) {
  throw new Error(`entry is ${ENTRY.length} chars, must stay at most ${MAX_CHARS}`);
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
