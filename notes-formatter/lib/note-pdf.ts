import type { FormattedNotes } from "./notes";
import { pdfCredit } from "./pdf-credit";

const needsUnicode = /[^\u0009\u000a\u000d\u0020-\u007e\u00a0-\u00ff\u2013\u2014\u2018-\u201d\u2022\u2026\u20ac]/u;
const pixelsPerMm = 8;

export async function makeNotePdf(notes: FormattedNotes, pretty: boolean, compress: boolean) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4", compress, putOnlyUsedFonts: true });
  const palette = [
    { fill: "#f7f2fc", border: "#e6dbf6" },
    { fill: "#edf8f5", border: "#d7ebe4" },
    { fill: "#fff7ec", border: "#f1e4cd" },
  ];
  const pageBottom = 279;
  let y = 20;
  type Line = { text: string; size: number; bold: boolean; height: number; indent: number; unicode: boolean; width: number };
  let canvas: HTMLCanvasElement | undefined;
  const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });

  function textCanvas(size: number, bold: boolean, width: number, height: number) {
    canvas ??= document.createElement("canvas");
    canvas.width = Math.ceil(width * pixelsPerMm);
    canvas.height = Math.ceil(height * pixelsPerMm);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser could not render the document text.");
    context.font = `${bold ? "bold " : ""}${size * 25.4 / 72 * pixelsPerMm}px Arial, sans-serif`;
    return { canvas, context };
  }

  function wrapUnicode(text: string, size: number, bold: boolean, width: number) {
    const { context } = textCanvas(size, bold, width, size);
    const lines: string[] = [];
    const fits = (value: string) => context.measureText(value).width <= width * pixelsPerMm - 4;
    for (const paragraph of text.split(/\r?\n/)) {
      let line = "";
      for (const word of paragraph.trim().split(/\s+/u)) {
        const next = line ? `${line} ${word}` : word;
        if (fits(next)) { line = next; continue; }
        if (line) lines.push(line);
        line = "";
        for (const { segment } of graphemes.segment(word)) {
          if (line && !fits(line + segment)) { lines.push(line); line = ""; }
          line += segment;
        }
      }
      lines.push(line);
    }
    return lines;
  }

  function wrap(text: string, size: number, bold: boolean, width: number, indent = 0): Line[] {
    const unicode = needsUnicode.test(text);
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size);
    const available = width - indent;
    const lines: string[] = unicode ? wrapUnicode(text, size, bold, available) : pdf.splitTextToSize(text, available);
    return lines.map((text, index) => ({ text, size, bold, indent, unicode, width: available,
      height: size * (unicode ? 0.60 : 0.48) + (index === lines.length - 1 ? 2 : 0) }));
  }

  function draw(lines: Line[], color?: (typeof palette)[number]) {
    const padding = color ? 5 : 0;
    let start = 0;
    while (start < lines.length) {
      const firstHeight = lines[start].height + (start === 0 ? lines[start + 1]?.height ?? 0 : 0);
      if (y + 2 * padding + firstHeight > pageBottom) { pdf.addPage(); y = 20; }
      let end = start;
      let height = 2 * padding;
      while (end < lines.length && y + height + lines[end].height <= pageBottom) {
        height += lines[end].height;
        end += 1;
      }
      if (color) {
        pdf.setFillColor(color.fill);
        pdf.setDrawColor(color.border);
        pdf.roundedRect(18, y, 174, height, 2, 2, "FD");
      }
      y += padding;
      for (const line of lines.slice(start, end)) {
        pdf.setFont("helvetica", line.bold ? "bold" : "normal");
        pdf.setFontSize(line.size);
        const ink = pretty && line.bold ? "#4d337f" : "#242033";
        const x = 18 + padding + line.indent;
        if (line.unicode && line.text) {
          // Let the browser shape scripts and use system fallback fonts for each glyph.
          const height = line.size * 0.60;
          const { canvas, context } = textCanvas(line.size, line.bold, line.width, height);
          context.fillStyle = color?.fill ?? "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
          const firstLetter = line.text.match(/\p{L}/u)?.[0] ?? "";
          const rtl = /[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(firstLetter);
          context.direction = rtl ? "rtl" : "ltr";
          context.textAlign = rtl ? "right" : "left";
          context.textBaseline = "middle";
          context.fillStyle = ink;
          context.fillText(line.text, rtl ? canvas.width - 2 : 2, canvas.height / 2);
          const image = compress ? canvas.toDataURL("image/jpeg", 0.88) : canvas.toDataURL("image/png");
          pdf.addImage(image, compress ? "JPEG" : "PNG", x, y, line.width, height);
        } else {
          pdf.setTextColor(ink);
          pdf.text(line.text, x, y + line.size * 0.36);
        }
        y += line.height;
      }
      y += padding + 3;
      start = end;
    }
  }

  // Both download variants share these layout calls. Compression only changes PDF stream encoding.
  draw(wrap(notes.title, 22, true, 174));
  const width = pretty ? 164 : 174;
  notes.sections.forEach((section, index) => {
    const mixed = section.paragraphs.length > 0 && section.bullets.length > 0;
    const lines = [
      ...wrap(section.heading, 15, true, width),
      ...(pretty && mixed ? wrap("Overview", 11, true, width) : []),
      ...section.paragraphs.flatMap((paragraph) => wrap(paragraph, 11, false, width)),
      ...(pretty && section.bullets.length ? wrap("Key points", 11, true, width) : []),
      ...section.bullets.flatMap((bullet) => wrap(`• ${bullet}`, 11, false, width, 3)),
    ];
    draw(lines, pretty ? palette[index % palette.length] : undefined);
  });
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(8);
  pdf.setTextColor("#534583");
  pdf.text(pdfCredit.text, pdfCredit.x, pdfCredit.baseline);
  const { left, top, width: linkWidth, height } = pdfCredit.hitbox;
  pdf.link(left, top, linkWidth, height, { url: pdfCredit.url });
  return pdf.output("blob");
}
