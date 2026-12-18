import { decodePDFRawStream, PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFNumber, PDFRawStream, PDFRef, PDFString, type PDFObject } from "pdf-lib";

export const maxCompressionInputBytes = 100 * 1024 * 1024;
const rounds = [
  { quality: 0.65, scale: 0.8 },
  { quality: 0.43, scale: 0.52 },
  { quality: 0.22, scale: 0.32 },
];
export type CompressionProgress = {
  round: number;
  ratio: number;
  bestBytes: number;
  targetBytes: number;
  // Images the compressor may re-encode. 0 means only lossless steps can run.
  compressibleImages?: number;
};

const imagePixelLimit = 16_000_000;
// Smallest image scale the last round may use while it keeps trying to reach the target.
const minimumScale = 0.06;
const extraFinalPasses = 3;
const maxDecodedStreamBytes = 16 * 1024 * 1024;
// Streams smaller than this are not worth hashing for de-duplication.
const minimumDedupeBytes = 4096;

type ImageColor = {
  channels: number; // Components stored in the stream (1 for an indexed image).
  palette?: { bytes: Uint8Array; channels: number; highest: number };
  output?: PDFObject; // Colour space to keep for the JPEG; DeviceRGB when unset.
};

function lookupName(dict: PDFDict, key: string) {
  return dict.lookup(PDFName.of(key))?.toString();
}

function numberValue(dict: PDFDict | undefined, key: string) {
  const value = dict?.lookup(PDFName.of(key));
  return value instanceof PDFNumber ? value.asNumber() : undefined;
}

// Accepts /Filter as a name or a one-item array such as [/DCTDecode]. Filter chains return undefined.
function singleFilter(dict: PDFDict) {
  const value = dict.lookup(PDFName.of("Filter"));
  if (value instanceof PDFName) return value.toString();
  if (value instanceof PDFArray && value.size() === 1) return value.lookup(0)?.toString();
  return undefined;
}

// DecodeParms can be a dictionary or a one-item array that matches a one-item filter array.
function decodeParms(dict: PDFDict) {
  const value = dict.lookup(PDFName.of("DecodeParms"));
  const first = value instanceof PDFArray ? value.lookup(0) : value;
  return first instanceof PDFDict ? first : undefined;
}

function colorSpaceInfo(pdf: PDFDocument, value: PDFObject | undefined, jpeg: boolean, nested = false): ImageColor | null {
  const space = value instanceof PDFRef ? pdf.context.lookup(value) : value;
  if (space instanceof PDFName) {
    const name = space.toString();
    if (name === "/DeviceRGB") return { channels: 3 };
    if (name === "/DeviceGray") return { channels: 1 };
    // The browser decodes CMYK JPEGs itself; the result is written back as RGB.
    if (name === "/DeviceCMYK" && jpeg) return { channels: 4 };
    return null;
  }
  if (!(space instanceof PDFArray) || space.size() < 2) return null;
  const family = space.get(0)?.toString();
  if (family === "/ICCBased") {
    const profile = pdf.context.lookup(space.get(1));
    const components = profile instanceof PDFRawStream ? numberValue(profile.dict, "N") : undefined;
    // An RGB profile stays with the JPEG. Grey becomes RGB because the browser writes 3-channel JPEGs.
    if (components === 3) return { channels: 3, output: space };
    if (components === 1) return { channels: 1 };
    if (components === 4 && jpeg) return { channels: 4 };
    return null;
  }
  if (family === "/Indexed" && !jpeg && !nested && space.size() === 4) {
    const base = colorSpaceInfo(pdf, space.get(1), jpeg, true);
    const highest = space.lookupMaybe(2, PDFNumber)?.asNumber();
    if (!base || base.palette || highest === undefined || !Number.isInteger(highest) || highest < 0 || highest > 255) return null;
    const lookup = space.lookup(3);
    let bytes: Uint8Array | undefined;
    try {
      bytes = lookup instanceof PDFHexString || lookup instanceof PDFString ? lookup.asBytes()
        : lookup instanceof PDFRawStream ? decodePDFRawStream(lookup).decode() : undefined;
    } catch {
      return null;
    }
    if (!bytes || bytes.length < (highest + 1) * base.channels) return null;
    return { channels: 1, palette: { bytes, channels: base.channels, highest }, output: base.output };
  }
  return null;
}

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

// Merged PDFs often embed the same logo, background or font many times.
// Byte-identical streams with identical dictionaries are pointed at one copy; pruning removes the rest.
async function dedupeStreams(pdf: PDFDocument, signal: AbortSignal) {
  const canonical = new Map<string, PDFRef>();
  const replace = new Map<PDFRef, PDFRef>();

  for (const [ref, object] of pdf.context.enumerateIndirectObjects()) {
    signal.throwIfAborted();
    if (!(object instanceof PDFRawStream) || object.getContentsSize() < minimumDedupeBytes) continue;
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new Uint8Array(object.getContents())));
    const key = `${object.dict.toString()}:${Array.from(digest, (b) => b.toString(16).padStart(2, "0")).join("")}`;
    const first = canonical.get(key);
    if (first) replace.set(ref, first);
    else canonical.set(key, ref);
  }
  if (!replace.size) return;

  // Direct objects cannot form cycles, and references are visited as their own indirect objects.
  const visit = (value: PDFObject | undefined): void => {
    if (value instanceof PDFRawStream) return visit(value.dict);
    if (value instanceof PDFDict) {
      for (const [key, child] of value.entries()) {
        const target = child instanceof PDFRef ? replace.get(child) : undefined;
        if (target) value.set(key, target);
        else visit(child);
      }
    } else if (value instanceof PDFArray) {
      for (let i = 0; i < value.size(); i++) {
        const child = value.get(i);
        const target = child instanceof PDFRef ? replace.get(child) : undefined;
        if (target) value.set(i, target);
        else visit(child);
      }
    }
  };
  for (const [, object] of pdf.context.enumerateIndirectObjects()) visit(object);
}

async function recompressStreams(pdf: PDFDocument, signal: AbortSignal) {
  if (typeof CompressionStream === "undefined") return;
  const length = PDFName.of("Length");
  for (const [ref, object] of pdf.context.enumerateIndirectObjects()) {
    signal.throwIfAborted();
    if (!(object instanceof PDFRawStream) || object.getContentsSize() < 1024 ||
        singleFilter(object.dict) !== "/FlateDecode") continue;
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

function decodePixels(object: PDFRawStream, width: number, height: number, { channels, palette }: ImageColor) {
  const parameters = decodeParms(object.dict);
  const parameter = (name: string, fallback: number) => numberValue(parameters, name) ?? fallback;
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
  const colors = palette?.bytes ?? pixels;
  const colorChannels = palette?.channels ?? channels;
  for (let pixel = 0; pixel < width * height; pixel += 1) {
    const source = (palette ? Math.min(pixels[pixel], palette.highest) : pixel) * colorChannels;
    rgba[pixel * 4] = colors[source];
    rgba[pixel * 4 + 1] = colors[source + (colorChannels === 3 ? 1 : 0)];
    rgba[pixel * 4 + 2] = colors[source + (colorChannels === 3 ? 2 : 0)];
    rgba[pixel * 4 + 3] = 255;
  }
  return new ImageData(rgba, width, height);
}

async function smallerJpeg(object: PDFRawStream, jpeg: boolean, color: ImageColor, quality: number, scale: number) {
  const bytes = object.getContents();
  const width = numberValue(object.dict, "Width") ?? 0;
  const height = numberValue(object.dict, "Height") ?? 0;
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1 ||
      width * height > (jpeg ? 64_000_000 : imagePixelLimit)) return null;
  const pixels = jpeg ? null : decodePixels(object, width, height, color);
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
  await dedupeStreams(pdf, signal);
  pruneUnusedObjects(pdf);
  await recompressStreams(pdf, signal);
  // Soft masks and stencil masks must stay greyscale and lossless, so they are never re-encoded.
  const masks = new Set<PDFObject>();
  for (const [, object] of pdf.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream)) continue;
    for (const key of ["SMask", "Mask"]) {
      const value = object.dict.get(PDFName.of(key));
      if (value instanceof PDFRef) masks.add(value);
    }
  }
  const images = pdf.context.enumerateIndirectObjects().flatMap(([ref, object]) => {
    if (!(object instanceof PDFRawStream) || masks.has(ref)) return [];
    const { dict } = object;
    // A soft mask or stencil mask can keep its own size, so the image beside it may shrink.
    // Colour-key masks, custom decode arrays and stencil images depend on exact samples and stay untouched.
    const specialDecoding = ["Decode", "ImageMask"].some((key) => dict.has(PDFName.of(key))) ||
      dict.lookup(PDFName.of("Mask")) instanceof PDFArray;
    const filter = singleFilter(dict);
    const jpeg = filter === "/DCTDecode";
    const flate = filter === "/FlateDecode";
    if (lookupName(dict, "Subtype") !== "/Image" || (!jpeg && !flate) || numberValue(dict, "BitsPerComponent") !== 8 ||
        specialDecoding || (jpeg && dict.has(PDFName.of("DecodeParms")))) return [];
    const color = colorSpaceInfo(pdf, dict.get(PDFName.of("ColorSpace")), jpeg);
    if (!color) return [];
    return [{ ref, object, jpeg, color }];
  });
  const compressibleImages = images.length;
  const imageBytes = () => images.reduce((total, { ref }) => {
    const current = pdf.context.lookup(ref);
    return total + (current instanceof PDFRawStream ? current.getContentsSize() : 0);
  }, 0);

  let best = await pdf.save({ useObjectStreams: true });
  if (best.length <= target || !images.length) {
    onProgress?.({ round: 1, ratio: 1, bestBytes: Math.min(file.size, best.length), targetBytes: target, compressibleImages });
  }
  let saved = best.length;
  let previousScale = 1;
  for (const [index, round] of rounds.entries()) {
    if (best.length <= target || !images.length) break;
    const report = (ratio: number) => onProgress?.({
      round: index + 1, ratio, bestBytes: Math.min(file.size, best.length), targetBytes: target, compressibleImages,
    });
    const finalRound = index === rounds.length - 1;
    let scale = round.scale;
    report(0);
    // The last round sizes images from what is left after text, fonts and vectors, then retries smaller until it fits.
    for (let pass = 0; pass <= (finalRound ? extraFinalPasses : 0); pass += 1) {
      if (finalRound) {
        const current = imageBytes();
        const budget = target - (saved - current);
        // JPEG size follows pixel count, so shrink by the square root of what still has to go.
        const fit = budget > 0 && current > 0 ? Math.sqrt(budget / current) * 0.9 : 0;
        const nextScale = Math.max(minimumScale, Math.min(pass ? previousScale * 0.85 : previousScale, previousScale * fit));
        if (pass && nextScale >= previousScale * 0.97) break;
        scale = nextScale;
      }
      for (const [imageIndex, { ref, object, jpeg, color }] of images.entries()) {
        signal.throwIfAborted();
        // The final round first keeps the previous quality and only shrinks; later passes also lower quality.
        const quality = finalRound && pass === 0 && index > 0 ? rounds[index - 1].quality : round.quality;
        const image = await smallerJpeg(object, jpeg, color, quality, scale).catch(() => null);
        if (image) {
          const dict = object.dict.clone();
          dict.set(PDFName.of("Length"), PDFNumber.of(image.bytes.length));
          dict.set(PDFName.of("Width"), PDFNumber.of(image.width));
          dict.set(PDFName.of("Height"), PDFNumber.of(image.height));
          dict.set(PDFName.of("Filter"), PDFName.of("DCTDecode"));
          dict.set(PDFName.of("ColorSpace"), color.output ?? PDFName.of("DeviceRGB"));
          dict.delete(PDFName.of("DecodeParms"));
          pdf.context.assign(ref, PDFRawStream.of(dict, image.bytes));
        }
        report((imageIndex + 1) / (images.length + 1));
      }
      const candidate = await pdf.save({ useObjectStreams: true });
      saved = candidate.length;
      previousScale = scale;
      if (candidate.length < best.length) best = candidate;
      if (best.length <= target || scale <= minimumScale) break;
    }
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

// Development helper: logs which kinds of objects take up the file's size.
export async function analyzePdf(file: File) {
  const pdf = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
  const rows: Record<string, { count: number; bytes: number }> = {};
  const add = (kind: string, bytes: number) => {
    rows[kind] ??= { count: 0, bytes: 0 };
    rows[kind].count += 1;
    rows[kind].bytes += bytes;
  };
  const read = (dict: PDFDict, key: string) => lookupName(dict, key) ?? "-";

  for (const [, object] of pdf.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream)) continue;
    const { dict } = object;
    const size = object.getContentsSize();
    const subtype = read(dict, "Subtype");
    if (subtype === "/Image") {
      const cs = dict.lookup(PDFName.of("ColorSpace"));
      const csName = cs instanceof PDFArray ? cs.get(0)?.toString() : cs?.toString();
      add(`image ${read(dict, "Filter")} ${csName} bpc=${read(dict, "BitsPerComponent")}`, size);
    } else if (dict.has(PDFName.of("Length1")) || ["/Type1C", "/CIDFontType0C", "/OpenType"].includes(subtype)) {
      add("font file", size);
    } else {
      add(`other ${read(dict, "Type")} ${read(dict, "Filter")}`, size);
    }
  }

  console.table(
    Object.entries(rows)
      .sort((a, b) => b[1].bytes - a[1].bytes)
      .map(([kind, v]) => ({ kind, count: v.count, MB: +(v.bytes / 1048576).toFixed(2) })),
  );
}
