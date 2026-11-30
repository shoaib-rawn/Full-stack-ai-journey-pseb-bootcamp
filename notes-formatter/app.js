// Day 2: small functions turn file data into reusable values.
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

// UI functions use those values to update the page.
const fileInput = document.querySelector("#file-input");
const selectedFile = document.querySelector("#selected-file");
const statusMessage = document.querySelector("#file-status");
const fileNameLabel = document.querySelector("#file-name");
const fileTypeLabel = document.querySelector("#file-type");
const fileSizeLabel = document.querySelector("#file-size");
let activeFormat = "clean";
let textPreview = null;
let selectionVersion = 0;

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

function showSelectedFile(details) {
  // textContent displays filenames as text, never as executable HTML.
  fileNameLabel.textContent = details.name;
  fileTypeLabel.textContent = details.extension.toUpperCase();
  fileSizeLabel.textContent = details.sizeLabel;
  selectedFile.hidden = false;
  showStatus("Selected / On your device only");
}

// On small screens show one panel at a time, keeping the first view compact.
const previewToggle = document.querySelector("#toggle-preview");
previewToggle.addEventListener("click", () => {
  const showingPreview = document.querySelector(".workspace").classList.toggle("show-preview");
  previewToggle.setAttribute("aria-expanded", String(showingPreview));
  updatePreviewButton();
});

function updatePreviewButton() {
  const showingPreview = previewToggle.getAttribute("aria-expanded") === "true";
  previewToggle.textContent = showingPreview ? "Back to file" : (textPreview ? "Preview file" : "Preview sample");
}

function clearSelection() {
  selectionVersion += 1;
  textPreview = null;
  renderPreview();
  fileInput.value = "";
  selectedFile.hidden = true;
  fileNameLabel.textContent = "";
  fileTypeLabel.textContent = "";
  fileSizeLabel.textContent = "";
  showStatus("Local only / No upload");
}

fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  if (!file) return;

  // A newer selection or Remove invalidates any unfinished read.
  const version = ++selectionVersion;
  textPreview = null;
  renderPreview();

  const details = getFileDetails(file);
  const error = validateFile(details);

  if (error) {
    clearSelection();
    showStatus(error, true);
    return;
  }

  showSelectedFile(details);
  if (details.extension !== "txt") {
    showStatus("Selected / Live preview supports TXT");
    return;
  }

  showStatus("Reading TXT…");
  try {
    const text = await file.text();
    if (version !== selectionVersion) return;
    if (!text.trim()) {
      showStatus("This TXT file has no readable text.", true);
      return;
    }

    textPreview = { name: details.name, text };
    renderPreview();
    showStatus("TXT preview ready / On your device only");
  } catch {
    if (version !== selectionVersion) return;
    showStatus("Could not read this TXT file. Choose it again or try another.", true);
    // Reset the picker so choosing the same file can trigger another read.
    fileInput.value = "";
  }
});

document.querySelector("#remove-file").addEventListener("click", () => {
  clearSelection();
  fileInput.focus();
});

// Only our fixed sample markup is inserted here. Never insert uploaded text this way.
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

function renderPreview() {
  const sample = samples[activeFormat];
  const content = document.querySelector("#preview-content");
  const paper = document.querySelector("#preview-paper");
  document.querySelector("#preview-format").textContent = sample.label;
  document.querySelector("#preview-source").textContent = textPreview ? "TXT" : "SAMPLE";
  document.querySelector("#preview-heading").textContent = textPreview ? textPreview.name : "Learn a little better.";
  document.querySelector("#preview-caption").textContent = textPreview ? "Local preview · UTF-8 text" : "Sample only · TXT supports live preview";

  content.classList.toggle("file-preview-text", Boolean(textPreview));
  if (textPreview) {
    paper.dataset.format = activeFormat;
    content.textContent = textPreview.text;
  } else {
    delete paper.dataset.format;
    content.innerHTML = sample.content;
  }
  paper.scrollTop = 0;
  updatePreviewButton();
}

function selectFormat(format) {
  if (!Object.hasOwn(samples, format)) return;
  activeFormat = format;
  renderPreview();

  document.querySelectorAll('input[name="format"]').forEach((radio) => {
    radio.checked = radio.value === format;
  });

  document.querySelectorAll(".preview-format-button").forEach((button) => {
    const selected = button.dataset.format === format;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

document.querySelectorAll('input[name="format"]').forEach((radio) => {
  radio.addEventListener("change", () => selectFormat(radio.value));
});

document.querySelectorAll(".preview-format-button").forEach((button) => {
  button.addEventListener("click", () => selectFormat(button.dataset.format));
});
