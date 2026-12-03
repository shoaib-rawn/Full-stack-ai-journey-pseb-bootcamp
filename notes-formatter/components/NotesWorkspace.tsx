"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import UploadBox from "./UploadBox";
import Preview from "./Preview";
import DocumentChat from "./DocumentChat";
import ChatRobot from "./ChatRobot";
import NotesEditor from "./NotesEditor";
import DownloadNotes from "./DownloadNotes";
import MyVision from "./MyVision";
import ThemeToggle from "./ThemeToggle";
import { splitText } from "../lib/passages";
import { postWithRetry, retryDelay } from "../lib/ai-retry";
import { getFileDetails, maxDocumentUploadBytes, validateFile } from "../lib/files";
import type { CompressionProgress } from "../lib/compress-upload-pdf";
import type { FileDetails, Format, TextPreview } from "../lib/types";
import { isFormat, isFormattedNotes, maxFormatCharacters, type FormattedNotes } from "../lib/notes";

export default function NotesWorkspace({ localDraftsEnabled, accountsEnabled }: { localDraftsEnabled: boolean; accountsEnabled: boolean }) {
  const [format, setFormat] = useState<Format | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [draftSourceName, setDraftSourceName] = useState<string | null>(null);
  const [downloadedSteps, setDownloadedSteps] = useState<boolean[] | null>(null);
  const [compressedSource, setCompressedSource] = useState<File | null>(null);
  const [details, setDetails] = useState<FileDetails | null>(null);
  const [textPreview, setTextPreview] = useState<TextPreview | null>(null);
  const [showingPreview, setShowingPreview] = useState(false);
  const [previewUnread, setPreviewUnread] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const chatLauncher = useRef<HTMLButtonElement>(null);
  const chatHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (chatOpen) {
      chatHeading.current?.focus({ preventScroll: true });
      if (window.matchMedia("(max-width: 720px)").matches) window.scrollTo(0, 0);
    }
  }, [chatOpen]);

  function closeChat() {
    setChatOpen(false);
    requestAnimationFrame(() => chatLauncher.current?.focus({ preventScroll: true }));
  }
  const [status, setStatus] = useState({ message: "TXT stays local · PDF/DOCX sent for text extraction", error: false });
  const inputRef = useRef<HTMLInputElement>(null);
  const selectionVersion = useRef(0);
  const [oversizedPdf, setOversizedPdf] = useState<File | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState<CompressionProgress | null>(null);
  const compression = useRef<AbortController | null>(null);
  const formatRequest = useRef<AbortController | null>(null);
  const [formatted, setFormatted] = useState<FormattedNotes | null>(null);
  const [editing, setEditing] = useState(false);
  const [previousNotes, setPreviousNotes] = useState<FormattedNotes | null>(null);
  const [sourceView, setSourceView] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [draftBusy, setDraftBusy] = useState(false);
  const [draftMessage, setDraftMessage] = useState("");
  const [accountDraftLoading, setAccountDraftLoading] = useState(false);
  const [accountSignedIn, setAccountSignedIn] = useState(false);
  const accountDraftId = useRef<string | null>(null);
  const [fallback, setFallback] = useState<{ url: string; name: string } | null>(null);
  useEffect(() => () => { if (fallback) URL.revokeObjectURL(fallback.url); }, [fallback]);
  const [pretty, setPretty] = useState(false);
  const [formatting, setFormatting] = useState(false);
  const [formatError, setFormatError] = useState("");
  const [progress, setProgress] = useState("");
  const completedParts = useRef<{ notes: FormattedNotes; mainIdea: string }[]>([]);

  useEffect(() => {
    if (!accountsEnabled) return;
    const controller = new AbortController();
    const requestedDraft = new URLSearchParams(window.location.search).get("draft");
    const version = selectionVersion.current;
    async function restoreAccount() {
      try {
        if (!requestedDraft) {
          const { authClient } = await import("../lib/account-client");
          const session = await authClient.getSession();
          if (!controller.signal.aborted) setAccountSignedIn(Boolean(session.data?.user));
          return;
        }
        setAccountDraftLoading(true);
        const response = await fetch(`/api/account?draft=${encodeURIComponent(requestedDraft)}`, {
          cache: "no-store", signal: controller.signal,
        });
        const data = await response.json();
        if (controller.signal.aborted || version !== selectionVersion.current) return;
        if (!response.ok || !isFormattedNotes(data.draft?.notes) || !isFormat(data.draft?.format)) {
          setDraftMessage(data.error || "Could not open this draft.");
          return;
        }
        setAccountSignedIn(true);
        accountDraftId.current = requestedDraft;
        setFormatted(data.draft.notes);
        setDraftSourceName(typeof data.draft.sourceName === "string" ? data.draft.sourceName : null);
        setFormat(data.draft.format);
        setPretty(data.draft.pretty === true);
        setShowingPreview(true);
        setDraftMessage("Saved draft loaded.");
        window.history.replaceState(null, "", "/");
      } catch {
        if (requestedDraft && !controller.signal.aborted && version === selectionVersion.current) setDraftMessage("Could not open this draft.");
      } finally {
        if (requestedDraft && !controller.signal.aborted) setAccountDraftLoading(false);
      }
    }
    void restoreAccount();
    return () => controller.abort();
  }, [accountsEnabled]);

  function showStatus(message: string, error = false) {
    setStatus({ message, error });
  }

  function removeFile() {
    setFallback(null);
    setDraftSourceName(null);
    setDownloadedSteps(null);
    setSourceFile(null);
    setCompressedSource(null);
    setFormat(null);
    clearCompression();
    setChatOpen(false);
    selectionVersion.current += 1;
    resetFormatting();
    setDetails(null);
    setTextPreview(null);
    showStatus("TXT stays local · PDF/DOCX sent for text extraction");
    if (inputRef.current) {
      inputRef.current.value = "";
      inputRef.current.focus();
    }
  }

  async function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    await loadFile(file);
  }

  function clearCompression() {
    compression.current?.abort();
    compression.current = null;
    setOversizedPdf(null);
    setCompressing(false);
    setCompressionProgress(null);
  }

  async function compressSelectedPdf() {
    if (!oversizedPdf || compression.current) return;
    const controller = new AbortController();
    compression.current = controller;
    try {
      setCompressing(true);
      setCompressionProgress(null);
      setFallback(null);
      showStatus("Compressing in your browser…");
      const { compressUploadPdf } = await import("../lib/compress-upload-pdf");
      const file = await compressUploadPdf(oversizedPdf, maxDocumentUploadBytes, controller.signal, (progress) => {
        if (!controller.signal.aborted) setCompressionProgress(progress);
      });
      if (controller.signal.aborted) return;
      if (file.size <= maxDocumentUploadBytes) {
        await loadFile(file, `Compressed to ${getFileDetails(file).sizeLabel} · Source preview ready`, oversizedPdf);
      } else {
        if (file.size < oversizedPdf.size) {
          setFallback({ url: URL.createObjectURL(file), name: file.name });
        }
        showStatus(`Smallest result: ${getFileDetails(file).sizeLabel}. PDF upload requires 4 MB or less. Split the PDF to continue.`, true);
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        showStatus(error instanceof Error && /^This PDF is (?:over the 100 MB|digitally signed)/.test(error.message)
          ? error.message : "Could not compress this PDF. Try an unlocked copy.", true);
      }
    } finally {
      if (compression.current === controller) {
        compression.current = null;
        setCompressing(false);
      }
    }
  }

  async function loadFile(file: File, readyMessage = "Source preview ready", original = file) {
    setFallback(null);
    setShowingPreview(false);
    setPreviewUnread(true);
    setDraftSourceName(null);
    setDownloadedSteps(null);
    clearCompression();
    setSourceFile(null);
    setCompressedSource(null);
    setFormat(null);
    setChatOpen(false);

    const version = ++selectionVersion.current;
    resetFormatting();
    const nextDetails = getFileDetails(file);
    const error = validateFile(nextDetails);
    setTextPreview(null);

    if (error) {
      if (nextDetails.extension === "pdf" && file.size > maxDocumentUploadBytes) {
        setDetails(nextDetails);
        setOversizedPdf(file);
        showStatus(`It’s ${nextDetails.sizeLabel} and the upload limit is 4 MB. Don’t worry — you can compress it here for free.`);
        return;
      }
      setDetails(null);
      if (inputRef.current) inputRef.current.value = "";
      showStatus(error, true);
      return;
    }

    setDetails(nextDetails);
    showStatus("Reading document…");
    try {
      let text: string;
      let unreadablePages: number[] = [];
      if (nextDetails.extension === "txt") {
        text = await file.text();
      } else {
        const body = new FormData();
        body.set("file", file);
        const response = await fetch("/api/extract", { method: "POST", body });
        const data = await response.json();
        if (!response.ok || typeof data.text !== "string") {
          throw new Error(data.error || "Could not extract text.");
        }
        text = data.text;
        if (Array.isArray(data.unreadablePages)) unreadablePages = data.unreadablePages;
      }
      if (version !== selectionVersion.current) return;
      if (!text.trim()) {
        showStatus("This file has no readable text.", true);
        return;
      }
      setTextPreview({ name: nextDetails.name, text, unreadablePages });
      setSourceFile(original);
      if (file !== original) setCompressedSource(file);
      showStatus(unreadablePages.length
        ? `${readyMessage} · No selectable text on pages ${unreadablePages.join(", ")}. AI uses the readable pages.`
        : readyMessage);
    } catch (error) {
      if (version !== selectionVersion.current) return;
      if (inputRef.current) inputRef.current.value = "";
      showStatus(error instanceof Error ? error.message : "Could not read this file.", true);
    }
  }

  function resetFormatting() {
    accountDraftId.current = null;
    setEditing(false);
    setPreviousNotes(null);
    setSourceView(false);
    setDraftMessage("");
    setPretty(false);
    completedParts.current = [];
    formatRequest.current?.abort();
    formatRequest.current = null;
    setFormatted(null);
    setFormatting(false);
    setFormatError("");
  }

  function selectFormat(next: Format) {
    if (next === format) return;
    if (!textPreview && formatted) {
      setFormat(next);
      return;
    }
    resetFormatting();
    setFormat(next);
  }

  async function formatNotes() {
    if (!textPreview || !format || formatRequest.current) return;
    const request = new AbortController();
    formatRequest.current = request;
    setFormatting(true);
    setFormatError("");

    try {
      const parts = splitText(textPreview.text, Math.min(maxFormatCharacters, 8000));
      const notes: FormattedNotes = { title: textPreview.name.replace(/\.[^.]+$/, ""), sections: [] };
      const mainIdeas = new Set<string>();
      for (const [index, text] of parts.entries()) {
        const label = `Part ${index + 1} of ${parts.length}`;
        let result = completedParts.current[index];
        if (!result) {
          setProgress(`Formatting ${label.toLowerCase()}…`);
          const response = await postWithRetry("/api/format", { text, format }, request.signal, (seconds) => {
            setProgress(seconds ? `${label} · retrying in ${seconds}s` : `Retrying ${label.toLowerCase()}…`);
          });
          if (response.status === 429 && !response.headers.has("X-NeatNotes-AI-Limit")) {
            throw new Error(`${label} paused at Gemini's usage limit. Try again in about ${retryDelay(response)} seconds to resume.`);
          }
          const data = await response.json();
          if (!response.ok || !isFormattedNotes(data.notes) || typeof data.mainIdea !== "string" || !data.mainIdea.trim()) {
            throw new Error(data.error || "Invalid formatting response.");
          }
          if (request.signal.aborted) return;
          result = { notes: data.notes, mainIdea: data.mainIdea.trim() };
          completedParts.current[index] = result;
        }
        if (parts.length === 1) notes.title = result.notes.title;
        mainIdeas.add(result.mainIdea);
        notes.sections.push(...result.notes.sections);
      }
      if (!request.signal.aborted) {
        const ideas = [...mainIdeas];
        notes.sections.unshift({
          heading: "Main idea",
          paragraphs: ideas.length === 1 ? ideas : [],
          bullets: ideas.length > 1 ? ideas : [],
        });
        setFormatted(notes);
        completedParts.current = [];
        setPreviousNotes(null);
        setSourceView(false);
      }
    } catch (error) {
      if (!request.signal.aborted) {
        setFormatError(error instanceof Error ? error.message : "Could not format these notes.");
      }
    } finally {
      if (formatRequest.current === request) {
        formatRequest.current = null;
        setFormatting(false);
      }
    }
  }

  async function draftAction(action: "save" | "load") {
    if (draftBusy || (action === "save" && (!formatted || !format))) return;
    const version = selectionVersion.current;
    setDraftBusy(true);
    setDraftMessage("");
    try {
      const accountSave = action === "save" && accountSignedIn;
      const draftId = accountSave ? accountDraftId.current ?? crypto.randomUUID() : null;
      const response = await fetch(accountSave ? "/api/account" : "/api/draft", action === "save" ? {
        method: accountSave ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(accountSave
          ? { kind: "draft", id: draftId, name: formatted!.title.slice(0, 255), notes: formatted, format, pretty, sourceName: sourceFile?.name ?? draftSourceName }
          : { notes: formatted, format, pretty }),
      } : undefined);
      const data = await response.json();
      if (version !== selectionVersion.current) return;
      if (!response.ok) throw new Error(data.error || "Draft request failed.");
      if (action === "save") {
        if (accountSave) accountDraftId.current = draftId;
        setDraftMessage(accountSave ? "Draft saved to My notes & history." : "Draft saved on this server.");
      } else if (data.draft && isFormattedNotes(data.draft.notes) && isFormat(data.draft.format)) {
        removeFile();
        setFormatted(data.draft.notes);
        setFormat(data.draft.format);
        setPretty(data.draft.pretty === true);
        setShowingPreview(true);
        setDraftMessage("Saved draft loaded.");
      } else {
        setDraftMessage("No draft saved yet.");
      }
    } catch (error) {
      if (version === selectionVersion.current) setDraftMessage(error instanceof Error ? error.message : "Draft request failed.");
    } finally {
      setDraftBusy(false);
    }
  }

  async function recordDownload(blob: Blob, name: string) {
    if (!accountSignedIn) return;
    try {
      const id = crypto.randomUUID();
      const response = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "download", id, name: (sourceFile?.name ?? draftSourceName ?? name).slice(0, 255), downloadName: name.slice(0, 255), bytes: blob.size }),
        keepalive: true,
      });
      if (!response.ok) throw new Error("Could not save history");
      if (blob.size > 4 * 1024 * 1024) return "Recorded in history. Online copies are available for files up to 4 MB.";
      const saved = await fetch(`/api/account/download?id=${encodeURIComponent(id)}`, {
        method: "PUT", headers: { "Content-Type": "application/octet-stream" }, body: blob, signal: AbortSignal.timeout(30000),
      });
      if (!saved.ok) return "Recorded in history. The online copy could not be saved.";
    } catch {
      return "Download started, but history could not be saved.";
    }
  }

  const workflow = ["Select file", "Preview", "Choose style", "Format with AI", "Download"];
  const steps = downloadedSteps ?? [Boolean(details), Boolean(textPreview || formatted), Boolean(format), Boolean(formatted), false];
  const currentStep = downloadedSteps ? -1 : steps.indexOf(false);
  const reading = status.message === "Reading document…";
  const workingStep = reading || compressing ? 1 : formatting ? 3 : -1;

  return (
    <>
  <header className="site-header" onKeyDown={(event) => {
    if (event.key === "Escape" && menuOpen && !(event.target as HTMLElement).closest("dialog")) {
      setMenuOpen(false);
      menuToggle.current?.focus();
    }
  }}>
    <a className="brand" href="./" aria-label="NotionPK home"><img className="brand-mark" src="/icon.svg" width="40" height="40" alt="" />NotionPK</a>
    <button ref={menuToggle} className="note-secondary mobile-menu-toggle" type="button"
      aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}
      aria-controls="site-header-actions" onClick={() => setMenuOpen((open) => !open)}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <path d={menuOpen ? "M6 6l12 12M18 6L6 18" : "M4 6h16M4 12h16M4 18h16"} />
      </svg>
    </button>
    <div className="site-header-actions" id="site-header-actions" data-open={menuOpen}>
      <ThemeToggle />
      <MyVision />
      {accountsEnabled ? <a className="note-secondary" href="/account">{accountSignedIn ? "My notes & history" : "Sign in · My history"}</a> : <span className="demo-label">Demo</span>}
    </div>
  </header>

  <main>
    <section className="intro" aria-labelledby="page-title">
      <h1 id="page-title" className="feature-title"><span className="hero-word word-clear">Clear<span className="word-dot" aria-hidden="true">.</span></span> <span className="hero-word word-pretty">Pretty<span className="word-dot" aria-hidden="true">.</span></span> <span className="hero-word word-compressed">Compressed<span className="word-dot" aria-hidden="true">.</span></span></h1>
    </section>
      <ol className="workspace-steps" aria-label="Document workflow">
        {workflow.map((label, index) => <li key={label} data-done={steps[index]} data-working={index === workingStep} aria-current={index === currentStep ? "step" : undefined}>
          <span className="workspace-step-icon" aria-hidden="true">{steps[index] ? "✓" : index + 1}</span>
          <span>{label}{steps[index] && <span className="visually-hidden"> completed</span>}</span>
        </li>)}
      </ol>
      {!formatted && !textPreview && (localDraftsEnabled || fallback || draftMessage || accountDraftLoading) && <div className="draft-shortcuts">
        {localDraftsEnabled && !accountDraftLoading && <button type="button" className="note-secondary" disabled={draftBusy} onClick={() => draftAction("load")}>Open local draft</button>}
        {fallback && <a className="note-secondary" href={fallback.url} download={fallback.name}>{oversizedPdf ? "Download best compressed copy" : "Download again"}</a>}
        {(accountDraftLoading || draftMessage) && <span role="status">{accountDraftLoading ? "Opening your saved draft…" : draftMessage}</span>}
      </div>}
      <button className="mobile-preview-toggle" id="toggle-preview" type="button" aria-controls="preview-panel" hidden={chatOpen}
        data-ready={Boolean(textPreview && !showingPreview)} data-new={Boolean(previewUnread && textPreview && !showingPreview)}
        aria-expanded={showingPreview} onClick={() => {
          setPreviewUnread(false);
          setShowingPreview((showing) => !showing);
        }}>
        {showingPreview ? "Back to file" : formatted ? "View AI notes" : textPreview ? "✓ Preview ready" : "Preview sample"}
      </button>
      <div className={`workspace${showingPreview ? " show-preview" : ""}${chatOpen ? " chat-open" : ""}`}>
        <UploadBox inputRef={inputRef} details={details} status={status} reading={reading} ready={Boolean(textPreview)} onChoose={chooseFile}
          onRemove={removeFile} format={format} onSelect={selectFormat}
          compressionAction={oversizedPdf ? { busy: compressing, run: compressSelectedPdf, progress: compressionProgress } : undefined} />
        <Preview format={format} onSelect={selectFormat} textPreview={textPreview} showingPreview={showingPreview}
          formatted={sourceView ? null : formatted} pretty={pretty} sourceType={details?.extension}
          editor={editing && formatted ? <NotesEditor notes={formatted} onCancel={() => setEditing(false)} onSave={(notes) => {
            setPreviousNotes(formatted);
            setFormatted(notes);
            setEditing(false);
          }} /> : undefined}>
          {(textPreview || formatted) && !editing && (
        <div className="preview-actions">
          {textPreview && <button type="button" className="primary rounded-lg px-4 py-2.5 disabled:opacity-60"
            data-action={formatted ? "success" : undefined} aria-busy={formatting} disabled={formatting || !format} onClick={formatNotes}>
            {formatting ? progress : formatted ? "Format again" : "Format with AI"}
          </button>}
          {formatting && <button type="button" className="note-secondary" onClick={() => {
            formatRequest.current?.abort();
            setFormatError("Formatting paused. Choose Format with AI to resume.");
          }}>Cancel formatting</button>}
          {sourceFile && (!formatted || sourceView) && <button type="button" className="note-secondary" onClick={() => setExporting(true)}>Download original</button>}
          {formatted && <>
            {textPreview && <button type="button" className="note-secondary" onClick={() => setSourceView((value) => !value)}>{sourceView ? "Show notes" : "Show source"}</button>}
            {!sourceView && <>
              <button type="button" className="pretty-button" aria-pressed={pretty} onClick={() => setPretty((value) => !value)}>Pretty</button>
              <button type="button" className="note-secondary" disabled={formatting} onClick={() => setEditing(true)}>Edit notes</button>
              {previousNotes && <button type="button" className="note-secondary" onClick={() => { setFormatted(previousNotes); setPreviousNotes(null); }}>Undo edits</button>}
              {(localDraftsEnabled || accountSignedIn) && <button type="button" className="note-secondary" disabled={formatting || draftBusy} onClick={() => draftAction("save")}>{accountSignedIn ? "Save to my drafts" : "Save local draft"}</button>}
              <button type="button" className="primary rounded-lg px-3 py-2" data-action="success" disabled={formatting} onClick={() => setExporting(true)}>Download PDF</button>
            </>}
          </>}
          <p role="status" className="preview-action-note">
            {formatError || draftMessage || (formatted ? "Review your notes before downloading." : "Choose a style, then format. This sends the extracted text to Gemini.")}
          </p>
        </div>
      )}
        </Preview>
        <DocumentChat key={textPreview ? selectionVersion.current : "guide"} text={textPreview?.text}
          unreadablePages={textPreview?.unreadablePages} saveHistory={accountSignedIn ? recordDownload : undefined}
          open={chatOpen} onClose={closeChat} headingRef={chatHeading} />
      </div>
        <button ref={chatLauncher} type="button" className="chat-launcher" aria-expanded={chatOpen} hidden={chatOpen}
          aria-controls="document-chat" onClick={() => setChatOpen(true)}>
          <ChatRobot />
          <span>Ask Nib</span>
        </button>
      {exporting && (formatted || sourceFile) && <DownloadNotes notes={formatted} pretty={pretty} sourceFile={sourceFile} compressedSource={compressedSource} onClose={() => setExporting(false)}
        saveHistory={accountSignedIn ? recordDownload : undefined}
        onHome={(blob, name, historyMessage) => {
          setExporting(false);
          removeFile();
          setDownloadedSteps([...steps.slice(0, 4), true]);
          setShowingPreview(false);
          setFallback({ url: URL.createObjectURL(blob), name });
          if (historyMessage) setDraftMessage(historyMessage);
          window.scrollTo(0, 0);
        }} />}
      </main>
      <footer className="site-footer">
        <small>© 2026 <strong>Shoaib Hassan</strong>. All rights reserved.</small>
      </footer>
    </>
  );
}
