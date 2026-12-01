export const guideTopics = [
  { title: "Upload and preview", keywords: /upload|select|choose|preview|file|pdf|docx|txt|scan|ocr/i,
    intro: "Open a document and check its text before formatting.",
    steps: ["Choose a PDF, DOCX or TXT file. PDF and DOCX uploads have a 4 MB limit; TXT has a 10 MB limit.",
      "If a PDF is too large, choose Compress free. Once it fits, the source preview opens with the extracted text.",
      "Pages without selectable text are flagged. Image-only pages need OCR."] },
  { title: "Style and edit", keywords: /clean|study|revision|style|pretty|format|edit|undo|heading/i,
    intro: "Choose the style that fits how you want to use the notes.",
    steps: ["Choose Clean for organized notes, Study for explanations and examples, or Revision for a shorter recap. Then click Format with AI.",
      "Use Edit notes to change headings, paragraphs and bullets. Pretty adds colored sections and subheadings."] },
  { title: "Compress a large upload", keywords: /limit|large|oversiz|4\s*m|big|mb|size|compress/i,
    intro: "Oversized PDFs can be compressed in your browser.",
    steps: ["Choose the PDF and click Compress free. The progress bar shows the current round and smallest size reached.",
      "Preview opens when the compressed file is 4 MB or smaller. If it stays above the limit, try splitting the PDF or reducing its images."] },
  { title: "Download with or without styling", keywords: /download|export|original|skip|save.*pdf|compress/i,
    intro: "The download dialog lets you choose the file and whether to compress it.",
    steps: ["Choose Pretty notes for styled notes, Original design for notes over the source PDF design, or Original file for the uploaded document.",
      "Use Download document when the file is ready. Compress more is optional for smaller PDFs.",
      "Original DOCX and TXT files download in their existing format."] },
  { title: "Ask and learn", keywords: /ask|chat|robot|explain|topic|rag|citation|question/i,
    intro: "Use the robot to get help from the document or learn a topic.",
    steps: ["Ask this document answers from matching excerpts and shows page references where available.",
      "Explain this topic gives a definition, an example and a real-world scenario. A relevant document note is shown separately."] },
  { title: "Drafts and privacy", keywords: /draft|save|reload|privac|private|secure|password|key|gemini|data|server|login|log in|sign.?in|account|history|mehfooz|اکاؤنٹ|پاس ورڈ/i,
    intro: "Choose what to save and when to send text for AI.",
    steps: ["PDF and DOCX files go to the app server for extraction. TXT preview and upload compression run in your browser.",
      "Format with AI sends extracted text to Gemini. Document questions send the question and matching excerpts. Guide questions are handled on this page.",
      "Sign in to save named drafts and see your download history in My notes & history. The history lists filenames, dates and sizes. Local development also offers a browser-specific draft. Keep API keys and passwords out of chat."] },
] as const;

export function findGuideTopics(question: string) {
  const normalized = question.normalize("NFKC");
  const exact = guideTopics.find((topic) => topic.title.toLowerCase() === normalized.trim().toLowerCase());
  return exact ? [exact] : guideTopics.filter(({ keywords }) => keywords.test(normalized));
}
