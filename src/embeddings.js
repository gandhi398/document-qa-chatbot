import { pipeline } from "@xenova/transformers";

// Runs locally (free, no API key). Downloads the model on first run (~25 MB).
// Claude has no embeddings API, so we use an open-source model here.
export const DIM = 384;
let extractor;

async function getExtractor() {
  if (!extractor) {
    extractor = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
  }
  return extractor;
}

export async function embed(text) {
  const ex = await getExtractor();
  const out = await ex(text, { pooling: "mean", normalize: true });
  return Array.from(out.data);
}

export async function embedMany(texts) {
  const vectors = [];
  for (const t of texts) vectors.push(await embed(t));
  return vectors;
}
