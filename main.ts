import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// One sentence, at most 25 words: a modern job explained to grandma through
// the kitchen-table image of chores that will not do themselves.
const ENTRY =
  "Grandma, I'm an AI prompt engineer: I rephrase one request forty ways until a smart robot finally stops arguing and does its chores.";

function validate(text: string): void {
  // Gate: UTF-8 text of 1-200 characters, not only white space.
  const chars = [...text].length;
  if (chars < 1 || chars > 200) {
    throw new Error(`entry must be 1-200 characters, got ${chars}`);
  }
  if (text.trim().length === 0) throw new Error("entry is only white space");
  // The brief: a single sentence of at most 25 words, on one line.
  if (text.includes("\n")) throw new Error("entry must be a single line");
  const words = text.trim().split(/\s+/);
  if (words.length > 25) throw new Error(`at most 25 words, got ${words.length}`);
  const sentenceEnds = text.match(/[.!?](?=\s|$)/g) ?? [];
  if (sentenceEnds.length !== 1 || !text.endsWith(".")) {
    throw new Error("entry must be exactly one sentence ending in a full stop");
  }
  // The job must stay recognisable and be addressed to grandma in plain words.
  if (!/grandma/i.test(text)) throw new Error("entry must address grandma");
  if (!/engineer/i.test(text)) throw new Error("the modern job must be named");
  const jargon = /\b(synergy|leverage|paradigm|LLM|token|inference)\b/i;
  if (jargon.test(text)) throw new Error("industry jargon would lose grandma");
}

// Structural margin check: stay comfortably inside both the 25-word brief
// and the 200-character gate, never landing exactly on either edge.
function checkMargin(text: string, wordCap: number, gateCap: number): void {
  const words = text.trim().split(/\s+/).length;
  const chars = [...text].length;
  if (wordCap - words < 2) throw new Error(`only ${wordCap - words} words of margin`);
  if (gateCap - chars < 20) throw new Error(`only ${gateCap - chars} chars of margin`);
}

validate(ENTRY);
checkMargin(ENTRY, 25, 200);
const out = process.env.ENTRY_OUT ?? "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, ENTRY + "\n", { encoding: "utf8", mode: 0o644 });
chmodSync(out, 0o644);
console.log(`wrote ${ENTRY.trim().split(/\s+/).length} words to ${out}`);
