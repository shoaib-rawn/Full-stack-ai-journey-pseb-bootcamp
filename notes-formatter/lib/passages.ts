export function splitText(text: string, limit: number): string[] {
  const parts: string[] = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + limit, text.length);
    if (end < text.length) {
      const boundary = Math.max(text.lastIndexOf("\n", end - 1), text.lastIndexOf(" ", end - 1));
      if (boundary >= start + limit / 2) end = boundary + 1;
    }
    const part = text.slice(start, end).trim();
    if (part) parts.push(part);
    start = end;
  }
  return parts;
}

const ignored = new Set("the a an in on of is are be to and or for from what how who why does do did this that tell me about can you explain kya hai hain mujhe batao ka ki ke mein se ko aur par".split(" "));

function terms(text: string) {
  return (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter((word) => word.length > 1 && !ignored.has(word))
    .map((word) => word.length > 4 ? word.replace(/s$/, "") : word);
}

export function documentPassages(text: string) {
  const pages = text.split(/^(\[Page \d+\])\s*$/m);
  const passages = splitText(pages[0], 1800).map((excerpt) => ({ label: "", excerpt }));
  for (let i = 1; i < pages.length; i += 2) {
    for (const excerpt of splitText(pages[i + 1], 1800)) passages.push({ label: pages[i], excerpt });
  }
  return passages.map((passage, index) => ({ ...passage, label: passage.label || `Passage ${index + 1}` }));
}

export function findPassages(text: string, question: string, useOverview = false) {
  const query = new Set(terms(question));
  const ranked = documentPassages(text).map((passage) => {
    const words = new Set(terms(passage.excerpt));
    const score = [...query].filter((word) => words.has(word)).length;
    return { ...passage, score };
  });
  const matches = ranked.filter(({ score }) => score > 0).sort((a, b) => b.score - a.score).slice(0, 4);
  const count = Math.min(4, ranked.length);
  const selected = matches.length || !useOverview ? matches :
    Array.from({ length: count }, (_, i) => ranked[Math.round(i * (ranked.length - 1) / Math.max(1, count - 1))]);
  return selected.map(({ label, excerpt }) => ({ label, excerpt }));
}
