import { extractPages } from "./extract.js";
import { chunkPages } from "./chunker.js";
import { embed, embedMany } from "./embeddings.js";
import * as store from "./vectorStore.js";
import { answerQuestion } from "./llm.js";

export async function ingest(buffer, filename) {
  const pages = await extractPages(buffer, filename);
  const chunks = chunkPages(pages, filename);
  if (!chunks.length) throw new Error("No text found in the document (scanned PDF?).");
  const vectors = await embedMany(chunks.map((c) => c.text));
  store.addChunks(chunks, vectors);
  return chunks.length;
}

export async function ask(question, history = [], source = null) {
  const qVec = await embed(question);
  const chunks = store.search(qVec, 5, source);
  if (!chunks.length) {
    return { answer: "No documents uploaded yet. Please upload one first.", sources: [] };
  }
  const answer = await answerQuestion(question, chunks, history);

  const cited = [...answer.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]));
  const sources = chunks
    .map((c, i) => ({
      n: i + 1,
      source: c.source,
      page: c.page,
      snippet: c.text.slice(0, 200) + "...",
    }))
    .filter((s) => cited.includes(s.n));

  return { answer, sources };
}