import "dotenv/config";
import express from "express";
import multer from "multer";
import { ingest, ask } from "./rag.js";
import * as store from "./vectorStore.js";

store.load();

const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

app.use(express.json());
app.use(express.static("public"));

app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "No file uploaded" });
    const name = req.file.originalname;
    // Skip files already in the library so they aren't stored twice
    if (store.listDocuments().some((d) => d.name === name)) {
      return res.json({ file: name, existing: true });
    }
    const chunks = await ingest(req.file.buffer, name);
    res.json({ file: name, chunks });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.post("/ask", async (req, res) => {
  try {
    const { question, history, source } = req.body;
    if (!question) return res.status(400).json({ error: "Question is required" });
    res.json(await ask(question, history, source));
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.get("/docs", (req, res) => res.json(store.listDocuments()));

app.post("/reset", (req, res) => {
  store.reset();
  res.json({ ok: true });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Running at http://localhost:${port}`));
