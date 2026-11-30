# Day 8 — PDF aur DOCX se Text Extraction

**Extraction kya hai?** PDF se text items aur DOCX se document text nikalna. `pdf-parse` page-wise result deta hai. Mammoth raw DOCX text deta hai. TXT browser mein `file.text()` se read hoti hai.

```ts
const result = await parser.getText();
const text = result.pages.map(({ num, text }) => `[Page ${num}]\n${text.trim()}`).join("\n\n");
```

**Page marker kyun?** Original source ke saath compare karna aasaan hota hai. Page marker future citations ki foundation hai.

**Scanned PDF kyun fail ho sakti hai?** Image-only page mein text layer missing hoti hai. Day 8 parser blank ya unreadable pages flag karta hai. OCR V2 mein planned hai. DOCX paragraphs plain text mein aate hain aur original styling preserve karna is extraction ka part nahi.

**Parser cleanup kyun?** PDF parser ko `finally` mein destroy karne se errors ke baad bhi uske resources release hote hain.
