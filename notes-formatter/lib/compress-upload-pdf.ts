import { decodePDFRawStream, PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFRef, type PDFObject } from "pdf-lib";

export const maxCompressionInputBytes = 100 * 1024 * 1024;
const rounds = [
  { quality: 0.65, scale: 0.8 },
  { quality: 0.43, scale: 0.52 },
  { quality: 0.22, scale: 0.32 },
];
export type CompressionProgress = { round: number; ratio: number; bestBytes: number; targetBytes: number };

const imagePixelLimit = 16_000_000;
const maxDecodedStreamBytes = 16 * 1024 * 1024;

function pruneUnusedObjects(pdf: PDFDocument) {
  const pending: (PDFObject | undefined)[] = Object.values(pdf.context.trailerInfo);
  const visited = new Set<PDFObject>();
  while (pending.length) {
    const object = pending.pop();
    if (!object || visited.has(object)) continue;
    visited.add(object);
    if (object instanceof PDFRef) pending.push(pdf.context.lookup(object));
    else if (object instanceof PDFRawStream) pending.push(object.dict);
    else if (object instanceof PDFDict) for (const [, value] of object.entries()) pending.push(value);
    else if (object instanceof PDFArray) for (let i = 0; i < object.size(); i++) pending.push(object.get(i));
  }
  for (const [ref] of pdf.context.enumerateIndirectObjects()) {
    if (!visited.has(ref)) pdf.context.delete(ref);
  }
}

async function recompressStreams(pdf: PDFDocument, signal: AbortSignal) {
  if (typeof CompressionStream === "undefined") return;
  const filter = PDFName.of("Filter");
  const length = PDFName.of("Length");
  for (const [ref, object] of pdf.context.enumerateIndirectObjects()) {
    signal.throwIfAborted();
    if (!(object instanceof PDFRawStream) || object.getContentsSize() < 1024 ||
        object.dict.get(filter)?.toString() !== "/FlateDecode") continue;
    try {
      // Re-encode stream bytes without changing vector operators, pixels, or predictor settings.
      const decoded = decodePDFRawStream(object).getBytes(maxDecodedStreamBytes + 1);
      if (decoded.length > maxDecodedStreamBytes) continue;
      const compressed = new Blob([new Uint8Array(decoded)]).stream().pipeThrough(new CompressionStream("deflate"), { signal });
      const bytes = new Uint8Array(await new Response(compressed).arrayBuffer());
      if (bytes.length >= object.getContentsSize()) continue;
      const dict = object.dict.clone();
      dict.set(length, PDFNumber.of(bytes.length));
      pdf.context.assign(ref, PDFRawStream.of(dict, bytes));
    } catch {
      signal.throwIfAborted();
      // Leave unreadable streams untouched.
    }
  }
}

function paeth(left: number, above: number, diagonal: number) {
  const p = left + above - diagonal;
  const a = Math.abs(p - left), b = Math.abs(p - above), c = Math.abs(p - diagonal);
  return a <= b && a <= c ? left : b <= c ? above : diagonal;
}

function decodePixels(object: PDFRawStream, width: number, height: number, channels: number) {
  const parameters = object.dict.lookupMaybe(PDFName.of("DecodeParms"), PDFDict);
  const parameter = (name: string, fallback: number) => parameters?.lookupMaybe(PDFName.of(name), PDFNumber)?.asNumber() ?? fallback;
  const predictor = parameter("Predictor", 1);
  if (predictor !== 1 && (predictor < 10 || predictor > 15 || parameter("Colors", 1) !== channels ||
    parameter("Columns", 1) !== width || parameter("BitsPerComponent", 8) !== 8)) return null;
  const rowSize = width * channels;
  const encodedRow = rowSize + Number(predictor !== 1);
  const length = encodedRow * height;
  const decoded = decodePDFRawStream(object).getBytes(length + 1);
  if (decoded.length !== length) return null;
  const pixels = new Uint8Array(rowSize * height);
  for (let row = 0; row < height; row += 1) {
    const filter = predictor === 1 ? 0 : decoded[row * encodedRow];
    if (filter > 4) return null;
    for (let column = 0; column < rowSize; column += 1) {
      const at = row * rowSize + column;
      const left = column >= channels ? pixels[at - channels] : 0;
      const above = row ? pixels[at - rowSize] : 0;
      const diagonal = row && column >= channels ? pixels[at - rowSize - channels] : 0;
      const offsets = filter === 1 ? left : filter === 2 ? above : filter === 3 ? (left + above) >> 1 : filter === 4 ? paeth(left, above, diagonal) : 0;
      pixels[at] = decoded[row * encodedRow + Number(predictor !== 1) + column] + offsets;
    }
  }
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let pixel = 0; pixel < width * height; pixel += 1) {
    const source = pixel * channels;
    rgba[pixel * 4] = pixels[source];
    rgba[pixel * 4 + 1] = pixels[source + (channels === 3 ? 1 : 0)];
    rgba[pixel * 4 + 2] = pixels[source + (channels === 3 ? 2 : 0)];
    rgba[pixel * 4 + 3] = 255;
  }
  return new ImageData(rgba, width, height);
}

async function smallerJpeg(object: PDFRawStream, jpeg: boolean, channels: number, quality: number, scale: number) {
  const bytes = object.getContents();
  const width = object.dict.lookupMaybe(PDFName.of("Width"), PDFNumber)?.asNumber() ?? 0;
  const height = object.dict.lookupMaybe(PDFName.of("Height"), PDFNumber)?.asNumber() ?? 0;
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1 ||
      width * height > (jpeg ? 64_000_000 : imagePixelLimit)) return null;
  const pixels = jpeg ? null : decodePixels(object, width, height, channels);
  if (!jpeg && !pixels) return null;
  const boundedScale = Math.min(scale, Math.sqrt(imagePixelLimit / (width * height)));
  const resizeWidth = Math.max(1, Math.floor(width * boundedScale));
  const resizeHeight = Math.max(1, Math.floor(height * boundedScale));
  const bitmap = await createImageBitmap(pixels ?? new Blob([new Uint8Array(bytes)], { type: "image/jpeg" }), {
    resizeWidth, resizeHeight, resizeQuality: "high", imageOrientation: "none",
  });
  const canvas = document.createElement("canvas");
  try {
    if (bitmap.width * bitmap.height > imagePixelLimit) return null;
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    return blob && blob.type === "image/jpeg" && blob.size < bytes.length
      ? { bytes: new Uint8Array(await blob.arrayBuffer()), width: canvas.width, height: canvas.height } : null;
  } finally {
    bitmap.close();
    canvas.width = 0;
    canvas.height = 0;
  }
}

export async function compressUploadPdf(file: File, target: number, signal: AbortSignal, onProgress?: (progress: CompressionProgress) => void) {
  if (file.size > maxCompressionInputBytes) throw new Error("This PDF is over the 100 MB browser compression limit.");
  const pdf = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
  signal.throwIfAborted();
  if (pdf.context.enumerateIndirectObjects().some(([, object]) =>
    object instanceof PDFDict && object.has(PDFName.of("ByteRange")))) {
    throw new Error("This PDF is digitally signed. Compress an unsigned copy to preserve the signature on the original.");
  }
  onProgress?.({ round: 1, ratio: 0, bestBytes: file.size, targetBytes: target });
  pruneUnusedObjects(pdf);
  await recompressStreams(pdf, signal);
  const images = pdf.context.enumerateIndirectObjects().flatMap(([ref, object]) => {
    if (!(object instanceof PDFRawStream)) return [];
    const { dict } = object;
    const name = (key: string) => dict.get(PDFName.of(key))?.toString();
    // Preserve special colour spaces, decoding rules and image masks.
    const specialDecoding = ["Mask", "SMask", "Decode", "ImageMask"].some((key) => dict.has(PDFName.of(key)));
    const jpeg = name("Filter") === "/DCTDecode";
    const flate = name("Filter") === "/FlateDecode";
    const colorSpace = dict.lookup(PDFName.of("ColorSpace"));
    const profile = jpeg && colorSpace instanceof PDFArray && colorSpace.size() === 2 &&
      colorSpace.get(0)?.toString() === "/ICCBased" ? pdf.context.lookup(colorSpace.get(1)) : undefined;
    const hasRgbProfile = profile instanceof PDFRawStream &&
      profile.dict.get(PDFName.of("N"))?.toString() === "3";
    const channels = name("ColorSpace") === "/DeviceRGB" || hasRgbProfile ? 3 : name("ColorSpace") === "/DeviceGray" ? 1 : 0;
    if (name("Subtype") !== "/Image" || (!jpeg && !flate) || !channels ||
        name("BitsPerComponent") !== "8" || specialDecoding || (jpeg && dict.has(PDFName.of("DecodeParms")))) return [];
    return [{ ref, object, jpeg, channels, hasRgbProfile }];
  });

  let best = await pdf.save({ useObjectStreams: true });
  if (best.length <= target || !images.length) {
    onProgress?.({ round: 1, ratio: 1, bestBytes: Math.min(file.size, best.length), targetBytes: target });
  }
  for (const [index, { quality, scale }] of rounds.entries()) {
    if (best.length <= target || !images.length) break;
    const adaptiveScale = index === 2 ? Math.min(scale, Math.max(0.09, scale * Math.sqrt(target / best.length))) : scale;
    const report = (ratio: number) => onProgress?.({ round: index + 1, ratio, bestBytes: Math.min(file.size, best.length), targetBytes: target });
    report(0);
    for (const [imageIndex, { ref, object, jpeg, channels, hasRgbProfile }] of images.entries()) {
      signal.throwIfAborted();
      const image = await smallerJpeg(object, jpeg, channels, quality, adaptiveScale).catch(() => null);
      if (image) {
        const dict = object.dict.clone();
        dict.set(PDFName.of("Length"), PDFNumber.of(image.bytes.length));
        dict.set(PDFName.of("Width"), PDFNumber.of(image.width));
        dict.set(PDFName.of("Height"), PDFNumber.of(image.height));
        dict.set(PDFName.of("Filter"), PDFName.of("DCTDecode"));
        if (!hasRgbProfile) dict.set(PDFName.of("ColorSpace"), PDFName.of("DeviceRGB"));
        dict.delete(PDFName.of("DecodeParms"));
        pdf.context.assign(ref, PDFRawStream.of(dict, image.bytes));
      }
      report((imageIndex + 1) / (images.length + 1));
    }
    const candidate = await pdf.save({ useObjectStreams: true });
    if (candidate.length < best.length) best = candidate;
    report(1);
    // Keep the measured result visible before advancing to the next round.
    if (onProgress) await new Promise<void>((resolve) => setTimeout(resolve, 650));
    signal.throwIfAborted();
  }
  signal.throwIfAborted();
  return best.length < file.size
    ? new File([new Uint8Array(best)], file.name.replace(/\.pdf$/i, "-compressed.pdf"), { type: "application/pdf" })
    : file;
}
