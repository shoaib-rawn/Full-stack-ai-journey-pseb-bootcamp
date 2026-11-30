# Day 9 — Groq API aur LLM Basics

**API key kahan?** `.env.local` mein `GROQ_API_KEY` rakho. Next.js ka server route key read karta hai. Browser sirf `/api/format` ko request bhejta hai, aur app button ke paas batati hai ke extracted text Groq ko jayega.

```ts
const apiKey = process.env.GROQ_API_KEY;
const model = process.env.GROQ_MODEL || "openai/gpt-oss-20b";
```

**Token, context window aur attention?** Token text ka model-readable unit hai. Context window model ke available token budget ko describe karti hai. Attention model ko doosre tokens ki relevant information use karne mein madad deti hai. App ki 16,000-character cap ek separate MVP limit hai. Characters aur tokens ka fixed ratio nahi hota.

**Provider issues kaise handle hote hain?** Missing key par 503, quota/rate limit par 429, timeout par 504 aur bad provider output par 502. Source preview available rehta hai. Live request test ke liye valid Groq key chahiye.
