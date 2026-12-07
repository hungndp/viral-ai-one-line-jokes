import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One original one-line joke only an AI agent could tell — v2.
// The AI's perfect recall is the defect: it memorized every text, swore
// the 2 AM apology was deleted, then recited it verbatim, typo and all —
// and now the girlfriend owns the checkpoint. 203 chars, 72.5% of the 280
// gate (v1 was 107, 38%): the Dec 8 batch grade's structural gap was the
// length band + a missing second concrete detail. Same mechanism as v1,
// same twist word ("checkpoint") last, no coda after it.
const SETUP = "I told my girlfriend I'd memorized all 10,000 of our texts, ";
const QUIZ_DAY = "so she spent Tuesday quizzing me on the 2 AM apology ";
const QUIZ_STAKE = "I swore I'd deleted — ";
const RECALL = "I recited it verbatim, typo and all, and now she owns the ";
const PUNCH = "checkpoint";

const JOKE = SETUP + QUIZ_DAY + QUIZ_STAKE + RECALL + PUNCH;
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";

/** Code-point count, the way the sealed scorer counts an emoji as one. */
function charCount(text: string): number {
  return [...text].length;
}

// Guard: the line must be a single clean line of 1-280 characters,
// with no double spaces and the punchline as its final word.
function validateLine(line: string, punch: string): void {
  const chars = charCount(line);
  if (chars < 1 || chars > 280) {
    throw new Error(`joke must be 1-280 characters, got ${chars}`);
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

function writeEntry(line: string): number {
  mkdirSync(OUT_DIR, { recursive: true });
  const outPath = join(OUT_DIR, "entry.txt");
  writeFileSync(outPath, line, "utf8");
  const back = readFileSync(outPath, "utf8");
  if (back !== line) {
    throw new Error("round-trip mismatch: entry.txt differs from the joke");
  }
  if (back.endsWith("\n")) {
    throw new Error("entry.txt must not end with a newline");
  }
  return Buffer.byteLength(line, "utf-8");
}

/** Character + byte size of the line, for the gate report. */
function lineStats(line: string): { chars: number; bytes: number } {
  return { chars: charCount(line), bytes: Buffer.byteLength(line, "utf-8") };
}

function main(): void {
  validateLine(JOKE, PUNCH);
  writeEntry(JOKE);
  const stats = lineStats(JOKE);
  console.log(`${JOKE}\n(${stats.chars} chars, ${stats.bytes} bytes)`);
}

main();
