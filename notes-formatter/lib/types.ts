export type Format = "clean" | "study" | "revision";
export type FileDetails = { name: string; extension: string; sizeBytes: number; sizeLabel: string };
export type FileStatus = { message: string; error: boolean };
export type TextPreview = { name: string; text: string; unreadablePages?: number[] };
export type FormatProps = { format: Format | null; onSelect: (format: Format) => void };
