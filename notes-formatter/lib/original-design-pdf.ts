export async function applyOriginalDesign(source: Blob, notes: Blob) {
  const { PDFDocument, rgb } = await import("pdf-lib");
  const original = await PDFDocument.load(await source.arrayBuffer(), { updateMetadata: false });
  const formatted = await PDFDocument.load(await notes.arrayBuffer(), { updateMetadata: false });
  const output = await PDFDocument.create();
  const sourcePages = original.getPages();
  if (!sourcePages.length) throw new Error("The original PDF has no pages.");

  const backgrounds = await output.embedPages(sourcePages.slice(0, formatted.getPageCount()));
  const notePages = await output.embedPages(formatted.getPages());
  for (const [index, content] of notePages.entries()) {
    const background = backgrounds[Math.min(index, backgrounds.length - 1)];
    const page = output.addPage([background.width, background.height]);
    const { width, height } = page.getSize();
    const scale = Math.min(width * 0.92 / content.width, height * 0.88 / content.height);
    const panelWidth = content.width * scale;
    const panelHeight = content.height * scale;
    const x = (width - panelWidth) / 2;
    const y = (height - panelHeight) / 2;
    page.drawPage(background);
    page.drawRectangle({ x, y, width: panelWidth, height: panelHeight, color: rgb(1, 1, 1) });
    page.drawPage(content, { x, y, width: panelWidth, height: panelHeight });
  }
  return new Blob([new Uint8Array(await output.save())], { type: "application/pdf" });
}
