import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Grandma's funniest one-line text. The line is fixed text so the
// entry is byte-identical on every run. The joke turns on grandma's
// two gauges: the phone she barely trusts and the soup she always
// has ready, signed off the way she signs everything.
const LINE =
  "Honey, the phone is at 3% but my soup is at 100%. Come fix one and eat the other. Love, Grandma";

const checks = {
  // The gate accepts 1..120 characters of UTF-8 text.
  lengthInRange: (text: string): boolean => {
    const count = [...text].length;
    return count >= 1 && count <= 120;
  },
  hasNonWhitespace: (text: string): boolean => text.trim().length > 0,
  utf8RoundTrip: (text: string): boolean =>
    Buffer.from(text, "utf-8").toString("utf-8") === text,
  // A one-line text: no newline characters anywhere.
  singleLine: (text: string): boolean => !/[\r\n]/.test(text),
  // The gate counts characters; the ranking tie-break counts bytes,
  // so keep the byte length inside the same cap as well.
  underByteCap: (text: string): boolean =>
    Buffer.byteLength(text, "utf-8") <= 120,
} as const;

const charCount = [...LINE].length;
if (!checks.lengthInRange(LINE)) {
  throw new Error(`Line must be 1-120 characters, got ${charCount}`);
}
if (!checks.hasNonWhitespace(LINE)) {
  throw new Error("Line must not be only white space");
}
if (!checks.utf8RoundTrip(LINE)) {
  throw new Error("Line failed UTF-8 round-trip validation");
}
if (!checks.singleLine(LINE)) {
  throw new Error("Line must be a single line with no newline characters");
}
if (!checks.underByteCap(LINE)) {
  throw new Error("Line exceeds the 120-byte cap");
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const entryDir = dirname(fileURLToPath(import.meta.url));
void entryDir;

mkdirSync(outputDir, { recursive: true });
const entryPath = join(outputDir, "entry.txt");
writeFileSync(entryPath, LINE, {
  encoding: "utf-8",
  mode: 0o644,
});
chmodSync(entryPath, 0o644);
