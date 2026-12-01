import { useEffect, useRef, useState } from "react";
import { makeNotePdf } from "../lib/note-pdf";
import { optimizeOriginalPdf } from "../lib/optimize-original-pdf";
import { applyOriginalDesign } from "../lib/original-design-pdf";
import { maxDocumentUploadBytes } from "../lib/files";
import type { FormattedNotes } from "../lib/notes";

type Phase = "style" | "preparing" | "choice" | "compressing" | "ready" | "downloaded";
const size = (bytes: number) => bytes >= 1048576 ? `${(bytes / 1048576).toFixed(2)} MB` : `${(bytes / 1024).toFixed(1)} KB`;

export default function DownloadNotes({ notes, pretty, sourceFile, compressedSource, onClose, onHome, saveHistory }: {
  notes: FormattedNotes | null; pretty: boolean; sourceFile: File | null; compressedSource: File | null;
  onClose: () => void; onHome: (blob: Blob, name: string, historyMessage?: string) => void;
  saveHistory?: (blob: Blob, name: string) => Promise<string | undefined>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [original, setOriginal] = useState<Blob | null>(null);
  const [result, setResult] = useState<Blob | null>(null);
  const [phase, setPhase] = useState<Phase>("style");
  const [style, setStyle] = useState<"pretty" | "plain" | "original" | "original-design" | null>(null);
  const [outcome, setOutcome] = useState("");
  const [error, setError] = useState("");
  const handoff = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mounted = useRef(false);
  const name = style === "original" && sourceFile ? (compressedSource ?? sourceFile).name
    : `${notes?.title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-").trim().slice(0, 100) || "notes"}.pdf`;
  const sourcePdf = sourceFile && /\.pdf$/i.test(sourceFile.name) ? compressedSource ?? sourceFile : null;
  const canCompress = style !== "original" || Boolean(sourcePdf);
  const existingCompressed = style === "original" ? compressedSource : null;
  const currentCopy = existingCompressed ?? original;
  const optionalCompression = Boolean(currentCopy && currentCopy.size <= maxDocumentUploadBytes);
  const prettyExport = style === "pretty" || (style === "original-design" && pretty);

  useEffect(() => {
    dialog.current?.showModal();
    mounted.current = true;
    return () => { mounted.current = false; if (handoff.current) clearTimeout(handoff.current); };
  }, []);

  useEffect(() => {
    if (!style) return;
    setError("");
    if (style === "original" && sourceFile) {
      setOriginal(sourceFile);
      if (compressedSource) {
        setResult(compressedSource);
        setOutcome("Precompressed");
        setPhase("ready");
      } else if (canCompress && sourceFile.size > maxDocumentUploadBytes) {
        setPhase("choice");
      } else {
        setResult(sourceFile);
        setOutcome(canCompress ? "" : "Skipped");
        setPhase("ready");
      }
      return;
    }
    if (!notes) return;
    let active = true;
    makeNotePdf(notes, prettyExport, false).then((blob) =>
      style === "original-design" && sourcePdf ? applyOriginalDesign(sourcePdf, blob) : blob
    ).then((blob) => {
      if (!active) return;
      setOriginal(blob);
      setResult(blob);
      setPhase(blob.size <= maxDocumentUploadBytes ? "ready" : "choice");
    }).catch(() => {
      if (!active) return;
      setError("Could not prepare this version. Try another download option.");
      setStyle(null);
      setPhase("style");
    });
    return () => {
      active = false;
    };
  }, [notes, style, sourceFile, sourcePdf, compressedSource, canCompress, prettyExport]);

  async function compress() {
    if (!currentCopy) return;
    const baseline = currentCopy;
    setError("");
    setPhase("compressing");
    try {
      const candidate = (style === "pretty" || style === "plain") && notes
        ? await makeNotePdf(notes, style === "pretty", true) : await optimizeOriginalPdf(baseline);
      const smaller = candidate.size < baseline.size;
      const saved = (100 * (baseline.size - candidate.size)) / baseline.size;
      setResult(smaller ? candidate : baseline);
      setOutcome(smaller ? `smaller:${saved < 0.1 ? "<0.1" : saved.toFixed(1)}` : "Already compact · Current copy kept");
      setPhase("ready");
    } catch {
      setError("Compression failed. You can download the current copy.");
      setPhase(optionalCompression || existingCompressed ? "ready" : "choice");
    }
  }

  async function download() {
    if (!result || phase !== "ready") return;
    const url = URL.createObjectURL(result);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = name;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    setPhase("downloaded");
    const historyMessage = await saveHistory?.(result, name);
    if (mounted.current) handoff.current = setTimeout(() => onHome(result, name, historyMessage), 700);
  }

  const completed = phase === "ready" || phase === "downloaded";
  return <dialog ref={dialog} className="download-dialog" aria-labelledby="export-title" onCancel={(event) => {
    event.preventDefault();
    if (phase !== "downloaded") onClose();
  }}>
    <h2 id="export-title">Download your notes</h2>
    <ol className="download-steps">
      <li data-done="true">✓ Notes</li><li data-done={Boolean(original)}>{original ? "✓ " : ""}Size</li>
      <li data-done={completed}>{!outcome && optionalCompression ? "Optional compression" : outcome === "Skipped" ? "Skipped" : completed ? "✓ Compress" : "Compress / Skip"}</li>
      <li data-done={phase === "downloaded"}>{phase === "downloaded" ? "✓ " : ""}Download</li>
    </ol>
    <div role="status">
      {phase === "style" && <p>Choose which version to download.</p>}
      {original && <p>{style === "original" && compressedSource
        ? `Compressed version · ${size(compressedSource.size)} (from ${size(original.size)})`
        : `${style === "pretty" ? "Pretty notes" : style === "plain" ? "Plain notes" : style === "original-design" ? "Original design + AI notes" : "Original file"} · ${size(original.size)}`}</p>}
      {phase === "preparing" && !error && <p><span className="action-spinner" aria-hidden="true" />Preparing PDF…</p>}
      {phase === "compressing" && <p><span className="action-spinner" aria-hidden="true" />Compressing PDF…</p>}
      {completed && outcome.startsWith("smaller:") && result && <p className="download-celebrate">🎉 {outcome.slice(8)}% smaller · {size((existingCompressed ?? original!).size)} → {size(result.size)}</p>}
      {completed && outcome !== "Precompressed" && !outcome.startsWith("smaller:") && <p>{outcome}</p>}
      {phase === "downloaded" && <p>{saveHistory ? "Download started. Updating your history…" : "Download started. Returning home…"}</p>}
      {error && <p className="status error">{error}</p>}
    </div>
    <div className="note-buttons">
      {phase === "style" && <>
        {notes && <button type="button" className="pretty-button" onClick={() => { setStyle("pretty"); setPhase("preparing"); }}>Pretty notes</button>}
        {notes && sourcePdf && <button type="button" className="note-secondary" onClick={() => { setStyle("original-design"); setPhase("preparing"); }}>{pretty ? "Original design + Pretty notes" : "Original design + AI notes"}</button>}
        {sourceFile
          ? <button type="button" className="note-secondary" onClick={() => { setStyle("original"); setPhase("preparing"); }}>{compressedSource ? "Compressed version" : "Original file"}</button>
          : <button type="button" className="note-secondary" onClick={() => { setStyle("plain"); setPhase("preparing"); }}>Plain notes</button>}
      </>}
      {phase === "choice" && <>
        <button type="button" className="primary rounded-lg px-4 py-2" onClick={compress}>Compress for free</button>
        <button type="button" className="note-secondary" onClick={() => { setError(""); setResult(original); setOutcome("Skipped"); setPhase("ready"); }}>Skip</button>
      </>}
      {phase === "ready" && <button type="button" className="primary rounded-lg px-4 py-2" data-action="success" onClick={download}>Download document</button>}
      {phase === "ready" && (!outcome || outcome === "Precompressed") && canCompress && <button type="button" className="note-secondary" onClick={compress}>Compress more</button>}
      {phase !== "downloaded" && <button type="button" className="note-secondary" onClick={onClose}>Close</button>}
    </div>
  </dialog>;
}
