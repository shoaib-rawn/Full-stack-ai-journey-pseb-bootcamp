# Day 10 — Prompt Engineering aur Structured Output

**Teen styles kyun?** Clean source ko headings mein organize karta hai, Study definitions aur examples ko group karti hai, aur Revision intentionally key points tak condense karti hai. Har style source document se start hoti hai.

```ts
type FormattedNotes = {
  title: string;
  sections: { heading: string; paragraphs: string[]; bullets: string[] }[];
};
```

**JSON Schema aur TypeScript mein farq?** Groq ka strict schema response ki shape constrain karta hai. TypeScript app ke code ko check karti hai. Runtime guard empty ya invalid response reject karti hai. Schema facts verify nahi karti, isliye result original source ke saath review karo.

**Prompt injection kya hoti hai?** Source document apne andar model ko instructions de sakta hai. API system message source ko data treat karne ko kehta hai. Output React plain text ke taur par render karti hai. Formatted result review ke liye hai.

**Style switch ke waqt pending request ka kya hota hai?** UI old request abort karti hai aur source preview wapas dikhati hai, taake purana result nayi style par apply na ho.
