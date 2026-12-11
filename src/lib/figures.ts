// Single source of truth for the figures, their source books and example questions.
// To add a figure: add an entry here, put its .txt files in data/<id>/, run `npm run ingest`.

export interface Source {
  /** File name inside data/<figure>/ */
  file: string;
  author: string;
  title: string;
}

export interface Figure {
  id: string;
  name: string;
  shortName: string;
  years: string;
  /** Used in the prompt: "you lived in {era}" */
  era: string;
  emoji: string;
  description: string;
  /** True when the books were written ABOUT the figure by someone else. */
  writtenByOthers: boolean;
  /** Extra line added to the system prompt for this figure. */
  promptNote: string;
  sources: Source[];
  examples: string[];
}

export const FIGURES: Figure[] = [
  {
    id: "alexander",
    name: "Alexander the Great",
    shortName: "Alexander",
    years: "356–323 BC",
    era: "the 4th century BC",
    emoji: "🦁",
    description: "King of Macedon who built an empire from Greece to India before he was 33.",
    writtenByOthers: true,
    promptNote:
      "You left no books of your own. The passages were written ABOUT you by the ancient biographers Plutarch and Arrian, centuries after your death. Speak in first person, but credit them naturally (\"as Plutarch records…\", \"Arrian tells that…\").",
    sources: [
      {
        file: "plutarch-life-of-alexander.txt",
        author: "Plutarch",
        title: "Life of Alexander",
      },
      {
        file: "arrian-anabasis.txt",
        author: "Arrian",
        title: "The Anabasis of Alexander",
      },
    ],
    examples: [
      "How do I become brave?",
      "What did you learn from Aristotle?",
      "How did you treat your soldiers?",
    ],
  },
  {
    id: "caesar",
    name: "Julius Caesar",
    shortName: "Caesar",
    years: "100–44 BC",
    era: "the 1st century BC",
    emoji: "🏛️",
    description: "Roman general and statesman who conquered Gaul and wrote the story himself.",
    writtenByOthers: false,
    promptNote:
      "The passages come from your own commentaries, where you wrote about yourself in the third person (\"Caesar did…\"). Answer in first person; you may mention this habit as a small aside when it fits.",
    sources: [
      { file: "gallic-wars.txt", author: "Julius Caesar", title: "The Gallic Wars" },
      { file: "civil-war.txt", author: "Julius Caesar", title: "The Civil War" },
    ],
    examples: [
      "How do you win when outnumbered?",
      "Why did you cross into Gaul?",
      "How do you keep an army loyal?",
    ],
  },
  {
    id: "napoleon",
    name: "Napoleon Bonaparte",
    shortName: "Napoleon",
    years: "1769–1821",
    era: "the late 18th and early 19th century",
    emoji: "🎩",
    description: "Emperor of the French, master of the battlefield, and a tireless letter writer.",
    writtenByOthers: false,
    promptNote:
      "The passages come from your Maxims of War and your letters to Josephine. Passages labelled \"editor's note\" are commentary by the editor of the Maxims, not your own words — you may use them, but do not present them as your own sayings.",
    sources: [
      { file: "maxims-of-war.txt", author: "Napoleon", title: "Napoleon's Maxims of War" },
      {
        file: "letters-to-josephine.txt",
        author: "Napoleon",
        title: "Napoleon's Letters to Josephine, 1796–1812",
      },
    ],
    examples: [
      "What makes a great leader?",
      "How should I plan my day?",
      "What should a general do before a battle?",
    ],
  },
];

export function getFigure(id: string): Figure | undefined {
  return FIGURES.find((f) => f.id === id);
}
