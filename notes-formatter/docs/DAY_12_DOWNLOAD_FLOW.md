# Day 12 - Optional free compression and download

Recorded: 23 November 2026.
Status: implemented in Day 12 using browser-generated PDFs. The exporter currently supports Western fonts.

## User-approved sequence

1. The user finishes creating/editing notes and chooses Download.
2. Generate the final PDF and show its actual size, with an offer to compress
   it for free. Measure this generated document, not the original uploaded file.
3. Present two choices: **Compress** and **Skip**.
4. Compress performs real optimization. Show a processing state and animate
   the transition. Do not show an invented progress percentage.
5. When compression reduces size, show a congratulations animation, original
   size, compressed size and actual percentage saved:
   `(originalBytes - compressedBytes) / originalBytes * 100`.
6. If compression does not reduce size, keep the original PDF and explain that
   no smaller version was obtained. Do not celebrate nonexistent savings.
   On failure, preserve the original and allow retry or skip.
7. Skip keeps the original generated PDF and marks compression **Skipped**.
8. After compression or skip, show the final **Download document** button.
9. Trigger a normal browser download to the user's device. Show brief success
   feedback, then return to the app's home screen. Provide a fallback download
   link on the home screen for the current session if the browser blocks it.

## Experience and constraints

- Output choice confirmed by user: PDF, from PDF/DOCX/TXT notes.
- Compression is optional and free; never silently apply it before the choice.
- Preserve the completed notes and readability. Do not remove content or
  summarize text merely to claim a smaller file. Keep the original available
  during processing and until the download has been triggered.
- Step indicator: Notes -> Size -> Compress/Skip -> Download.
- Animate steps in their real sequence. Completed steps receive green checks;
  the active step is distinct. Skipped compression must not imply it ran.
- Respect reduced-motion preferences and announce state changes accessibly.
- Browser downloads do not reliably expose completion of the user's disk save.
  Return home after download initiation; do not claim verified save completion.
- Keep the main screen compact, visual and easy to understand, with short
  labels. Do not add a long instructional landing page.

## Free compression for oversized uploads

- When a supported document exceeds the 10 MB upload limit, show a compact section beside the size error. Suggested copy: “Good news! You can compress this document for free.” Add a **Compress** button when that file format supports real compression.
- Compress the selected source document while preserving its content and readability. Show the actual new size. If it fits the limit, let the user continue with the smaller file. If it is still too large or cannot be reduced, show the outcome and let them choose another file.
- This is a separate entry point from optional compression of the generated PDF at download time. Check both entry points on Day 12.

## Acceptance checks for Day 12

- Size displayed before the choice matches the generated PDF's byte size.
- Both Compress and Skip reach a working final download.
- Savings match actual bytes, including rounding; tiny savings are not
  misleadingly rounded to a success claim of 0%.
- Equal/larger compression output and processing failures retain the original.
- Downloaded PDF opens and retains the finished notes.
- Repeated clicks cannot start duplicate jobs or download an outdated result.
- Step checks reflect actual state; animations support reduced motion.
- Home navigation follows download initiation, with a usable retry link.

## Implementation status

Compression/export dependencies were not installed. The earlier installation
attempt was blocked because automatic approval review hit a usage limit, not
because the action was deemed unsafe. Package setup may exist, but it is not
evidence of a working processor. Recheck the actual project at Day 12 before
choosing and installing the implementation libraries.
