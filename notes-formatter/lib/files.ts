import type { FileDetails } from "./types";

export const maxDocumentUploadBytes = 4 * 1024 * 1024;
const maxTextFileBytes = 10 * 1024 * 1024;
const allowedExtensions = ["pdf", "docx", "txt"];

function getFileExtension(fileName: string) {
  const lastDot = fileName.lastIndexOf(".");
  if (lastDot <= 0) return "";
  return fileName.slice(lastDot + 1).toLowerCase();
}

function formatFileSize(sizeBytes: number) {
  if (sizeBytes === 0) return "0 KB";
  if (sizeBytes >= 1024 * 1024) {
    return `${(sizeBytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.ceil(sizeBytes / 1024)} KB`;
}

export function getFileDetails(file: File): FileDetails {
  return {
    name: file.name,
    extension: getFileExtension(file.name),
    sizeBytes: file.size,
    sizeLabel: formatFileSize(file.size),
  };
}

export function validateFile(details: FileDetails) {
  if (!allowedExtensions.includes(details.extension)) {
    return "Please choose a PDF, DOCX or TXT file.";
  }
  if (details.sizeBytes === 0) {
    return "This file is empty. Please choose a file with content.";
  }
  const isText = details.extension === "txt";
  if (details.sizeBytes > (isText ? maxTextFileBytes : maxDocumentUploadBytes)) {
    if (details.extension === "pdf") {
      return `Don’t worry — try compressing your PDF. It’s ${details.sizeLabel} and the upload limit is 4 MB. Upload the compressed copy if it fits, or split the PDF into smaller files.`;
    }
    return isText ? "TXT files must be 10 MB or smaller." : "PDF and DOCX files must be 4 MB or smaller.";
  }
  return ""; // An empty string means no validation error.
}
