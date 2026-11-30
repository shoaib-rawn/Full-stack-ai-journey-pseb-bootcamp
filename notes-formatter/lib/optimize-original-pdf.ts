export async function optimizeOriginalPdf(file: Blob) {
  const { PDFDocument, PDFRawStream, PDFName, PDFDict } = await import("pdf-lib");
  const pdf = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
  const filter = PDFName.of("Filter");
  const length = PDFName.of("Length");
  const decodeParms = PDFName.of("DecodeParms");

  // Preserve signed files byte for byte. Rewriting their byte ranges invalidates signatures.
  const objects = pdf.context.enumerateIndirectObjects();
  if (objects.some(([, object]) => object instanceof PDFDict && object.has(PDFName.of("ByteRange")))) return file;

  for (const [ref, stream] of objects) {
    if (!(stream instanceof PDFRawStream) || stream.dict.has(filter) || stream.dict.has(decodeParms)) continue;
    const encoded = pdf.context.flateStream(stream.getContents());
    if (encoded.getContentsSize() >= stream.getContentsSize()) continue;
    const dict = stream.dict.clone();
    dict.set(filter, PDFName.of("FlateDecode"));
    dict.delete(length);
    pdf.context.assign(ref, PDFRawStream.of(dict, encoded.getContents()));
  }

  const output = await pdf.save({ useObjectStreams: true, updateFieldAppearances: false });
  return output.byteLength < file.size
    ? new Blob([new Uint8Array(output)], { type: "application/pdf" })
    : file;
}
