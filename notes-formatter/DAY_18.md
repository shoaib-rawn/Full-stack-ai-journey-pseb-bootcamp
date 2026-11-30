# Day 18 — Release QA aur interview

## Public demo ka short walkthrough?
PDF upload karo, style select karo, Gemini se notes banao, source citation ke saath question poochho, notes edit karo aur PDF download karo. Sign in karke same draft aur downloadable history reopen dikhao.

## Performance kahan improve ki?
PDF compression browser mein hoti hai. Long documents chhote parts mein format hote hain. RAG prompt mein relevant excerpts jaate hain. History account-scoped hai aur paginated hai.

## Release check kya hai?
Hosted preview par mobile, login, ownership, AI quota, formatting, edit aur download verify karo. Production deployment ke baad fresh smoke test run karo aur provider errors/cost monitor karo. Core flow fail ho to last working deployment par roll back karo.

## Current limitations?
Scanned image text ke liye OCR chahiye. Unicode fallback lines PDF mein image hoti hain. Browser tab band hone par in-progress formatting state clear ho jati hai.

## Launch status
The public Vercel homepage is available. Hosted PDF extraction, Gemini formatting and document Q&A were checked on protected Preview. Hosted sign-in and private history still need the Preview origin authorized on the Neon development branch and a signed-in smoke test. The public release needs its own configuration.
