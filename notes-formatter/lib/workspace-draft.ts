import type { FormattedNotes } from "./notes";
import type { FileDetails, Format, TextPreview } from "./types";

/**
 * The in-progress workspace, kept in this browser (IndexedDB) so that leaving the page
 * (for example to open account settings) or closing the tab does not lose the work.
 * IndexedDB can hold File objects and large texts, which localStorage cannot.
 */
export type WorkspaceDraft = {
  version: 1;
  savedAt: number;
  format: Format | null;
  details: FileDetails | null;
  textPreview: TextPreview | null;
  sourceFile: File | null;
  compressedSource: File | null;
  draftSourceName: string | null;
  formatted: FormattedNotes | null;
  previousNotes: FormattedNotes | null;
  pretty: boolean;
  completedParts: { notes: FormattedNotes; mainIdea: string }[];
  wasFormatting: boolean;
};

const databaseName = "notionpk-workspace";
const storeName = "drafts";
const key = "current";
const maxAgeMs = 14 * 24 * 60 * 60 * 1000;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") { reject(new Error("IndexedDB unavailable")); return; }
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const database = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(storeName, mode);
      const request = action(transaction.objectStore(storeName));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

export async function saveWorkspaceDraft(draft: Omit<WorkspaceDraft, "version" | "savedAt">) {
  await run("readwrite", (store) => store.put({ ...draft, version: 1, savedAt: Date.now() }, key));
}

export async function loadWorkspaceDraft(): Promise<WorkspaceDraft | null> {
  const draft = await run<WorkspaceDraft | undefined>("readonly", (store) => store.get(key));
  if (!draft || draft.version !== 1 || Date.now() - draft.savedAt > maxAgeMs) return null;
  return draft;
}

export async function clearWorkspaceDraft() {
  await run("readwrite", (store) => store.delete(key));
}
