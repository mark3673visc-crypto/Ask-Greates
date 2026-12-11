// Small BM25 keyword search. No dependencies, safe to import in the browser
// (the proof panel reuses `stem` / `queryTerms` to highlight the search words).

const STOPWORDS = new Set(
  `a about above after again against all am an and any are as at be because been before being below
between both but by can could did do does doing down during each few for from further had has have
having he her here hers him his how i if in into is it its me more most my no nor not of off on once
only or other our ours out over own same she should so some such than that the their theirs them then
there these they this those through to too under until up very was we were what when where which
while who whom why will with would you your yours yourself thee thou thy become became make makes made
get got tell say said think know`.split(/\s+/),
);

/** Very light stemmer: enough to match "soldiers" with "soldier" and "planned" with "plan". */
export function stem(word: string): string {
  let w = word.toLowerCase();
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 5 && w.endsWith("ing")) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith("ed")) w = w.slice(0, -2);
  else if (w.length > 4 && w.endsWith("es")) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  if (w.length > 4 && w.endsWith("e")) w = w.slice(0, -1);
  // "planned" -> "plann" -> "plan"
  if (w.length > 3 && w[w.length - 1] === w[w.length - 2] && !/[aeiouls]$/.test(w)) w = w.slice(0, -1);
  return w;
}

export function tokenize(text: string): string[] {
  const words = text.toLowerCase().match(/[a-z0-9à-ÿ]+/g) ?? [];
  return words.filter((w) => w.length > 1 && !STOPWORDS.has(w)).map(stem);
}

// Keyword search cannot see meaning, so a few common question words are widened
// to the words these old translations actually use.
const SYNONYMS: Record<string, string[]> = {
  brave: ["courage", "valour", "valor", "bold", "daring", "fear"],
  bravery: ["courage", "valour", "valor", "bold", "daring", "fear"],
  leader: ["general", "commander", "captain", "command"],
  leadership: ["general", "commander", "captain", "command"],
  win: ["victory", "conquer", "defeat"],
  outnumbered: ["superior", "numbers", "few", "multitude"],
  learn: ["taught", "instruction", "tutor", "study"],
  soldiers: ["troops", "army", "men"],
  day: ["morning", "night", "hour"],
  love: ["heart", "kiss", "affection"],
  afraid: ["fear", "terror", "alarm"],
};

/** Unique stemmed search words for a question (with a few synonyms added). */
export function queryTerms(question: string): string[] {
  const words = question.toLowerCase().match(/[a-z]+/g) ?? [];
  const extra = words.flatMap((w) => SYNONYMS[w] ?? []);
  return [...new Set([...tokenize(question), ...extra.map(stem)])];
}

export interface SearchHit<T> {
  doc: T;
  score: number;
}

export interface Bm25Index<T> {
  search(query: string, topK: number): SearchHit<T>[];
}

const K1 = 1.5;
const B = 0.75;

export function buildIndex<T>(docs: T[], getText: (doc: T) => string): Bm25Index<T> {
  const termFreqs: Map<string, number>[] = [];
  const lengths: number[] = [];
  const docFreq = new Map<string, number>();

  for (const doc of docs) {
    const tokens = tokenize(getText(doc));
    const tf = new Map<string, number>();
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
    for (const t of tf.keys()) docFreq.set(t, (docFreq.get(t) ?? 0) + 1);
    termFreqs.push(tf);
    lengths.push(tokens.length);
  }

  const n = docs.length;
  const avgLen = lengths.reduce((a, b) => a + b, 0) / Math.max(n, 1);

  return {
    search(query, topK) {
      const terms = queryTerms(query);
      const hits: SearchHit<T>[] = [];
      for (let i = 0; i < n; i++) {
        let score = 0;
        for (const term of terms) {
          const f = termFreqs[i].get(term);
          if (!f) continue;
          const df = docFreq.get(term) ?? 0;
          const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
          score += (idf * f * (K1 + 1)) / (f + K1 * (1 - B + (B * lengths[i]) / avgLen));
        }
        if (score > 0) hits.push({ doc: docs[i], score });
      }
      return hits.sort((a, b) => b.score - a.score).slice(0, topK);
    },
  };
}
