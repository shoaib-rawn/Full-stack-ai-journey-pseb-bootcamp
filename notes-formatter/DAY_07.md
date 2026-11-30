# Day 7 — HTTP aur Next.js API

**Route Handler kya hai?** `app/api/extract/route.ts` ka `POST` function `/api/extract` par request handle karta hai. File `FormData` mein aati hai aur backend JSON bhejta hai.

```ts
const body = new FormData();
body.set("file", file);
const response = await fetch("/api/extract", { method: "POST", body });
if (!response.ok) throw new Error("Extraction failed");
```

**Server validation kyun?** Picker ka `accept` hint aur browser checks user experience improve karte hain. API ko file presence, extension, size aur actual parser result khud check karna hota hai.

**Status codes ka farq?** `400` wrong request shape, `413` size limit, `422` file decode ya readable text issue. `fetch` HTTP errors par resolve kar sakta hai, isliye `response.ok` check karte hain.
