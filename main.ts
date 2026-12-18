// Grandma texting: one short line, warm and slightly guilt-tripping.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MESSAGE =
  "Sweetie, I only texted to say dinner is ready, the other 14 messages were the soup getting cold.";

const CHAR_CAP = 120;
const GRANDMA_MARKERS = ["sweetie", "dinner", "soup"];
const STOCK_PHRASES = ["as an ai", "lorem ipsum", "click here", "buy now"];

class LineProblem extends Error {}

function inspect(message: string): string[] {
  const problems: string[] = [];

  if (message.trim() === "") problems.push("message is empty");
  if (message.length > CHAR_CAP) {
    problems.push(`message is ${message.length} chars, over the ${CHAR_CAP} cap`);
  }
  if (message.includes("\n") || message.includes("\r")) {
    problems.push("message must fit on a single line");
  }
  if (!/^[\x20-\x7e]+$/.test(message)) {
    problems.push("message must use printable ASCII characters only");
  }
  if (!message.endsWith(".")) problems.push("message must end with a period");
  if (/ {2,}/.test(message)) problems.push("message must not contain double spaces");

  const lower = message.toLowerCase();
  for (const marker of GRANDMA_MARKERS) {
    if (!lower.includes(marker)) problems.push(`missing grandma marker: ${marker}`);
  }
  for (const stock of STOCK_PHRASES) {
    if (lower.includes(stock)) problems.push(`banned stock phrase: ${stock}`);
  }

  const words = message.split(" ");
  if (words.length < 8 || words.length > 25) {
    problems.push(`word count ${words.length} is outside 8-25`);
  }
  // Grandma-specific: she addresses you affectionately right up front,
  // and there is always food involved somewhere in the text.
  if (!message.startsWith("Sweetie,")) {
    problems.push("grandma opens with an affectionate address");
  }
  if (!/(dinner|soup|cookies|pie|tea)/.test(lower)) {
    problems.push("grandma always mentions food");
  }
  // One text, one sentence: a single period, and no shouting in all caps
  // (grandma may be dramatic, but she is not yelling).
  if ((message.match(/\./g) ?? []).length !== 1) {
    problems.push("message must be a single sentence with one period");
  }
  if (/\b[A-Z]{3,}\b/.test(message)) {
    problems.push("grandma does not text in all caps");
  }

  return problems;
}

const problems = inspect(MESSAGE);
if (problems.length > 0) {
  throw new LineProblem(problems.join("; "));
}

const dir = process.env.MAKEFUN_OUTPUT_DIR;
if (!dir) {
  throw new LineProblem("MAKEFUN_OUTPUT_DIR is unset; nowhere to write entry.txt");
}

mkdirSync(dir, { recursive: true });
const payload = MESSAGE + "\n";
const destination = join(dir, "entry.txt");
writeFileSync(destination, payload, "utf8");

const written = readFileSync(destination, "utf8");
if (written !== payload) {
  throw new LineProblem("entry.txt contents differ from the payload after writing");
}
if (Buffer.byteLength(written, "utf8") !== MESSAGE.length + 1) {
  throw new LineProblem("entry.txt must be the message plus exactly one newline byte");
}
if (!written.endsWith("\n") || written.endsWith("\n\n")) {
  throw new LineProblem("entry.txt must end with a single trailing newline");
}

process.stdout.write(payload);
