// Terminal test: node src/cli.js ./file.pdf "your question"
import "dotenv/config";
import fs from "fs";
import path from "path";
import { ingest, ask } from "./rag.js";
import * as store from "./vectorStore.js";

store.load();
const [file, question] = process.argv.slice(2);
if (file && file !== "-") {
  const n = await ingest(fs.readFileSync(file), path.basename(file));
  console.log(`Ingested ${n} chunks`);
}
if (question) {
  const { answer, sources } = await ask(question);
  console.log("\nAnswer:\n" + answer + "\n\nSources:");
  sources.forEach((s) => console.log(`[${s.n}] ${s.source} p.${s.page}`));
}
