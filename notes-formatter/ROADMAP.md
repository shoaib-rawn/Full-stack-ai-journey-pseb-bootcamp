# NeatNotes - 18-Day Learning & Project Roadmap

**Maqsad:** iLovePDF jaisa simple, visual notes tool banana aur saath web/AI skills seekhna.
**Daily timetable:** Har session mein 2 project milestones ka target. Har milestone ke liye 45 min concept aur interview Q&A, 1 ghanta 45 min app par kaam, aur 30 min testing. Is pace par ek full session takriban 6 ghante ka hai.
**Current status:** Day 13 tak implementation ready hai. Gemini formatting/chat, structured editing, PDF download/compression aur local SQLite draft storage available hain.
**Day 14** optional login, account drafts aur download history development branch par tayyar hain. Local API checks mein sign-up, sign-in, draft reopen, download history, cross-account isolation aur sign-out pass hue. Day 11–14 ke interview notes project root mein hain.

**Days 15–18:** [AI limits and cancellation](DAY_15.md), [QA](DAY_16.md), [Vercel preview](DAY_17.md), and [release and interview notes](DAY_18.md). Formatting resumes incomplete parts in the same browser session. Local API smoke tests passed. Hosted account and release checks are tracked separately.

## Final user flow

File choose -> Format choose -> AI formatting -> Preview/edit -> PDF size ->
Compress ya Skip -> Download document -> Home.

- Input: text-based PDF, DOCX aur TXT. Output: PDF.
- Formats: Clean Notes, Study Notes aur Revision Sheet.
- Interface: kam text, clear icons, short labels aur meaningful animations.
- Main action pehli screen par samajh aaye. Mobile par ek waqt mein ek panel;
  chhoti screen ya zoom par controls chhupane ke bajaye scrolling allow ho.
- Compression optional aur free hogi; actual result hi show hoga.
- OCR/scanned documents, document chat, collaboration, payments aur ads later phases hain.

## Daywise plan

| Day | Skill seekhni hai | Practical kaam | Complete kab hoga? |
| --- | --- | --- | --- |
| **1** | HTML structure, CSS layout, JavaScript events aur DOM | Simple upload UI, visual format cards, sample preview | File selection/remove aur sample switching work karein; basic roles explain kar sako. **Practical ready.** |
| **2** | JavaScript variables, functions, arrays aur objects | Existing file-selection code samajhna; file metadata ko reusable functions mein organize karna | Naam, extension aur size kaise nikalte hain, khud explain aur modify kar sako. **Code aur interview notes ready; understanding pending.** |
| **3** | Conditions, events, promises, `async/await`, errors | Type/size validation samajhna; TXT content ka actual local preview | Valid TXT read ho; empty, unsupported aur oversized files par clear feedback aaye. |
| **4** | React components, props aur state | Existing UI ko UploadBox, FormatSelector aur Preview components mein migrate karna | Same interactions React state se chalein; direct DOM edits par depend na hon. |
| **5** | Next.js structure, TypeScript types, client/server boundary | React UI ko Next.js app mein integrate karna; document/format state type karna | App locally run/build ho; file se preview tak flow stable ho. |
| **6** | Tailwind, responsive design, accessibility aur motion | Compact screen polish; keyboard focus, labels, mobile panel switch | Desktop/mobile par main action clear ho; keyboard aur reduced-motion mode usable hon. |
| **7** | HTTP, backend endpoints, JSON, status codes | Frontend ko processing endpoint se connect karna; server validation | Valid request ka response aur invalid request ka meaningful error show ho; fake AI output na ho. |
| **8** | PDF/DOCX parsing, text extraction aur file limits | Text-based PDF aur DOCX ka text extract karna aur PDF page references preserve karna | Supported files ka readable preview aaye; scanned, encrypted/corrupt ya empty input handle ho. |
| **9** | Groq API, secret keys, token usage aur cost | Pehla real AI formatting request backend se chalana; provider aur model configurable rakhna | Actual formatted response aaye; key browser mein expose na ho; timeout/error handle ho. |
| **10** | Prompt engineering, structured output aur validation | Teen formats ke reliable document blocks banana | Headings/lists/tables valid hon; formatting source meaning preserve kare; summary mode clearly labelled ho. |
| **11** | Rich-text editor, controlled state aur undo | Generated notes ko edit karna; title, headings, lists aur tables support | User edits retain hon aur export ke liye latest edited content available ho. |
| **12** | PDF generation, compression, sizes, download state machine | Approved optional free compression/download flow implement karna | Compress aur Skip dono se valid PDF mile; real savings, animations aur home return work karein. |
| **13** | SQL, tables, queries aur persistence | Notes/document records aur processing status database mein save karna | Development records reload ke baad recover hon; private data public access se expose na ho. |
| **14** | Authentication, authorization aur private file storage | Account-based history, private uploads aur ownership checks | User sirf apne documents access kare; doosre user ki ID se access reject ho. |
| **15** | Background jobs, retries, cancellation aur usage limits | Long-file processing status, retry aur bounded guest/AI usage | Failed job retry ho; duplicate clicks duplicate work na karein; stale result current notes overwrite na kare. |
| **16** | Testing, debugging aur edge cases | Full upload-to-download flow test karna | TXT/PDF/DOCX, long notes, errors, both download choices aur mobile cases pass hon. |
| **17** | Git/GitHub, Vercel deployment aur environment variables | Preview deployment; production services configure karna | Preview URL par real parsing, AI, saved notes aur downloads work karein; secrets protected hon. |
| **18** | Performance, final QA aur project explanation | Remaining bugs fix; public launch; README/demo prepare | Public Vercel URL verified ho aur tum architecture, tradeoffs aur limitations explain kar sako. |

## Day 12 - confirmed download experience

1. User apne notes finish karke Download choose kare.
2. Generated PDF ka real size show ho: "Your document is 2.4 MB. Compress for free?"
3. **Compress** ya **Skip** ka choice mile.
4. Compress par real optimization ho; success par congratulations animation,
   before/after sizes aur actual percentage saved show ho.
5. Size kam na ho to original retain ho; fake savings ya success claim na ho.
6. Skip par original generated PDF retain ho aur step **Skipped** mark ho.
7. Final **Download document** button appear ho.
8. Download initiate ho, success feedback aaye aur app home par return kare.

Step indicator: **Notes -> Size -> Compress/Skip -> Download**.
Completed steps green checks dikhayen; animations actual sequence follow karein.
Browser disk-save completion reliably detect nahi karta, is liye home return
download initiation ke baad hoga. Details aur acceptance checks:
[Day 12 approved requirements](docs/DAY_12_DOWNLOAD_FLOW.md).

Day 12 mein oversized uploads ke liye bhi free compression offer add karo. Supported file 10 MB se badi ho to error ke saath short message aur **Compress** button dikhao. Result ka actual size dikhao aur limit ke andar ho to upload continue karne do.

## Daily learning notes ka format

- Har completed day ki `DAY_XX.md` mein sirf us din use huye essential interview
  questions, simple Roman Urdu answers aur project se short examples hon.
- Extra lengthy tutorials/exercises add na karein jab tak user request na kare.
- Interview answers ko actual implemented behaviour ke saath consistent rakhein.
- Practical ready aur learner ki understanding ko separate track karein.
- [Day 1 interview questions](DAY_01.md) is format ka current example hai.

## Working rules

- Aane wale din ka feature sirf roadmap mein likhne se complete mark na karein.
- Day 1 ki HTML/CSS/JS foundation ko React/Next.js migration ke waqt samajh kar reuse karein.
- Upload parsing aur ordinary styling ke liye LLM call zaroori nahi; AI sirf
  content-related actions ke liye use ho.
- Formatting mein content silently delete na ho. Revision/summary ko separate,
  user-selected behaviour rakhein; compression content shortening nahi hai.
- API keys server par, private files private storage mein, ownership checks server par.
- Dependencies aur hosting limits implementation ke din verify karein.
- Public deployment Day 17-18 ka milestone hai. Us se pehle local/preview work rahe.

## Public launch checks (Days 16–18)

- **Day 16 — Test the full flow.** Run real TXT, text-based PDF aur DOCX samples through formatting, editing aur download. Check source facts and sections, mobile preview, both Compress and Skip, invalid files, and AI timeouts. Confirm exported PDFs open and contain the latest edits.
- **Day 17 — Rehearse on protected Vercel Preview.** Configure server secrets and verify signed-out access is blocked. Test account isolation once hosted drafts are available and verify file and AI usage limits. Check that the app explains when extracted text goes to Gemini. Check logs for failures without logging note contents or secrets. Practise rolling back to a known working deployment and record one real debugging example.
- **Day 18 — Launch a limited public beta once checks pass.** Run a fresh upload-to-download test on the production URL after deploying, then monitor errors and AI usage. If a core flow, account isolation, or usage limit fails, keep testing on Preview or roll back the public deployment until the fix passes.

## Interview practice alongside the build

- **Day 9:** Learn tokens, context windows and attention. Explain why long notes are processed in sections and test whether formatting preserves facts.
- **Optional local lab:** Use Ollama to compare two quantizations of the same model on the same note. Record model size, response time and answer quality. Keep this separate from public hosting.
- **Days 17–18:** Be able to explain how you configured Vercel, traced a failure in logs, verified the fix and tested rollback.

## Later backlog

**RAG — Ask my notes:** Launch ke baad pehla AI milestone. Relevant passages dhoond kar Groq se source-based jawab banayenge aur PDF page references dikhayenge jahan available hon. Day 8 ka extraction aur page tracking iski foundation hai.

## V2 — Image to Editable Notes

**Target:** Public beta launch ke takriban 2 mahine baad, OCR quality aur review flow test hone par.

- Screenshots aur printed notes (JPG/PNG) se OCR text nikalo. Original image ke saath editable text dikhao, unclear text flag karo, aur existing PDF export flow reuse karo.
- Clear, blurry aur rotated samples par check karo ke text, paragraphs aur numbers sahi capture hote hain. Scanned PDF support isi OCR foundation par baad mein add ho sakti hai.
- Lab reports aur handwritten prescriptions ka separate prototype synthetic samples par rakho. Values, units aur doses original se verify karo aur unclear fields guess karne ke bajaye flag karo. Real medical uploads ka decision privacy aur human review tayyar hone ke baad lo.

Quizzes, Urdu script support, collaboration, paid plans aur optional ads backlog mein hain.
