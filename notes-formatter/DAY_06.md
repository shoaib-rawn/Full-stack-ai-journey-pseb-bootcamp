# Day 6 — Tailwind, Responsive UI aur Accessibility

**Tailwind utility kya hai?** Ek class ek common style apply karti hai. `flex flex-wrap gap-2` se action row wrap ho sakti hai. `sm:gap-3` se wider screen par gap badhta hai. PostCSS build ke waqt used utilities ki CSS generate karta hai.

**Existing CSS aur Tailwind saath kyun?** Existing stylesheet layout aur visual design sambhalti hai. Naye formatting controls ke spacing, responsive wrap aur disabled appearance ke liye utilities use ki hain.

**Keyboard aur screen reader kaise handle hote hain?** Real buttons Tab aur Enter/Space se kaam karte hain. Selected style button `aria-pressed` use karta hai aur `role="status"` processing feedback announce karta hai. Existing reduced-motion rule animated heading ko disable karta hai.

```tsx
<button className="rounded-lg px-4 py-2.5 disabled:opacity-60" disabled={formatting}>
  {formatting ? "Formatting…" : "Format with AI"}
</button>
```
