# Day 16 — QA aur debugging

## Upload limits kahan check hoti hain?
UI immediate feedback deti hai. Server PDF/DOCX ka size aur file signature verify karta hai. Client validation bypass ho sakti hai isliye API checks bhi zaroori hain.

## Compression ka test kaise karte hain?
Original aur compressed byte count compare karo, phir PDF reopen karke page count aur extracted text compare karo. 46-page sample 4.37 se 3.58 MiB hua aur text match hua. Unicode export mein browser fonts se rendered lines images hoti hain.

## RAG test kya hona chahiye?
Known fact ke liye answer aur citation check karo. Missing fact par source-based mode ko uncertainty show karni chahiye. Explain mode general knowledge use karta hai.

## Regression checks
- Local smoke test passed for PDF/DOCX extraction, corrupt PDF, invalid formatting input, signed-out history protection, Clean/Study/Revision, and document Q&A with a citation.
- Concurrent requests at the daily AI cap returned HTTP 429 with `Retry-After`. The counter did not increment.
- Mobile preview, keyboard interaction, formatting cancellation, editor changes, and actual browser download remain manual checks before public launch.
