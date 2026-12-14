# Document Q&A Chatbot

A RAG (Retrieval-Augmented Generation) chatbot that answers questions only from the documents you upload. Built with Node.js, FAISS and Google Gemini.

![Screenshot](docs/screenshot.png)

## Features
- Upload PDF, DOCX or TXT files (drag and drop supported)
- Pick which document to ask about, and switch between uploaded files
- Answers come only from the selected document, with the page numbers used
- Says "I don't know" when the answer isn't in the document

## How it works
1. **Ingestion:** the file's text is extracted page by page, split into overlapping chunks, and each chunk is converted into an embedding (vector) with a local model.
2. **Storage:** the vectors and their text are stored in a FAISS index on disk.
3. **Query:** the question is embedded, the most similar chunks from the selected document are retrieved, and Gemini writes an answer using only those chunks.

## Tech stack
Node.js, Express, FAISS (`faiss-node`), Transformers.js (`all-MiniLM-L6-v2` embeddings), Google Gemini API, React.

## Getting started
1. Install Node.js 18 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and add your Gemini API key from Google AI Studio.
4. Run `npm start` and open http://localhost:3000.

## Project structure
- `src/extract.js`: reads PDF, DOCX and TXT files
- `src/chunker.js`: splits text into overlapping chunks
- `src/embeddings.js`: local embeddings
- `src/vectorStore.js`: FAISS index and metadata
- `src/llm.js`: Gemini call with a "context only" prompt
- `src/rag.js`: ingest and ask pipeline
- `src/server.js`: Express API
- `public/index.html`: chat interface

## Limitations and ideas
- Scanned PDFs need OCR first
- No per-file delete yet
- Possible next steps: streaming answers, hosted vector database (Pinecone), user accounts