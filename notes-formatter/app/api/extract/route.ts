import mammoth from "mammoth";
import { getFileDetails, maxDocumentUploadBytes as maxUploadBytes, validateFile } from "../../../lib/files";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length"));
  if (length > maxUploadBytes + 16384) {
    return Response.json({ error: "PDF and DOCX uploads must be 4 MB or smaller." }, { status: 413 });
  }
  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return Response.json({ error: "Send one document as form data." }, { status: 400 });
  }
  if (!(file instanceof File)) {
    return Response.json({ error: "Choose a document first." }, { status: 400 });
  }
  if (file.size > maxUploadBytes) {
    return Response.json({ error: "PDF and DOCX uploads must be 4 MB or smaller." }, { status: 413 });
  }
  const details = getFileDetails(file);
  const error = validateFile(details);
  if (error || details.extension === "txt") {
    return Response.json({ error: error || "TXT is read directly in the browser." }, { status: 400 });
  }

  try {
    const data = Buffer.from(await file.arrayBuffer());
    let text: string;
    let unreadablePages: number[] = [];
    if (details.extension === "pdf") {
      if (!data.subarray(0, 1024).includes(Buffer.from("%PDF-"))) throw new Error("Invalid PDF");
      const { PDFParse } = await import("pdf-parse");
      const parser = new PDFParse({ data });
      try {
        const result = await parser.getText();
        unreadablePages = result.pages.filter(({ text }) => !text.trim()).map(({ num }) => num);
        text = result.pages.filter(({ text }) => text.trim()).map(({ num, text }) => `[Page ${num}]\n${text.trim()}`).join("\n\n");
      } finally {
        await parser.destroy();
      }
    } else {
      if (data.readUInt32LE(0) !== 0x04034b50) throw new Error("Invalid DOCX");
      text = (await mammoth.extractRawText({ buffer: data })).value;
    }
    if (!text.trim()) {
      return Response.json({ error: "No readable text found. Scanned pages need OCR." }, { status: 422 });
    }
    return Response.json({ text, unreadablePages });
  } catch (error) {
    if (error instanceof Error && /Setting up fake worker failed|Cannot find module|DOMMatrix is not defined/.test(error.message)) {
      console.error("Document extraction runtime dependency failed to load.");
      return Response.json({ error: "Document extraction is temporarily unavailable." }, { status: 503 });
    }
    return Response.json({ error: "Could not read this document. Check whether it is damaged or password-protected." }, { status: 422 });
  }
}
