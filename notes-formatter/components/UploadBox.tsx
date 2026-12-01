import type { ChangeEventHandler, RefObject } from "react";
import type { FileDetails, FileStatus, FormatProps } from "../lib/types";
import FormatSelector from "./FormatSelector";
import type { CompressionProgress } from "../lib/compress-upload-pdf";

type UploadBoxProps = FormatProps & {
  inputRef: RefObject<HTMLInputElement | null>;
  details: FileDetails | null;
  status: FileStatus;
  reading: boolean;
  ready: boolean;
  onChoose: ChangeEventHandler<HTMLInputElement>;
  onRemove: () => void;
  compressionAction?: { busy: boolean; run: () => void; progress: CompressionProgress | null };
};

export default function UploadBox({ inputRef, details, status, reading, ready, onChoose, onRemove, format, onSelect, compressionAction }: UploadBoxProps) {
  return (
    <section className="upload-panel" aria-labelledby="upload-title">
      <h2 id="upload-title" className="visually-hidden">Select a file</h2>
        <div className="upload-area" id="upload-area" data-reading={reading} data-ready={ready}>
          <input className="visually-hidden" type="file" id="file-input" accept=".pdf,.docx,.txt" aria-describedby="file-help file-status" ref={inputRef} onChange={onChoose} />
          <label className="upload-target" htmlFor="file-input">
            <span className="upload-illustration" aria-hidden="true">
              <span className="back-sheet"></span>
              <svg viewBox="0 0 80 96" fill="none"><path d="M16 5h32l16 17v63a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6V11a6 6 0 0 1 6-6Z" fill="white" stroke="currentColor" strokeWidth="2"/><path d="M47 6v17h16M24 36h24M24 44h17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="57" cy="72" r="20" fill="currentColor"/><path d="M57 81V63m-7 7 7-7 7 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>
            <span className="button primary" data-action={ready ? "success" : undefined}>{details ? "Change file" : "Choose file"} <span aria-hidden="true">{ready ? "✓" : "+"}</span></span>
          </label>
          <p className="file-help flex-wrap" id="file-help">PDF / DOCX · 4 MB max <span>TXT · 10 MB max</span></p>
        </div>
      {details && (
        <div className="selected-file" id="selected-file">
          <span className="file-badge" id="file-type" aria-hidden="true">{details.extension.toUpperCase()}</span>
          <div className="file-details"><strong id="file-name">{details.name}</strong><span id="file-size">{details.sizeLabel}</span></div>
          <button className="remove-button" id="remove-file" type="button" onClick={onRemove} aria-label="Remove selected file" title="Remove file">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </div>
      )}
      <p className={status.error ? "status error" : "status"} id="file-status" role="status">
        {reading && <span className="action-spinner" aria-hidden="true" />}{status.message}
      </p>
      {compressionAction && <div className="upload-compress-actions">
        <div className="note-buttons">
          <button type="button" className="primary rounded-lg px-4 py-2 disabled:opacity-60" disabled={compressionAction.busy}
            onClick={compressionAction.run}>{compressionAction.busy ? "Compressing PDF…" : "Compress free"}</button>
        </div>
        {(compressionAction.busy || compressionAction.progress) && <div className="compression-meter">
          {compressionAction.progress ? (
            <>
              <p>Round {compressionAction.progress.round} of 3 · Target {compressionAction.progress.targetBytes / 1048576} MB · Best {(compressionAction.progress.bestBytes / 1048576).toFixed(2)} MB</p>
              <progress aria-label="Current compression round" max={1} value={compressionAction.progress.ratio} />
            </>
          ) : <progress aria-label="Preparing PDF compression" />}
        </div>}
      </div>}
      <FormatSelector format={format} onSelect={onSelect} />
    </section>
  );
}
