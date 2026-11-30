import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const maxFileSize = 10 * 1024 * 1024;
const allowedExtensions = ["pdf", "docx", "txt"];

function getFileExtension(fileName) {
  const lastDot = fileName.lastIndexOf(".");
  if (lastDot <= 0) return "";
  return fileName.slice(lastDot + 1).toLowerCase();
}

function formatFileSize(sizeBytes) {
  if (sizeBytes === 0) return "0 KB";
  if (sizeBytes >= 1024 * 1024) {
    return `${(sizeBytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.ceil(sizeBytes / 1024)} KB`;
}

function getFileDetails(file) {
  return {
    name: file.name,
    extension: getFileExtension(file.name),
    sizeBytes: file.size,
    sizeLabel: formatFileSize(file.size),
  };
}

function validateFile(details) {
  if (!allowedExtensions.includes(details.extension)) {
    return "Please choose a PDF, DOCX or TXT file.";
  }
  if (details.sizeBytes === 0) {
    return "This file is empty. Please choose a file with content.";
  }
  if (details.sizeBytes > maxFileSize) {
    return "This file is over 10 MB. Please choose a smaller file.";
  }
  return ""; // An empty string means no validation error.
}


const samples = {
  clean: {
    label: "CLEAN NOTES",
    content: '<h4>Make it manageable</h4><p>Break a big topic into small sections. Focus on one idea before moving to the next.</p><h4>Put it into practice</h4><ul><li>Explain the idea in your own words.</li><li>Try one small, practical example.</li><li>Come back and test what you remember.</li></ul><aside class="callout">Clarity starts with one good question.</aside>',
  },
  study: {
    label: "STUDY NOTES",
    content: '<h4>The idea: active recall</h4><p>Practice remembering an idea without looking at your notes. This helps you discover what needs another look.</p><h4>Try an example</h4><p>Close your notes and explain the difference between HTML, CSS and JavaScript. Then check your explanation.</p><aside class="callout"><strong>Ask yourself:</strong> Can I explain this to someone learning it for the first time?</aside>',
  },
  revision: {
    label: "REVISION SHEET",
    content: '<h4>Your quick recap</h4><ul><li><strong>Break it down:</strong> one idea at a time.</li><li><strong>Recall:</strong> explain without your notes.</li><li><strong>Practice:</strong> build one small example.</li><li><strong>Review:</strong> revisit what you missed.</li></ul><h4>One-minute check</h4><p>What did you learn? Where would you use it? What is still unclear?</p><aside class="callout">Small steps. Regular practice. Clearer understanding.</aside>',
  },
};
const formats = [
  { id: "clean", name: "Clean", marks: "iiibii" },
  { id: "study", name: "Study", marks: "ibiibi" },
  { id: "revision", name: "Revision", marks: "iiiii" },
];

function FormatSelector({ format, onSelect, mobile = false }) {
  if (mobile) {
    return (
      <div className="mobile-preview-formats" role="group" aria-label="Preview style">
        {formats.map(({ id, name }) => (
          <button key={id} type="button" className={`preview-format-button${format === id ? " active" : ""}`}
            aria-pressed={format === id} onClick={() => onSelect(id)}>{name}</button>
        ))}
      </div>
    );
  }

  return (
    <fieldset className="formats">
      <legend>Choose a style</legend>
      <div className="format-options">
        {formats.map(({ id, name, marks }) => (
          <label className="format-card" key={id}>
            <input type="radio" name="format" value={id} checked={format === id} onChange={() => onSelect(id)} />
            <span className={`mini-page ${id}-page`} aria-hidden="true">
              {Array.from(marks, (Mark, index) => <Mark key={index} />)}
            </span>
            <strong>{name}</strong><span className="selected-tick" aria-hidden="true">✓</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function UploadBox({ inputRef, details, status, onChoose, onRemove, format, onSelect }) {
  return (
    <section className="upload-panel" aria-labelledby="upload-title">
      <h2 id="upload-title" className="visually-hidden">Select a file</h2>
        <div className="upload-area" id="upload-area">
          <input className="visually-hidden" type="file" id="file-input" accept=".pdf,.docx,.txt" aria-describedby="file-help file-status" ref={inputRef} onChange={onChoose} />
          <label className="upload-target" htmlFor="file-input">
            <span className="upload-illustration" aria-hidden="true">
              <span className="back-sheet"></span>
              <svg viewBox="0 0 80 96" fill="none"><path d="M16 5h32l16 17v63a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6V11a6 6 0 0 1 6-6Z" fill="white" stroke="currentColor" strokeWidth="2"/><path d="M47 6v17h16M24 36h24M24 44h17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="57" cy="72" r="20" fill="currentColor"/><path d="M57 81V63m-7 7 7-7 7 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </span>
            <span className="button primary">Choose file <span aria-hidden="true">+</span></span>
          </label>
          <p className="file-help" id="file-help">PDF / DOCX / TXT <span>10 MB max</span></p>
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
      <p className={status.error ? "status error" : "status"} id="file-status" role="status">{status.message}</p>
      <FormatSelector format={format} onSelect={onSelect} />
    </section>
  );
}

function Preview({ format, onSelect, textPreview, showingPreview }) {
  const paperRef = useRef(null);
  const sample = samples[format];

  useEffect(() => {
    paperRef.current.scrollTop = 0;
  }, [format, textPreview, showingPreview]);

  return (
    <section className="preview-panel" id="preview-panel" aria-labelledby="preview-title">
      <div className="preview-toolbar"><h2 id="preview-title">Preview</h2><span className="sample-badge" id="preview-source">{textPreview ? "TXT" : "SAMPLE"}</span></div>
      <article className="paper" id="preview-paper" tabIndex={0} ref={paperRef} data-format={textPreview ? format : undefined} aria-labelledby="preview-title">
        <div className="paper-meta"><span id="preview-format">{sample.label}</span><span aria-hidden="true">✓</span></div>
        <h3 id="preview-heading">{textPreview ? textPreview.name : "Learn a little better."}</h3>
        {textPreview ? (
          <div id="preview-content" className="file-preview-text">{textPreview.text}</div>
        ) : (
          // Only the fixed sample markup is rendered as HTML.
          <div id="preview-content" dangerouslySetInnerHTML={{ __html: sample.content }} />
        )}
      </article>
      <FormatSelector format={format} onSelect={onSelect} mobile />
      <p className="preview-caption" id="preview-caption">{textPreview ? "Local preview · UTF-8 text" : "Sample only · TXT supports live preview"}</p>
    </section>
  );
}

function App() {
  const [format, setFormat] = useState("clean");
  const [details, setDetails] = useState(null);
  const [textPreview, setTextPreview] = useState(null);
  const [showingPreview, setShowingPreview] = useState(false);
  const [status, setStatus] = useState({ message: "Local only · No upload", error: false });
  const inputRef = useRef(null);
  const selectionVersion = useRef(0);

  function showStatus(message, error = false) {
    setStatus({ message, error });
  }

  function removeFile() {
    selectionVersion.current += 1;
    setDetails(null);
    setTextPreview(null);
    showStatus("Local only · No upload");
    inputRef.current.value = "";
    inputRef.current.focus();
  }

  async function chooseFile(event) {
    const input = event.currentTarget;
    const file = input.files[0];
    if (!file) return;

    const version = ++selectionVersion.current;
    const nextDetails = getFileDetails(file);
    const error = validateFile(nextDetails);
    setTextPreview(null);

    if (error) {
      setDetails(null);
      input.value = "";
      showStatus(error, true);
      return;
    }

    setDetails(nextDetails);
    if (nextDetails.extension !== "txt") {
      showStatus("Selected / Live preview supports TXT");
      return;
    }

    showStatus("Reading TXT…");
    try {
      const text = await file.text();
      if (version !== selectionVersion.current) return;
      if (!text.trim()) {
        showStatus("This TXT file has no readable text.", true);
        return;
      }
      setTextPreview({ name: nextDetails.name, text });
      showStatus("TXT preview ready / On your device only");
    } catch {
      if (version !== selectionVersion.current) return;
      input.value = "";
      showStatus("Could not read this TXT file. Choose it again or try another.", true);
    }
  }

  return (
    <>
  <header className="site-header">
    <a className="brand" href="./" aria-label="NeatNotes home"><span className="brand-mark" aria-hidden="true">n.</span>NeatNotes</a>
    <span className="demo-label">Demo</span>
  </header>

  <main>
    <section className="intro" aria-labelledby="page-title">
      <h1 id="page-title" className="feature-title"><span className="hero-word word-clear">Clear<span className="word-dot" aria-hidden="true">.</span></span> <span className="hero-word word-pretty">Pretty<span className="word-dot" aria-hidden="true">.</span></span> <span className="hero-word word-compressed">Compressed<span className="word-dot" aria-hidden="true">.</span></span></h1>
    </section>
      <button className="mobile-preview-toggle" id="toggle-preview" type="button" aria-controls="preview-panel"
        aria-expanded={showingPreview} onClick={() => setShowingPreview((showing) => !showing)}>
        {showingPreview ? "Back to file" : textPreview ? "Preview file" : "Preview sample"}
      </button>
      <div className={showingPreview ? "workspace show-preview" : "workspace"}>
        <UploadBox inputRef={inputRef} details={details} status={status} onChoose={chooseFile}
          onRemove={removeFile} format={format} onSelect={setFormat} />
        <Preview format={format} onSelect={setFormat} textPreview={textPreview} showingPreview={showingPreview} />
      </div>
      </main>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
