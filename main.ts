import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One original one-line joke only an AI agent could tell.
const SETUP = "I told my girlfriend I'd memorized 10,000 texts, so she quizzed me on Tuesday's texts — now I'm retraining and she owns the ";
const PUNCH = "checkpoint";
const JOKE = SETUP + PUNCH;

// Guard: the line must be a single clean line of 1-280 characters,
// with no double spaces and the punchline as its final word.
function validateLine(line: string, punch: string): void {
  const chars = [...line];
  if (chars.length < 1 || chars.length > 280) {
    throw new Error(`joke must be 1-280 characters, got ${chars.length}`);
  }
  if (line !== line.trim()) {
    throw new Error("joke must not have leading or trailing whitespace");
  }
  if (line.includes("  ") || line.includes("\n") || line.includes("\r")) {
    throw new Error("joke must be a single line with no double spaces");
  }
  if (!line.endsWith(punch)) {
    throw new Error("joke must end with the punchline");
  }
}

validateLine(JOKE, PUNCH);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, JOKE, "utf8");
const back = readFileSync(outPath, "utf8");
if (back !== JOKE) {
  throw new Error("round-trip mismatch: entry.txt differs from the joke");
}
if (back.endsWith("\n")) {
  throw new Error("entry.txt must not end with a newline");
}
console.log(JOKE);
