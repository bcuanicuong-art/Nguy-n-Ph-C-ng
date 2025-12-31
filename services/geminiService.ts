
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

interface GenerativePart {
    inlineData: {
        data: string;
        mimeType: string;
    };
}

export async function* convertToLatexStream(fileParts: GenerativePart[]): AsyncGenerator<string> {
  const model = 'gemini-3-pro-preview';
  const prompt = `You are an expert in document analysis and LaTeX. Your task is to convert the content of the provided sequence of images, which represent the pages of a single document, into one complete and valid LaTeX document. Preserve the original structure, text, formatting, and especially all mathematical formulas as accurately as possible. Combine all pages into a single continuous LaTeX file. The output should be only the raw LaTeX code, without any explanations or markdown formatting like \`\`\`latex\`.`;

  try {
    const response = await ai.models.generateContentStream({
      model,
      contents: { parts: [ {text: prompt}, ...fileParts ] },
    });
    
    for await (const chunk of response) {
      if (chunk.text) {
        yield chunk.text;
      }
    }
  } catch (error) {
    console.error("Error in convertToLatexStream:", error);
    throw new Error("Failed to communicate with the Gemini API.");
  }
}

export async function* translateLatexToVietnameseStream(latexCode: string): AsyncGenerator<string> {
  const model = 'gemini-3-pro-preview';
  const prompt = `You are an expert translator specializing in technical and academic documents. Your task is to translate the following LaTeX code from English to Vietnamese.

  **Crucial Instructions:**
  1.  Translate ONLY the plain text content (prose, descriptions, titles, captions, etc.).
  2.  DO NOT translate, modify, or alter ANY LaTeX commands, environments, or mathematical formulas. This includes everything starting with a backslash (\\documentclass, \\usepackage, \\begin{...}, \\end{...}, \\cite, \\ref, etc.) and all content within mathematical delimiters like $...$, $$...$$, \\(...\\), \\[...\\], \\begin{equation}...\\end{equation}, \\begin{align}...\\end{align}, etc.
  3.  Preserve the original document structure and all LaTeX syntax perfectly.
  4.  **Crucially, ensure the LaTeX preamble includes \`\\usepackage[vietnamese]{babel}\`. Add this line right after the \`\\documentclass\` declaration if it is missing. This is mandatory for correct Vietnamese typesetting.**
  5.  The output must be only the raw, translated LaTeX code, without any explanations or markdown formatting.

  Here is the LaTeX code to translate:
  \n\n${latexCode}`;

  try {
    const response = await ai.models.generateContentStream({
      model,
      contents: { parts: [{ text: prompt }] },
    });
    
    for await (const chunk of response) {
        if (chunk.text) {
            yield chunk.text;
        }
    }
  } catch (error) {
    console.error("Error in translateLatexToVietnameseStream:", error);
    throw new Error("Failed to communicate with the Gemini API for translation.");
  }
}
