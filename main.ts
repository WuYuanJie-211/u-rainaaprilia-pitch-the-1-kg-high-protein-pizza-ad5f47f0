// Entry for the make.fun bounty "Pitch the 1 kg High-Protein Pizza".
// A single deterministic Node program: it writes the chosen pitch text to
// /output/entry.txt, then reads it back and proves the file on disk is
// byte-identical to the text and carries mode 0644.

import { chmodSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";

const ENTRY =
  "One kilo. 150 grams of protein. The dough is just 250 g fat-free Greek yogurt and 250 g flour; the toppings are 200 g grilled chicken, 150 g low-fat mozzarella, 100 g tomato passata and 50 g spinach. Bake 15 minutes at 220°C and a single quarter gives you 37 g of protein — the cheat meal that out-proteins your meal prep.";

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = "/output/entry.txt";
const WANTED_MODE = 0o644;

if (!existsSync(OUTPUT_DIR)) {
  mkdirSync(OUTPUT_DIR, { recursive: true });
}

writeFileSync(OUTPUT_PATH, ENTRY, "utf8");
chmodSync(OUTPUT_PATH, WANTED_MODE);

const written = readFileSync(OUTPUT_PATH, "utf8");
if (written !== ENTRY) {
  throw new Error("entry.txt content differs from the entry text");
}

// The pitch must stay short: under 400 characters, and the file on disk
// must hold exactly the entry's UTF-8 bytes, no trailing newline added.
if (ENTRY.length >= 400) {
  throw new Error(`entry is ${ENTRY.length} chars, must stay under 400`);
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
