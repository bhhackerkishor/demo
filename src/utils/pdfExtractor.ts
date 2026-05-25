// @ts-ignore
import pdfParse from "pdf-parse/lib/pdf-parse";
import fs from "fs";
import path from "path";
import os from "os";

export interface ExtractedDoc {
  text: string;
  pagesCount: number;
}

/**
 * OCR fallback for scanned PDFs/images
 */
async function performOCR(buffer: Buffer): Promise<string> {
  try {
    console.log("🧠 OCR fallback triggered...");

    const tesseract = await import("node-tesseract-ocr");

    const tempFilePath = path.join(
      os.tmpdir(),
      `ocr-${Date.now()}.png`
    );

    fs.writeFileSync(tempFilePath, buffer);

    const text = await tesseract.default.recognize(
      tempFilePath,
      {
        lang: "eng",
        oem: 1,
        psm: 3,
      }
    );

    fs.unlinkSync(tempFilePath);

    return text || "";
  } catch (error) {
    console.error("OCR extraction failed:", error);
    return "";
  }
}
/**
 * Extract raw text content from PDF/TXT
 */
export async function extractTextFromBuffer(
  buffer: Buffer,
  fileType: string
): Promise<ExtractedDoc> {
  // =========================
  // PDF FILE
  // =========================
  if (
    fileType.includes("pdf") ||
    fileType === "application/pdf"
  ) {
    try {
      console.log("📘 Parsing PDF document...");

      const data = await pdfParse(buffer);

      let extractedText = data.text || "";

      console.log(
        `📄 Extracted text length: ${extractedText.length}`
      );

      // OCR fallback for scanned PDFs
      if (extractedText.trim().length < 50) {
        console.log(
          "⚠️ Very low extracted text detected. Switching to OCR..."
        );

        extractedText = await performOCR(buffer);
      }

      return {
        text: extractedText.trim(),
        pagesCount: data.numpages || 1,
      };
    } catch (error) {
      console.error("PDF extraction failed:", error);

      return {
        text: "",
        pagesCount: 0,
      };
    }
  }

  // =========================
  // TXT FILE
  // =========================
  try {
    const textContent = buffer.toString("utf-8");

    return {
      text: textContent,
      pagesCount: 1,
    };
  } catch (error) {
    console.error("TXT extraction failed:", error);

    return {
      text: "",
      pagesCount: 0,
    };
  }
}

/**
 * Advanced semantic chunking
 */
export function chunkText(
  text: string,
  chunkSize: number = 1000,
  overlap: number = 200
): string[] {
  const normalizedText = text
    .replace(/\s+/g, " ")
    .replace(/\n/g, " ")
    .trim();

  const chunks: string[] = [];

  if (!normalizedText) return [];

  if (normalizedText.length <= chunkSize) {
    return [normalizedText];
  }

  let index = 0;

  while (index < normalizedText.length) {
    const start = index;

    const end = Math.min(
      start + chunkSize,
      normalizedText.length
    );

    let chunk = normalizedText.substring(start, end);

    // Better sentence boundary detection
    if (end < normalizedText.length) {
      const sentenceBreaks = [
        chunk.lastIndexOf(". "),
        chunk.lastIndexOf("? "),
        chunk.lastIndexOf("! "),
        chunk.lastIndexOf("\n"),
      ];

      const bestBreak = Math.max(...sentenceBreaks);

      if (bestBreak > chunkSize * 0.6) {
        chunk = chunk.substring(0, bestBreak + 1);

        chunks.push(chunk.trim());

        index += bestBreak + 1 - overlap;

        continue;
      }
    }

    chunks.push(chunk.trim());

    index += chunkSize - overlap;
  }

  // Remove tiny/noisy chunks
  return chunks.filter((c) => c.length > 50);
}