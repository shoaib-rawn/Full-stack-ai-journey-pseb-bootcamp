# Day 11 — Structured Notes Editor

## Controlled input kya hai?
React state input ki value rakhti hai. User type karta hai to `onChange` state update karta hai.

```tsx
<input value={title} onChange={(event) => setTitle(event.target.value)} />
```

## Editor headings, paragraphs aur bullets kaise preserve karta hai?
Har section mein heading aur do separate fields hain. Blank lines paragraphs divide karti hain aur har bullet ki apni line hoti hai. Apply edits updated structured notes parent ko deta hai. Cancel se draft changes discard hote hain.

## Undo kaise kaam karta hai?
Apply se pehle previous notes snapshot rakhte hain. Undo last applied edit restore karta hai. PDF aur Save draft current applied version use karte hain.
