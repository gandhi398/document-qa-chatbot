import faiss from "faiss-node";
import fs from "fs";
import path from "path";
import { DIM } from "./embeddings.js";

const { IndexFlatIP } = faiss; // inner product == cosine similarity (vectors are normalized)
const DATA_DIR = path.resolve("data");
const INDEX_FILE = path.join(DATA_DIR, "faiss.index");
const META_FILE = path.join(DATA_DIR, "meta.json");

let index = new IndexFlatIP(DIM);
let meta = []; // meta[i] describes vector i: { text, page, source }

export function load() {
  if (fs.existsSync(INDEX_FILE) && fs.existsSync(META_FILE)) {
    index = IndexFlatIP.read(INDEX_FILE);
    meta = JSON.parse(fs.readFileSync(META_FILE, "utf-8"));
  }
}

function save() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  index.write(INDEX_FILE);
  fs.writeFileSync(META_FILE, JSON.stringify(meta));
}

export function addChunks(chunks, vectors) {
  index.add(vectors.flat());
  meta.push(...chunks);
  save();
}

export function search(queryVec, k = 4, source = null) {
  const total = index.ntotal();
  if (total === 0) return [];
  // With a source filter, search everything, then keep only that document
  const { distances, labels } = index.search(queryVec, source ? total : Math.min(k, total));
  const results = labels
    .map((id, i) => (id >= 0 ? { ...meta[id], score: distances[i] } : null))
    .filter(Boolean);
  return (source ? results.filter((r) => r.source === source) : results).slice(0, k);
}
export function listDocuments() {
  const counts = {};
  for (const m of meta) counts[m.source] = (counts[m.source] || 0) + 1;
  return Object.entries(counts).map(([name, chunks]) => ({ name, chunks }));
}

export function reset() {
  index = new IndexFlatIP(DIM);
  meta = [];
  save();
}
