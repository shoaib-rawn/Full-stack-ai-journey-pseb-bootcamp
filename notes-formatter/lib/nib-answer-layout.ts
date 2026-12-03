export type AnswerBlock =
  | { kind: "heading" | "paragraph"; text: string }
  | { kind: "table"; headers: string[]; rows: string[][] };

const clean = (text: string) => text.replace(/\*\*([^*]+)\*\*|__([^_]+)__|`([^`]+)`/g,
  (_, a, b, c) => a ?? b ?? c).replace(/\s*\[\d+\](?:,\s*(?=\[\d+\]))?/g, "").trim();
const cells = (line: string) => line.trim().replace(/^\||\|$/g, "").split("|").map(clean);
const labeled = (line: string) => line.match(/^\s*(?:\d+[.)]|[-*•])\s+(.{1,80}?):\s*(.+)$/u);

export function layoutNibAnswer(answer: string): AnswerBlock[] {
  const lines = answer.split(/\r?\n/);
  const blocks: AnswerBlock[] = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i++].trim();
    if (!line) continue;
    const headers = cells(line);
    const separator = lines[i] ? cells(lines[i]) : [];
    if (headers.length >= 2 && separator.length === headers.length && separator.every((s) => /^:?-{3,}:?$/.test(s))) {
      i++;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes("|") && cells(lines[i]).length === headers.length) rows.push(cells(lines[i++]));
      if (rows.length) { blocks.push({ kind: "table", headers, rows }); continue; }
    }
    const first = labeled(line);
    if (first) {
      const rows = [[clean(first[1]), clean(first[2])]];
      while (i < lines.length) {
        const nextIndex = lines[i].trim() ? i : i + 1;
        const next = labeled(lines[nextIndex] ?? "");
        if (!next) break;
        rows.push([clean(next[1]), clean(next[2])]);
        i = nextIndex + 1;
      }
      if (rows.length > 1) { blocks.push({ kind: "table", headers: ["Category", "Details"], rows }); continue; }
    }
    const heading = line.match(/^#{1,6}\s+(.+)$/);
    const value = clean(heading ? heading[1] : line);
    if (value) blocks.push({ kind: heading ? "heading" : "paragraph", text: value });
  }
  return blocks;
}
