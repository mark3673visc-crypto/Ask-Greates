// Clean + chunk the raw books in data/<figure>/ into src/data/chunks.json.
// Run with: npm run ingest
import fs from "node:fs";
import path from "node:path";
import { FIGURES } from "../src/lib/figures.ts";

interface Chunk {
  id: string;
  figure: string;
  author: string;
  book: string;
  section: string;
  text: string;
}

const ROOT = path.resolve(import.meta.dirname, "..");
const MIN_WORDS = 150;
const MAX_WORDS = 250;
const OVERLAP_WORDS = 30;
const TINY_WORDS = 25;

const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

/** Remove the Project Gutenberg licence header/footer if the file still has them. */
function stripGutenberg(raw: string): string {
  let text = raw.replace(/^﻿/, "").replace(/\r\n/g, "\n");
  const start = text.match(/^\*\*\* ?START OF (THE|THIS) PROJECT GUTENBERG EBOOK.*$/m);
  if (start?.index !== undefined) text = text.slice(start.index + start[0].length);
  const end = text.match(/^\*\*\* ?END OF (THE|THIS) PROJECT GUTENBERG EBOOK.*$/m);
  if (end?.index !== undefined) text = text.slice(0, end.index);
  return text;
}

function cleanParagraph(p: string): string {
  return p
    .replace(/\[\d+\]/g, "") // footnote markers
    .replace(/_/g, "") // italics markup
    .replace(/\s+/g, " ")
    .trim();
}

/** Split an over-long paragraph into sentence groups of about 200 words. */
function splitLong(p: string): string[] {
  if (wordCount(p) <= MAX_WORDS) return [p];
  const sentences = p.match(/[^.!?]+[.!?]+["”’')\]]*\s*|[^.!?]+$/g) ?? [p];
  const parts: string[] = [];
  let cur = "";
  for (const s of sentences) {
    if (cur && wordCount(cur) + wordCount(s) > 200) {
      parts.push(cur.trim());
      cur = "";
    }
    cur += s;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

interface Para {
  section: string;
  text: string;
}

/** Walk the paragraphs, tracking "Book / Chapter / Maxim / Letter" headings as the section. */
function toParagraphs(text: string): Para[] {
  const out: Para[] = [];
  let book = "";
  let sub = "";
  let skipping = false; // inside a FOOTNOTES block

  const section = () => [book, sub].filter(Boolean).join(", ");

  for (const rawPara of text.split(/\n\s*\n/)) {
    let p = cleanParagraph(rawPara);
    if (!p) continue;
    if (/^(\*\s*)+$/.test(p)) continue; // "* * * * *" dividers

    let m: RegExpMatchArray | null;
    if ((m = p.match(/^BOOK ([IVXLC]+)\.?$/))) {
      book = `Book ${m[1]}`;
      sub = "";
      skipping = false;
      continue;
    }
    if ((m = p.match(/^SERIES ([A-Z])$/))) {
      book = `Series ${m[1]}`;
      sub = "";
      skipping = false;
      continue;
    }
    if ((m = p.match(/^CHAPTER ([IVXLC]+)\.?$/))) {
      sub = `Chapter ${m[1]}`;
      continue;
    }
    if ((m = p.match(/^MAXIM ([IVXLC]+)\.?$/))) {
      book = `Maxim ${m[1]}`;
      sub = "";
      continue;
    }
    if (/^NOTE\.?$/.test(p)) {
      sub = "editor's note";
      continue;
    }
    if ((m = p.match(/^No\. (\d+[A-Za-z]?)\.?$/))) {
      sub = `Letter No. ${m[1]}`;
      continue;
    }
    if (/^FOOTNOTES:?$/.test(p)) {
      skipping = true;
      continue;
    }
    if (skipping) continue;

    // Caesar's chapters start like "XII.--The Helvetii ..."
    if ((m = p.match(/^([IVXLC]+)\.--/))) {
      sub = `Chapter ${m[1]}`;
      p = p.slice(m[0].length);
    }

    // Remaining all-caps lines are titles / chapter summaries, not prose.
    if (!/[a-z]/.test(p)) continue;

    out.push({ section: section(), text: p });
  }
  return out;
}

function chunkBook(figure: string, author: string, book: string, slug: string, raw: string): Chunk[] {
  const paras = toParagraphs(stripGutenberg(raw)).flatMap((p) =>
    splitLong(p.text).map((text) => ({ section: p.section, text })),
  );

  const pieces: { section: string; text: string }[] = [];
  let cur: string[] = [];
  let curSection = "";
  let overlap = "";

  const flush = (keepOverlap: boolean) => {
    if (!cur.length) return;
    const body = cur.join(" ");
    const text = overlap ? `… ${overlap} ${body}` : body;
    const last = pieces[pieces.length - 1];
    if (wordCount(body) < TINY_WORDS && last && last.section === curSection) {
      last.text += " " + body; // glue tiny leftovers onto the previous chunk
    } else {
      pieces.push({ section: curSection, text });
    }
    overlap = keepOverlap ? body.split(/\s+/).slice(-OVERLAP_WORDS).join(" ") : "";
    cur = [];
  };

  for (const p of paras) {
    if (p.section !== curSection) {
      flush(false); // never mix two sections in one chunk
      curSection = p.section;
    }
    const size = wordCount(cur.join(" "));
    if (size && size + wordCount(p.text) > MAX_WORDS) flush(true);
    cur.push(p.text);
    if (wordCount(cur.join(" ")) >= MIN_WORDS) flush(true);
  }
  flush(false);

  return pieces.map((piece, i) => ({
    id: `${figure}-${slug}-${i + 1}`,
    figure,
    author,
    book,
    section: piece.section,
    text: piece.text,
  }));
}

const chunks: Chunk[] = [];
for (const figure of FIGURES) {
  for (const source of figure.sources) {
    const file = path.join(ROOT, "data", figure.id, source.file);
    if (!fs.existsSync(file)) {
      console.warn(`! missing ${path.relative(ROOT, file)} — skipped`);
      continue;
    }
    const slug = source.file.replace(/\.txt$/, "");
    const bookChunks = chunkBook(figure.id, source.author, source.title, slug, fs.readFileSync(file, "utf8"));
    chunks.push(...bookChunks);
    console.log(`${figure.id.padEnd(10)} ${source.title.padEnd(45)} ${bookChunks.length} chunks`);
  }
}

const outFile = path.join(ROOT, "src", "data", "chunks.json");
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(chunks));
console.log(`\nWrote ${chunks.length} chunks to ${path.relative(ROOT, outFile)}`);
