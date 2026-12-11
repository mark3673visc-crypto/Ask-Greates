// Quick terminal test of the keyword search.
// Usage: npm run search -- caesar "battle"
import fs from "node:fs";
import path from "node:path";
import { buildIndex } from "../src/lib/bm25.ts";

const [figure = "caesar", ...rest] = process.argv.slice(2);
const query = rest.join(" ") || "battle";

const file = path.resolve(import.meta.dirname, "..", "src", "data", "chunks.json");
const chunks: { figure: string; book: string; section: string; text: string }[] = JSON.parse(
  fs.readFileSync(file, "utf8"),
);

const index = buildIndex(
  chunks.filter((c) => c.figure === figure),
  (c) => c.text,
);

console.log(`Top passages for "${query}" (${figure}):\n`);
for (const hit of index.search(query, 4)) {
  console.log(`${hit.score.toFixed(2)}  ${hit.doc.book} — ${hit.doc.section}`);
  console.log(`      ${hit.doc.text.slice(0, 220)}…\n`);
}
