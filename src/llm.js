import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const SYSTEM = `You are a helpful document assistant. Answer using ONLY the provided excerpts.
Rules:
- Start with a clear 1-2 sentence answer.
- If the topic has several parts, add a short bulleted list. Use **bold** for key terms.
- Keep the answer under 150 words unless the user asks for more detail.
- Cite excerpts like [1], [2], only for excerpts you actually used.
- If the answer is not in the excerpts, say "I don't know based on the uploaded documents."
- Never say "provided documents" or "context" in your answer.`;

export async function answerQuestion(question, chunks, history = []) {
  const context = chunks
    .map((c, i) => `[${i + 1}] (${c.source}, page ${c.page})\n${c.text}`)
    .join("\n\n---\n\n");

  // Gemini uses "model" instead of "assistant"
  const contents = [
    ...history.slice(-6).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    {
      role: "user",
      parts: [{ text: `Context:\n${context}\n\nQuestion: ${question}` }],
    },
  ];

  const res = await ai.models.generateContent({
    model: MODEL,
    contents,
    config: { systemInstruction: SYSTEM, maxOutputTokens: 1000 },
  });
  return res.text;
}