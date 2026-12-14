// Splits text into overlapping chunks, preferring to cut at whitespace.
export function splitText(text, size = 800, overlap = 150) {
  const clean = text.replace(/\s+/g, " ").trim();
  const chunks = [];
  let start = 0;
  while (start < clean.length) {
    let end = Math.min(start + size, clean.length);
    if (end < clean.length) {
      const lastSpace = clean.lastIndexOf(" ", end);
      if (lastSpace > start + size / 2) end = lastSpace;
    }
    const piece = clean.slice(start, end).trim();
    if (piece.length > 30) chunks.push(piece);
    if (end >= clean.length) break;
    start = end - overlap;
  }
  return chunks;
}

// pages: [{ page, text }] -> [{ text, page, source }]
export function chunkPages(pages, source) {
  const out = [];
  for (const p of pages) {
    for (const text of splitText(p.text)) {
      out.push({ text, page: p.page, source });
    }
  }
  return out;
}
