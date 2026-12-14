import { GoogleGenAI } from "@google/genai";

export const DIM = 768;
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = process.env.GEMINI_EMBED_MODEL || "gemini-embedding-001";

// Reduced-size vectors must be normalized for cosine similarity
function normalize(v) {
  const n = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
  return v.map((x) => x / n);
}

async function embedBatch(texts, taskType) {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await ai.models.embedContent({
        model: MODEL,
        contents: texts,
        config: { outputDimensionality: DIM, taskType },
      });
      return res.embeddings.map((e) => normalize(e.values));
    } catch (e) {
      if (attempt === 3) throw e;
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
    }
  }
}

export async function embed(text) {
  return (await embedBatch([text], "RETRIEVAL_QUERY"))[0];
}

export async function embedMany(texts) {
  const out = [];
  for (let i = 0; i < texts.length; i += 50) {
    out.push(...(await embedBatch(texts.slice(i, i + 50), "RETRIEVAL_DOCUMENT")));
  }
  return out;
}