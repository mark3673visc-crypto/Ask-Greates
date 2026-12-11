// POST /api/ask — retrieve → augment → generate
import chunksJson from "@/data/chunks.json";
import { buildIndex, queryTerms, type Bm25Index } from "@/lib/bm25";
import { getFigure } from "@/lib/figures";
import { generate, LlmError } from "@/lib/llm";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/prompt";
import type { AskError, AskResponse, Chunk, Passage } from "@/lib/types";

const TOP_K = 4;
const MAX_QUESTION_LENGTH = 500;

const allChunks = chunksJson as Chunk[];
const indexes = new Map<string, Bm25Index<Chunk>>();

function getIndex(figureId: string): Bm25Index<Chunk> {
  let index = indexes.get(figureId);
  if (!index) {
    index = buildIndex(
      allChunks.filter((c) => c.figure === figureId),
      (c) => c.text,
    );
    indexes.set(figureId, index);
  }
  return index;
}

function fail(error: string, status: number) {
  return Response.json({ error } satisfies AskError, { status });
}

export async function POST(request: Request) {
  let body: { figure?: unknown; question?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail("The request was not valid JSON.", 400);
  }

  const figure = typeof body.figure === "string" ? getFigure(body.figure) : undefined;
  if (!figure) return fail("Unknown figure.", 400);

  const question = typeof body.question === "string" ? body.question.trim() : "";
  if (!question) return fail("Please type a question first.", 400);
  if (question.length > MAX_QUESTION_LENGTH) {
    return fail(`Please keep your question under ${MAX_QUESTION_LENGTH} characters.`, 400);
  }

  // 1. Retrieve
  const hits = getIndex(figure.id).search(question, TOP_K);
  if (hits.length === 0) {
    return fail(
      `No passages in ${figure.shortName}'s books match those words. Try different words — the books are searched by keyword, in English.`,
      404,
    );
  }
  const passages: Passage[] = hits.map(({ doc, score }) => ({
    id: doc.id,
    author: doc.author,
    book: doc.book,
    section: doc.section,
    text: doc.text,
    score: Math.round(score * 100) / 100,
  }));

  // 2. Augment + 3. Generate
  try {
    const raw = await generate(buildSystemPrompt(figure), buildUserPrompt(question, passages));
    // The model sometimes writes citations as 【1】 — normalise them to [1].
    const answer = raw.replace(/【\s*(\d+)[^】]*】/g, "[$1]");
    return Response.json({ answer, passages, terms: queryTerms(question) } satisfies AskResponse);
  } catch (err) {
    const kind = err instanceof LlmError ? err.kind : "other";
    console.error("[api/ask]", kind, err instanceof Error ? err.message : err);

    if (kind === "missing_key") {
      return fail(
        "The server has no Groq API key yet. Add GROQ_API_KEY to .env.local and restart the dev server.",
        500,
      );
    }
    if (kind === "auth") {
      return fail("Groq rejected the API key. Check GROQ_API_KEY in .env.local.", 500);
    }
    if (kind === "rate_limit") {
      return fail("Too many questions right now, try again in a minute.", 429);
    }
    return fail("Something went wrong while writing the answer. Please try again.", 502);
  }
}
