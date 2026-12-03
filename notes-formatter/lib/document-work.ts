import type { FormattedNotes } from "./notes";

export const maxWorkCharacters = 60_000;
export type WorkMode = "calculate" | "study" | "order" | "kpi";
export const requestsOneOfEach = /\b(?:in\s*sab\s*(?:ka|ki|ko)|all (?:these|listed) items|one (?:pack )?of each)\b/iu;
export type WorkSource = { label: string; excerpt: string };
export type Dashboard = {
  metrics: { label: string; value: string }[];
  rows: { label: string; value: string; magnitude: number; negative: boolean; citation: number }[];
};
export type OrderLine = { item: string; quantity: string; catalogPrice: string; breakdown: string; amount: string; citation: number };
export type WorkResult = { notes: FormattedNotes; sources: WorkSource[]; dashboard?: Dashboard; order?: OrderLine[] };

type Evidence = { passage: number; quote: string };
const evidenceFields = { passage: { type: "integer" }, quote: { type: "string" } };

export const workSchemas = {
  order: {
    type: "object", required: ["items", "unmatched"],
    properties: {
      unmatched: { type: "array", items: { type: "string" } },
      items: { type: "array", items: { type: "object", required: [
        "label", "requested", "requestedUnit", "amount", "currency", "basis", "basisUnit", "rate", "passage", "quote",
      ], properties: {
        label: { type: "string" }, requested: { type: "string" }, requestedUnit: { type: "string" },
        amount: { type: "string" }, currency: { type: "string" }, basis: { type: "string" },
        basisUnit: { type: "string" }, rate: { type: "boolean" }, ...evidenceFields,
      } } },
    },
  },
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

const escapePattern = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function containsNumber(text: string, amount: string) {
  return new RegExp(`(?<![\\d.,+−-])${escapePattern(amount)}(?!\\d|[.,]\\d)`, "u").test(text);
}

function quantity(amount: string, unit: string) {
  const normalized = unit.toLowerCase().replace(/\./g, "").trim();
  const value = amountToUnits(amount);
  if (value <= zero) throw new Error("Quantity must be positive");
  if (/^(?:l|lit(?:er|re|ter)s?)$/i.test(normalized)) return { family: "volume", value: value * BigInt(1000) };
  if (/^(?:ml|millilit(?:er|re)s?)$/i.test(normalized)) return { family: "volume", value };
  if (/^(?:pc|pcs|piece|pieces|unit|units|)$/.test(normalized)) return { family: "count", value };
  throw new Error("Unsupported quantity unit");
}

export function buildWorkResult(mode: WorkMode, output: unknown, passages: WorkSource[], request = ""): WorkResult | { clarification: string } {
  if (!output || typeof output !== "object") throw new Error("Invalid model output");
  const sources: WorkSource[] = [];
  const cite = (item: Evidence) => {
    const source = exactEvidence(item, passages);
    const existing = sources.findIndex((entry) => entry.label === source.label && entry.excerpt === source.excerpt);
    if (existing !== -1) return existing + 1;
    return sources.push(source);
  };
  const data = output as Record<string, unknown>;
  if (mode === "order") {
    if (!Array.isArray(data.items) || data.items.length > 30 || !Array.isArray(data.unmatched) || data.unmatched.length > 30 ||
      !data.unmatched.every((item) => textValue(item, 180))) throw new Error("Invalid order");
    const pending: string[] = data.unmatched.map((item: string) => {
      const terms = [...new Set(item.toLowerCase().match(/\p{L}+/gu) ?? [])]
        .filter((word) => word.length > 2 && !/^(?:liters?|litres?|litters?|milliliters?|millilitres?|please|want|buy|order|purchase|pack|packs|qty|pcs)$/.test(word));
      if (terms.length < 2) return item;
      const candidates = passages.flatMap(({ excerpt }, index) => excerpt.split(/\r?\n/).flatMap((line) => {
        const words = new Set(line.toLowerCase().match(/\p{L}+/gu) ?? []);
        return line.length <= 240 && /\d/.test(line) && terms.every((term) => words.has(term))
          ? [{ passage: index + 1, quote: line }] : [];
      }));
      return candidates.length === 1
        ? `${item} — possible catalog match: ${clean(candidates[0].quote)} [${cite(candidates[0])}]. Confirm the size or pack count.`
        : item;
    });
    const orderLines: OrderLine[] = [];
    const seen = new Set<string>();
    const totals = new Map<string, bigint>();
    let proportional = false;
    const requestText = clean(request);
    const oneOfEach = requestsOneOfEach.test(requestText);
    const customer = requestText.match(/\b(?:mera naam|my name is)\s+([\p{L}][\p{L} .'-]{0,39}?)(?=\s+(?:he|hai|hun|hoon)\b|[,.!?]|$)/iu)?.[1]?.trim();
    for (const item of data.items) {
      if (!item || !textValue(item.label, 150) || !textValue(item.requested, 32) || !textValue(item.amount, 32) ||
        typeof item.currency !== "string" || item.currency.length > 12 || !textValue(item.basis, 32) || !textValue(item.basisUnit, 16) ||
        typeof item.requestedUnit !== "string" || item.requestedUnit.length > 16 || typeof item.rate !== "boolean") {
        throw new Error("Invalid order line");
      }
      const citation = cite(item);
      const quote = sources[citation - 1].excerpt;
      const currency = item.currency === "" ? "" :
        Object.hasOwn(currencies, item.currency.toLowerCase()) ? currencies[item.currency.toLowerCase()] : undefined;
      const requestUnit = escapePattern(item.requestedUnit.trim());
      const requestQuantity = `${escapePattern(item.requested)}${requestUnit ? `\\s*${requestUnit}(?!\\p{L})` : ""}`;
      const namedPack = oneOfEach && item.requested === "1" && /^pack$/i.test(item.requestedUnit) &&
        requestText.toLowerCase().includes(clean(item.label).toLowerCase());
      if (currency === undefined || !quote.toLowerCase().includes(item.currency.toLowerCase()) || !containsNumber(quote, item.amount) ||
        (!namedPack && !new RegExp(`(?<![\\d.,+−-])${requestQuantity}(?!\\d|[.,]\\d)`, "iu").test(requestText))) {
        throw new Error("Unverified order price or quantity");
      }
      const basisUnit = escapePattern(item.basisUnit);
      const basisQuantity = `${escapePattern(item.basis)}\\s*${basisUnit}(?!\\p{L})`;
      const perUnit = item.basis === "1" && item.rate && new RegExp(`(?:/|\\bper\\s+)\\s*${basisUnit}(?!\\p{L})`, "iu").test(quote);
      if (!perUnit && !new RegExp(`(?<![\\d.,])${basisQuantity}`, "iu").test(quote)) throw new Error("Unverified catalog size");
      const basis = quantity(item.basis, item.basisUnit);
      const needed = namedPack ? basis : quantity(item.requested, item.requestedUnit);
      const amount = amountToUnits(item.amount);
      if (amount < zero) throw new Error("Invalid price");
      const label = String(item.label).trim();
      const key = label.toLowerCase();
      if (seen.has(key)) throw new Error("Duplicate order item");
      seen.add(key);
      const requestSize = namedPack ? `1 pack (${item.basis} ${item.basisUnit})` :
        `${item.requested}${item.requestedUnit ? " " + item.requestedUnit : ""}`;
      const rate = `${currency ? currency + " " : ""}${formatUnits(amount)} / ${item.basis} ${item.basisUnit}`;
      if (needed.family !== basis.family || (!perUnit && needed.value % basis.value !== zero)) {
        pending.push(`${label} — requested ${requestSize}; catalog lists ${rate} [${citation}]. Confirm a matching size or pack count.`);
        continue;
      }
      proportional ||= perUnit && needed.value % basis.value !== zero;
      // Round the prorated line amount to two decimal places before adding it.
      const divisor = basis.value * BigInt(100);
      const lineAmount = ((amount * needed.value + divisor / BigInt(2)) / divisor) * BigInt(100);
      totals.set(currency, (totals.get(currency) ?? zero) + lineAmount);
      const count = needed.value / basis.value;
      const price = `${currency ? currency + " " : ""}${formatUnits(amount)}`;
      const breakdown = perUnit
        ? needed.value % basis.value === zero ? `${count} × ${price}` : `${requestSize} at ${rate}`
        : `${count} ${count === BigInt(1) ? "pack" : "packs"} × ${price}`;
      orderLines.push({ item: label, quantity: requestSize, catalogPrice: rate, breakdown,
        amount: `${currency ? currency + " " : ""}${formatUnits(lineAmount)}`, citation });
    }
    if (!orderLines.length && !pending.length) return { clarification: "Which products and quantities should I include?" };
    const sections: FormattedNotes["sections"] = [];
    if (customer) sections.push({ heading: "Customer", paragraphs: [customer], bullets: [] });
    if (orderLines.length) sections.push({ heading: "Order details", paragraphs: [], bullets: orderLines.map((line) =>
      `${line.item} — ${line.quantity} · ${line.catalogPrice} · ${line.breakdown} = ${line.amount} [${line.citation}]`) },
      { heading: pending.length ? "Subtotal for confirmed sizes" : "Estimated total",
        paragraphs: [...totals].map(([currency, amount]) => currency ? `${currency} ${formatUnits(amount)}` : `${formatUnits(amount)} (currency not stated)`), bullets: [] });
    if (pending.length) sections.push({ heading: "Needs confirmation", paragraphs: [], bullets: pending });
    sections.push({ heading: "Status", paragraphs: [oneOfEach ? "Estimate assumes one listed pack per requested item without a separate quantity." : "",
      proportional
      ? "Payment unverified. Totals use proportional pricing where the catalog gives a unit rate. Confirm the price with the seller."
      : "Payment unverified. This estimate uses the catalog prices."].filter(Boolean), bullets: [] });
    return { sources, order: orderLines, notes: { title: "Order estimate", sections } };
  }
  if (mode === "calculate" || mode === "kpi") {
    if (data.ready === false && textValue(data.reason, 800)) return { clarification: String(data.reason) };
    if (data.ready !== true || !Array.isArray(data.items) || !data.items.length || data.items.length > 40) throw new Error("Missing calculation inputs");
    let sum = zero;
    let unit: string | undefined;
    const seen = new Set<string>();
    const values: { label: string; amount: bigint; citation: number }[] = [];
    const bullets = data.items.map((item) => {
      if (!item || !textValue(item.label, 150) || !textValue(item.amount, 32) || typeof item.unit !== "string" || item.unit.length > 12) throw new Error("Invalid calculation input");
      const citation = cite(item);
      const quote = sources[citation - 1].excerpt;
      const amount = String(item.amount).trim();
      const rawUnit = String(item.unit).trim();
      // Reject amounts that are just substrings of a larger number.
      if (!containsNumber(quote, amount)) throw new Error("Unverified amount");
      const normalizedUnit = currencies[rawUnit.toLowerCase()] ?? (rawUnit ? rawUnit.toUpperCase() : "");
      if (rawUnit && !quote.toLowerCase().includes(rawUnit.toLowerCase())) throw new Error("Unverified unit");
      if (unit !== undefined && unit !== normalizedUnit) throw new Error("Mixed units");
      unit = normalizedUnit;
      const key = JSON.stringify([item.passage, quote, amount]);
      if (seen.has(key)) throw new Error("Repeated calculation input");
      seen.add(key);
      const units = amountToUnits(amount);
      sum += units;
      values.push({ label: String(item.label).trim(), amount: units, citation });
      return `${String(item.label).trim()} — ${formatUnits(units)}${unit ? " " + unit : ""} [${citation}]`;
    });
    if (mode === "kpi") {
      const count = BigInt(values.length);
      const min = values.reduce((a, b) => a.amount <= b.amount ? a : b);
      const max = values.reduce((a, b) => a.amount >= b.amount ? a : b);
      const absolute = (value: bigint) => value < zero ? -value : value;
      const largestMagnitude = absolute(min.amount) > absolute(max.amount) ? absolute(min.amount) : absolute(max.amount);
      const average = ((absolute(sum) + count / BigInt(2)) / count) * (sum < zero ? BigInt(-1) : BigInt(1));
      const display = (value: bigint) => `${formatUnits(value)}${unit ? " " + unit : ""}`;
      const metrics = [
        { label: "Entries", value: String(values.length) }, { label: "Total", value: display(sum) },
        { label: "Average", value: display(average) }, { label: "Highest", value: display(max.amount) },
        { label: "Lowest", value: display(min.amount) },
      ];
      const rows = values.map(({ label, amount, citation }) => ({
        label, value: display(amount), citation, negative: amount < zero,
        magnitude: largestMagnitude === zero ? 0 : Number(absolute(amount) * BigInt(1000) / largestMagnitude) / 10,
      }));
      return { sources, dashboard: { metrics, rows }, notes: { title: "Document KPI dashboard", sections: [
        { heading: "Key indicators", paragraphs: [], bullets: metrics.map(({ label, value }) => `${label}: ${value}`) },
        { heading: "Source-checked inputs", paragraphs: [], bullets },
      ] } };
    }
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
