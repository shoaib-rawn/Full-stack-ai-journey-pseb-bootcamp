# Day 17 — Vercel preview aur configuration

## Preview aur production mein kya farq hai?
Preview URL par deployment verify karte hain. Production public release ko serve karti hai. Har environment ki server secrets aur database branch alag configure kar sakte hain.

## Secrets kahan set karne hain?
Vercel project ke Preview settings mein Gemini, development database, Neon Auth aur private storage environment variables set karo. Production mein dedicated live branch aur credentials use karo. Variable names [README](README.md) mein hain.

## Preview par kya verify karna hai?
Protection enable ho aur signed-out private preview blocked ho. Sign-in karke PDF extraction, Gemini, draft reopen aur downloaded file access test karo. Doosre account ko private draft aur download access deny hona chahiye.

## Vercel ka request limit kyun matter karta hai?
App PDF/DOCX ko 4 MiB tak rakhti hai. Multipart form ke headers bhi request payload mein aate hain. [Vercel Functions limits](https://vercel.com/docs/functions/limitations)

## Preview mein PDF extraction 500 kyun de rahi thi?
PDF.js ko runtime par canvas native package aur worker file chahiye thi. Vercel function trace mein in files ko include kiya. Phir protected Preview par synthetic PDF upload, extraction aur Gemini formatting pass hue. Signed-out Preview access redirect hua.
