# Ask the Conquerors

Pick a great commander from history, ask a question, and get an answer **in their voice, backed
by real passages from historical books** — with the proof shown.

Figures: **Alexander the Great · Julius Caesar · Napoleon Bonaparte**

Unlike a normal chatbot, every answer is built from public-domain texts, and you can click
**Show proof** to read the exact passages that were used.

> AI recreation based on historical texts. Not the real person. Check the sources.

## How the RAG works here (3 steps)

RAG means "retrieval-augmented generation". When you ask a question:

1. **Retrieve** — a BM25 keyword search (`src/lib/bm25.ts`) looks through that figure's book
   chunks and picks the 4 best-matching passages.
2. **Augment** — the passages are numbered [1]–[4] and put into a prompt together with the rules
   ("answer only from these passages, cite them") and your question (`src/lib/prompt.ts`).
3. **Generate** — a model on Groq (`openai/gpt-oss-120b`; Groq no longer offers its Llama chat
   models) writes the answer in first person, citing passage numbers (`src/lib/llm.ts`). The app returns the answer plus the passages, so you can check it.

There is no vector database and no embeddings — the books are split into chunks once
(`npm run ingest`) and stored in `src/data/chunks.json`.

## Get a free Groq key

1. Go to [console.groq.com](https://console.groq.com) and sign up (free, no credit card).
2. Open **API Keys** and create a key.
3. Copy `.env.example` to `.env.local` and paste the key:

   ```
   GROQ_API_KEY=your_key_here
   ```

The key is only read on the server (in `src/lib/llm.ts`). It is never sent to the browser, and
`.env.local` is ignored by git.

## Run it

Needs Node.js 22.18 or newer (the scripts run TypeScript directly with Node).

```bash
npm install
npm run ingest   # builds src/data/chunks.json from the books in data/
npm run dev      # http://localhost:3000
```

Other commands:

```bash
npm run search -- caesar "battle"   # test the keyword search in the terminal
npm run build                       # production build
npm run lint
```

`dev` and `build` use webpack (`--webpack`) rather than Turbopack, because Turbopack crashed on
the machine this was built on. Remove the flag in `package.json` if Turbopack works for you.

## The sources

All texts are public-domain English translations from [Project Gutenberg](https://www.gutenberg.org),
with the Gutenberg licence text, introductions, footnotes and indexes removed.

| Figure | File in `data/` | Book | Gutenberg ebook |
|---|---|---|---|
| Alexander | `alexander/plutarch-life-of-alexander.txt` | Plutarch, *Life of Alexander* (Dryden/Clough translation, from *Plutarch's Lives*) | #674 |
| Alexander | `alexander/arrian-anabasis.txt` | Arrian, *The Anabasis of Alexander* (Chinnock translation) | #46976 |
| Caesar | `caesar/gallic-wars.txt` | Caesar, *The Gallic Wars* (McDevitte & Bohn translation) | #10657 |
| Caesar | `caesar/civil-war.txt` | Caesar, *The Civil War* (same volume) | #10657 |
| Napoleon | `napoleon/maxims-of-war.txt` | *The Officer's Manual: Napoleon's Maxims of War* | #50750 |
| Napoleon | `napoleon/letters-to-josephine.txt` | *Napoleon's Letters to Josephine, 1796–1812* | #37499 |

Notes:

- Alexander left no books of his own, so his answers rest on Plutarch and Arrian, and the proof
  panel says "According to Plutarch / Arrian".
- *Napoleon in His Own Words* is not on Project Gutenberg, so the *Letters to Josephine* are used
  instead. The *Maxims* include commentary by the book's editor; those passages are labelled
  "editor's note".

## Add a new figure

1. Put the public-domain `.txt` files in `data/<new-figure>/`.
2. Add the figure to `src/lib/figures.ts` (name, years, description, sources, example questions).
3. Run `npm run ingest`.

The home page, chat page and API pick the new figure up from `figures.ts` automatically.

## Project layout

```
data/                     raw .txt books
scripts/ingest.ts         clean + chunk → src/data/chunks.json
scripts/search.ts         terminal search test
src/app/page.tsx          home: figure cards
src/app/ask/[figure]/     chat page
src/app/api/ask/route.ts  retrieve → augment → generate
src/lib/figures.ts        figures, sources, example questions
src/lib/bm25.ts           keyword search
src/lib/prompt.ts         prompt builder
src/lib/llm.ts            Groq call (swap providers here)
src/components/           FigureCard, ChatBox, AnswerBubble, ProofPanel
```
