# Day 5 — Next.js aur TypeScript Interview Questions

## 1. React aur Next.js mein kya farq hai?
React UI components aur state handle karti hai. Next.js React ke upar routing, rendering aur production build provide karta hai.

## 2. App Router mein `/` route kaise banta hai?
`app/page.tsx` home page render karti hai. `app/layout.tsx` shared HTML shell, page metadata aur global CSS provide karti hai.

## 3. Components `components/` mein kyun rakhe?
Route ka code short rehta hai. Upload box, style selector aur preview ko alag files mein read aur reuse kar sakte hain.

## 4. `"use client"` kaam kahan aata hai?
`NotesWorkspace` ko state, button events aur browser ka file picker chahiye, isliye woh client boundary hai. Uske imported UI components bhi client side interactions mein participate karte hain.

## 5. TypeScript humein kya check karke deta hai?
Build se pehle data ki shape aur props check karta hai. `Format` type sirf `clean`, `study` aur `revision` allow karti hai. Typo ho to type checker bata deta hai.

## 6. `FileDetails | null` kyun hai?
File choose ho to metadata object hota hai. Selection se pehle ya Remove ke baad `null` hota hai. UI object milne par hi file details render karti hai.

## 7. TypeScript ke bawajood file validation kyun chahiye?
Types developer ke code ko check karti hain. User ki file ka actual extension, size aur empty content runtime mein check hota hai.
