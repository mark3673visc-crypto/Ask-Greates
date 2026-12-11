export interface Chunk {
  id: string;
  figure: string;
  author: string;
  book: string;
  section: string;
  text: string;
}

export interface Passage {
  id: string;
  author: string;
  book: string;
  section: string;
  text: string;
  score: number;
}

export interface AskResponse {
  answer: string;
  passages: Passage[];
  /** Stemmed search words, used to highlight matches in the proof panel. */
  terms: string[];
}

export interface AskError {
  error: string;
}
