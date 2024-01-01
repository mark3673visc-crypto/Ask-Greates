// The only file that talks to the LLM provider. Server-side only.
// To switch providers, rewrite `generate` and keep its signature.
import Groq from "groq-sdk";

// Model names: https://console.groq.com/docs/models
// Groq no longer serves Llama chat models to this key, so this uses the open-weight
// GPT-OSS model instead. If you hit rate limits, try the smaller "openai/gpt-oss-20b".
const MODEL = "openai/gpt-oss-120b";

export class LlmError extends Error {
  kind: "missing_key" | "rate_limit" | "auth" | "other";

  constructor(kind: LlmError["kind"], message: string) {
    super(message);
    this.kind = kind;
  }
}

export async function generate(system: string, user: string): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new LlmError("missing_key", "GROQ_API_KEY is not set");

  const client = new Groq({ apiKey, maxRetries: 1, timeout: 30_000 });

  try {
    const completion = await client.chat.completions.create({
      model: MODEL,
      temperature: 0.5,
      // This model thinks before answering; the thinking counts toward the limit.
      reasoning_effort: "low",
      max_completion_tokens: 1200,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    });
    const answer = completion.choices[0]?.message?.content?.trim();
    if (!answer) throw new LlmError("other", "The model returned an empty answer");
    return answer;
  } catch (err) {
    if (err instanceof LlmError) throw err;
    if (err instanceof Groq.APIError) {
      if (err.status === 429) throw new LlmError("rate_limit", "Rate limited by Groq");
      if (err.status === 401 || err.status === 403) throw new LlmError("auth", "Groq rejected the API key");
    }
    throw new LlmError("other", err instanceof Error ? err.message : "Unknown LLM error");
  }
}
