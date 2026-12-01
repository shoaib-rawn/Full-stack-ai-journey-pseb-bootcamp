import type { FormattedNotes } from "./notes";

export const maxWorkCharacters = 60_000;
export type WorkMode = "calculate" | "study";
export type WorkSource = { label: string; excerpt: string };
export type WorkResult = { notes: FormattedNotes; sources: WorkSource[] };

type Evidence = { passage: number; quote: string };
const evidenceFields = { passage: { type: "integer" }, quote: { type: "string" } };

export const workSchemas = {
  calculate: {
    type: "object", required: ["ready", "reason", "items"],
    properties: {
      ready: { type: "boolean" }, reason: { type: "string" },
      items: { type: "array", items: { type: "object", required: ["label", "amount", "unit", "passage", "quote"],
        properties: { label: { type: "string" }, amount: { type: "string" }, unit: { type: "string" }, ...evidenceFields } } },
    },
  },
  study: {
    type: "object", required: ["title", "topics", "quiz"],
    properties: {
      title: { type: "string" },
      topics: { type: "array", items: { type: "object", required: ["heading", "summary", "passage", "quote"],
        properties: { heading: { type: "string" }, summary: { type: "string" }, ...evidenceFields } } },
      quiz: { type: "array", items: { type: "object", required: ["question", "answer", "passage", "quote"],
        properties: { question: { type: "string" }, answer: { type: "string" }, ...evidenceFields } } },
    },
  },
};

const clean = (text: string) => text.normalize("NFKC").replace(/\s+/gu, " ").trim();
const textValue = (value: unknown, max: number) => typeof value === "string" && !!value.trim() && value.length <= max;
const currencies: Record<string, string> = { rs: "PKR", "rs.": "PKR", pkr: "PKR", usd: "USD", eur: "EUR", gbp: "GBP", inr: "INR", "$": "$", "€": "EUR", "£": "GBP", "₹": "INR" };
const zero = BigInt(0);
const precision = BigInt(10_000);

function exactEvidence(evidence: Evidence, passages: WorkSource[]) {
  if (!Number.isInteger(evidence.passage) || !textValue(evidence.quote, 500)) throw new Error("Invalid evidence");
  const source = passages[evidence.passage - 1];
  const quote = clean(evidence.quote);
  if (!source || !clean(source.excerpt).includes(quote)) throw new Error("A quoted source could not be verified.");
  return { label: source.label, excerpt: quote };
}

function amountToUnits(raw: string) {
  const amount = raw.replace(/[−]/g, "-");
  if (!/^-?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,4})?$/.test(amount)) throw new Error("Ambiguous number format");
  const [whole, fraction = ""] = amount.replace(/,/g, "").split(".");
  const units = BigInt(whole.replace(/^-/, "")) * precision + BigInt(fraction.padEnd(4, "0"));
  return whole.startsWith("-") ? -units : units;
}

function formatUnits(units: bigint) {
  const abs = units < zero ? -units : units;
  const fraction = String(abs % precision).padStart(4, "0").replace(/0+$/, "");
  return `${units < zero ? "-" : ""}${(abs / precision).toLocaleString("en-US")}${fraction ? "." + fraction : ""}`;
}

export function buildWorkResult(mode: WorkMode, output: unknown, passages: WorkSource[]): WorkResult | { clarification: string } {
  if (!output || typeof output !== "object") throw new Error("Invalid model output");
  const sources: WorkSource[] = [];
  const cite = (item: Evidence) => {
    const source = exactEvidence(item, passages);
    const existing = sources.findIndex((entry) => entry.label === source.label && entry.excerpt === source.excerpt);
    if (existing !== -1) return existing + 1;
    return sources.push(source);
  };
  const data = output as Record<string, unknown>;
  if (mode === "calculate") {
    if (data.ready === false && textValue(data.reason, 800)) return { clarification: String(data.reason) };
    if (data.ready !== true || !Array.isArray(data.items) || !data.items.length || data.items.length > 40) throw new Error("Missing calculation inputs");
    let sum = zero;
    let unit: string | undefined;
    const seen = new Set<string>();
    const bullets = data.items.map((item) => {
      if (!item || !textValue(item.label, 150) || !textValue(item.amount, 32) || typeof item.unit !== "string" || item.unit.length > 12) throw new Error("Invalid calculation input");
      const citation = cite(item);
      const quote = sources[citation - 1].excerpt;
      const amount = String(item.amount).trim();
      const rawUnit = String(item.unit).trim();
      // Reject amounts that are just substrings of a larger number.
      const escaped = amount.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (!new RegExp(`(?<![\\d.,+−-])${escaped}(?!\\d|[.,]\\d)`, "u").test(quote)) throw new Error("Unverified amount");
      const normalizedUnit = currencies[rawUnit.toLowerCase()] ?? (rawUnit ? rawUnit.toUpperCase() : "");
      if (rawUnit && !quote.toLowerCase().includes(rawUnit.toLowerCase())) throw new Error("Unverified unit");
      if (unit !== undefined && unit !== normalizedUnit) throw new Error("Mixed units");
      unit = normalizedUnit;
      const key = JSON.stringify([item.passage, quote, amount]);
      if (seen.has(key)) throw new Error("Repeated calculation input");
      seen.add(key);
      const units = amountToUnits(amount);
      sum += units;
      return `${String(item.label).trim()} — ${formatUnits(units)}${unit ? " " + unit : ""} [${citation}]`;
    });
    return { sources, notes: { title: "Calculation report", sections: [
      { heading: "Total", paragraphs: [`${formatUnits(sum)}${unit ? " " + unit : ""}`], bullets: [] },
      { heading: "Inputs included in the sum", paragraphs: [], bullets },
    ] } };
  }

  if (!textValue(data.title, 150) || !Array.isArray(data.topics) || !data.topics.length || data.topics.length > 6 ||
    !Array.isArray(data.quiz) || !data.quiz.length || data.quiz.length > 6) throw new Error("Invalid study pack");
  const sections: FormattedNotes["sections"] = data.topics.map((item) => {
    if (!item || !textValue(item.heading, 150) || !textValue(item.summary, 700)) throw new Error("Invalid study topic");
    return { heading: item.heading, paragraphs: [`${item.summary} [${cite(item)}]`], bullets: [] };
  });
  const questions: string[] = [];
  const answers: string[] = [];
  for (const item of data.quiz) {
    if (!item || !textValue(item.question, 300) || !textValue(item.answer, 500)) throw new Error("Invalid quiz item");
    questions.push(item.question);
    answers.push(`${item.answer} [${cite(item)}]`);
  }
  sections.push({ heading: "Practice questions", paragraphs: [], bullets: questions },
    { heading: "Answer key", paragraphs: [], bullets: answers });
  return { sources, notes: { title: String(data.title), sections } };
}
