import { pdfCredit } from "./pdf-credit";

export async function applyOriginalDesign(source: Blob, notes: Blob) {
  const { PDFDocument, PDFString, degrees, rgb } = await import("pdf-lib");
  const original = await PDFDocument.load(await source.arrayBuffer(), { updateMetadata: false });
  const formatted = await PDFDocument.load(await notes.arrayBuffer(), { updateMetadata: false });
  const output = await PDFDocument.create();
  const sourcePages = original.getPages();
  if (!sourcePages.length) throw new Error("The original PDF has no pages.");

  const backgrounds = await Promise.all(sourcePages.slice(0, formatted.getPageCount()).map(async (page) => {
    const { x, y, width, height } = page.getCropBox();
    const rotation = ((page.getRotation().angle % 360) + 360) % 360;
    const image = page.node.Contents() ? await output.embedPage(page, {
      left: x, bottom: y, right: x + width, top: y + height,
    }) : null;
    return { image, width, height, rotation };
  }));
  const notePages = await output.embedPages(formatted.getPages());
  for (const [index, content] of notePages.entries()) {
    const background = backgrounds[Math.min(index, backgrounds.length - 1)];
    const { rotation, width: sourceWidth, height: sourceHeight } = background;
    const sideways = rotation === 90 || rotation === 270;
    const page = output.addPage(sideways ? [sourceHeight, sourceWidth] : [sourceWidth, sourceHeight]);
    const { width, height } = page.getSize();
    // Leave the original artwork visible around the notes, with extra space for header branding.
    const side = width * 0.11;
    const top = height * 0.18;
    const bottom = height * 0.12;
    const scale = Math.min((width - 2 * side) / content.width, (height - top - bottom) / content.height);
    const panelWidth = content.width * scale;
    const panelHeight = content.height * scale;
    const x = (width - panelWidth) / 2;
    const y = bottom + (height - top - bottom - panelHeight) / 2;
    if (background.image) page.drawPage(background.image, {
      x: rotation === 180 || rotation === 270 ? width : 0,
      y: rotation === 90 || rotation === 180 ? height : 0,
      rotate: degrees(-rotation),
    });
    page.drawRectangle({ x, y, width: panelWidth, height: panelHeight, color: rgb(1, 1, 1) });
    page.drawPage(content, { x, y, width: panelWidth, height: panelHeight });
    // Embedded pages carry artwork, so recreate the notes footer's link inside the inset panel.
    if (index === notePages.length - 1) {
      const { left, top, width: linkWidth, height: linkHeight } = pdfCredit.hitbox;
      const px = panelWidth / pdfCredit.pageWidth;
      const py = panelHeight / pdfCredit.pageHeight;
      const link = output.context.obj({
        Type: "Annot", Subtype: "Link", Border: [0, 0, 0],
        Rect: [x + left * px, y + panelHeight - (top + linkHeight) * py,
          x + (left + linkWidth) * px, y + panelHeight - top * py],
        A: { S: "URI", URI: PDFString.of(pdfCredit.url) },
      });
      page.node.addAnnot(output.context.register(link));
    }
  }
  return new Blob([new Uint8Array(await output.save())], { type: "application/pdf" });
}
