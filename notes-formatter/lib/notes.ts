import type { Format } from "./types";

export const maxFormatCharacters = 16000;
export type FormattedNotes = {
  title: string;
  sections: { heading: string; paragraphs: string[]; bullets: string[] }[];
};

export function isFormat(value: unknown): value is Format {
  return value === "clean" || value === "study" || value === "revision";
}

export const formatInstructions: Record<Format, string> = {
  clean: "Organize every source section into clear headings and paragraphs. Preserve details, facts, numbers, and examples.",
  study: "Organize all source topics with definitions, explanations, and source examples where available. Preserve details and facts.",
  revision: "Create a concise review sheet using bullets and key facts. Cover the main topics. Condensing is expected for this style.",
};

const strings = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string" && Boolean(item.trim()));

export function isFormattedNotes(value: unknown): value is FormattedNotes {
  if (!value || typeof value !== "object" || !("title" in value) || !("sections" in value)) return false;
  return typeof value.title === "string" && Boolean(value.title.trim()) &&
    Array.isArray(value.sections) && value.sections.length > 0 &&
    value.sections.every((section: unknown) => {
      if (!section || typeof section !== "object") return false;
      const { heading, paragraphs, bullets } = section as Record<string, unknown>;
      return typeof heading === "string" && Boolean(heading.trim()) &&
        strings(paragraphs) && strings(bullets) && Boolean(paragraphs.length + bullets.length);
    });
}

export const notesSchema = {
  type: "object",
  additionalProperties: false,
  required: ["title", "sections"],
  properties: {
    title: { type: "string" },
    sections: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["heading", "paragraphs", "bullets"],
        properties: {
          heading: { type: "string" },
          paragraphs: { type: "array", items: { type: "string" } },
          bullets: { type: "array", items: { type: "string" } },
        },
      },
    },
  },
};

export const sourceNotesSchema = {
  ...notesSchema,
  required: [...notesSchema.required, "mainIdea"],
  properties: { ...notesSchema.properties, mainIdea: { type: "string" } },
};
