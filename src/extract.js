import pdf from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";
import path from "path";
const origWarn = console.warn;
console.warn = (m, ...a) => { if (!String(m).includes("glyf")) origWarn(m, ...a); };
// Returns [{ page, text }]
export async function extractPages(buffer, filename) {
  const ext = path.extname(filename).toLowerCase();

  if (ext === ".pdf") {
    const pages = [];
    await pdf(buffer, {
      pagerender: async (page) => {
        const tc = await page.getTextContent();
        const text = tc.items.map((i) => i.str).join(" ");
        pages.push(text);
        return text;
      },
    });
    return pages.map((text, i) => ({ page: i + 1, text }));
  }

  if (ext === ".docx") {
    const { value } = await mammoth.extractRawText({ buffer });
    return [{ page: 1, text: value }];
  }

  if (ext === ".txt" || ext === ".md") {
    return [{ page: 1, text: buffer.toString("utf-8") }];
  }

  throw new Error(`Unsupported file type: ${ext}`);
}
