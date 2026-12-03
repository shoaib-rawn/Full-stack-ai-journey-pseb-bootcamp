# NeatNotes — 18-day learning project

A simple notes formatter inspired by the ease of single-purpose document tools.
Current milestone: **Days 15–18, AI usage limits, QA and release preparation**.

## 18-day roadmap

See the [complete learning and build roadmap](ROADMAP.md) for each day's skill,
project task and completion check. It includes the approved Day 12 compression
flow and the interview-question format for daily learning notes.

## Day 12 download flow

The user-approved optional free compression flow is saved in
[Day 12 download requirements](docs/DAY_12_DOWNLOAD_FLOW.md).
Download PDF shows the generated size, offers Compress or Skip, and returns home after starting the download. The browser keeps a retry link for the current page session.

## Open it

From the `notes-formatter` folder, run `npm.cmd install` once and then `npm.cmd run dev` in PowerShell. Open the local address printed by Next.js. Run `npm.cmd run build` to check the production build.

## Private Vercel preview

- Use `notes-formatter` as the project root and use a supported Node version with `node:sqlite`, such as Node 24.
- Before deployment, enable Vercel Authentication with Standard Protection. Deploy to Preview and confirm a signed-out browser is denied access before testing AI.
- Configure `GEMINI_API_KEY`, `DATABASE_URL`, and optional `AI_DAILY_REQUEST_LIMIT` in Preview. The shared limit defaults to 120 Gemini calls per UTC day and applies to both formatting and chat. The local env file and SQLite data are excluded from deployment. The hosted preview hides the local draft controls.
- Verify upload, compression, text extraction, Gemini formatting and chat, editing, and both PDF download choices on the Preview URL. Public launch requires hosted account storage if drafts are offered, durable AI usage limits, and completed live checks.

## What works today

- Choose one PDF or DOCX up to 4 MiB, or TXT up to 10 MiB (labelled MB in the UI).
- Oversized PDFs up to 100 MiB can use **Compress free** before upload. The browser removes unused PDF objects, recompresses compatible streams, and reduces compatible images in up to three rounds toward the 4 MiB upload limit. Searchable text is retained. Later rounds trade image detail for size. If the smallest result still exceeds the upload limit, the user can download the smaller copy when one was produced.
- See its filename, extension and size; remove or replace it.
- Reject empty files, unsupported extensions and oversized files.
- Read UTF-8 TXT locally and extract text from PDF and DOCX through the server. PDF previews include page markers. Blank or scanned PDF pages are flagged.
- Switch between three explicitly labelled sample previews.
- Use a keyboard or a narrow/mobile screen. On mobile, toggle between file selection and sample preview.
- See a short Clear / Pretty / Compressed heading animation; reduced-motion settings disable it.
- With Gemini configured, format extracted text into Clean, Study or Revision notes. Long documents are split into 8,000-character parts and merged in order.
- Ask this document sends the question and up to four matching excerpts to Gemini and shows PDF page labels when available.
- Edit headings, paragraphs and bullet lists and undo the last applied edit. PDF export renders Unicode fallback lines with browser fonts as images. Original-design export puts formatted notes over the source PDF background.
- Sign-in is optional. Signed-in users can save named drafts and search download history from My notes & history. New downloads up to 4 MiB save a private online copy. History displays the original filename and serves the actual downloaded version. Older and larger entries may have metadata only. Local development also supports a guest draft in SQLite.

Copy `.env.example` to `.env.local`, set `GEMINI_API_KEY` there and restart Next.js. The optional `GEMINI_MODEL` must support structured output. PDF and DOCX files go to the app server for extraction. Extracted text goes to Gemini when the user clicks **Format with AI**. Reloading clears the selection. Use the local app for development until launch checks are complete.

## Files and responsibilities

For account features, configure `DATABASE_URL`, `NEON_AUTH_BASE_URL` and `NEON_AUTH_COOKIE_SECRET` on the server. The cookie secret must be at least 32 characters. Apply the checked-in schema to the intended branch with `node db/apply-account-schema.mjs`. Use distinct development and production branches and configure trusted origins and production email verification before launch.

In Neon Console, select **neatnotes → development → neondb → public** to see `neatnotes_drafts` and `neatnotes_downloads`. Users and sessions live under `neon_auth`. File bytes live in the private `neatnotes-downloads` Object Storage bucket on the same branch. Configure the branch's server-side `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` to enable file storage. The app checks the signed-in owner ID before issuing a short-lived file link.

| File | Responsibility |
| --- | --- |
| `app/` | Next.js home route, layout and page metadata |
| `styles.css` | Layout, colours and responsive styles |
| `components/` | React workspace, file picker, style buttons and preview |
| `lib/` | TypeScript data types and file validation helpers |
| `app.jsx`, `index.html` | Day 4 Vite reference files |
| `app.js` | Day 3 JavaScript reference for comparing the migration |
| `DAY_01.md` | Day 1 interview questions and short Roman Urdu answers |
| `DAY_02.md` | Variables, functions, arrays, objects and file-helper interview questions |
| `DAY_03.md` | File reading, events, promises, async/await and errors |
| `DAY_04.md` | React components, props, state and refs |
| `DAY_05.md` | Next.js routing, client components and TypeScript |
| `DAY_06.md` | Tailwind and accessible responsive controls |
| `DAY_07.md` | HTTP, multipart requests and validation |
| `DAY_08.md` | PDF and DOCX text extraction |
| `DAY_09.md` | Groq API, tokens and request errors |
| `DAY_10.md` | Format prompts and structured output |

Day 2 separates `getFileExtension`, `formatFileSize`, `getFileDetails` and
`validateFile` from the DOM-updating functions in `app.js`. No new dependencies
are needed. Day 3 uses the browser's built-in `file.text()` for TXT previews.

The name NeatNotes is a working name, not a checked brand/domain.
The intended deployment target is Vercel in the later deployment milestone.

## Manual checks

1. Open the local Next.js URL; confirm both the upload area and sample are visible.
2. Select a nonempty `.txt`, `.pdf` or `.docx`; confirm name and size appear.
3. Remove the file; confirm selection disappears and the picker gets focus.
4. In the picker, select All files if needed and try an unsupported extension.
5. Try an empty file and a file over the published limit for its type.
6. Select each format using mouse and keyboard; confirm preview changes.
7. Resize the browser to a phone width; confirm no horizontal scrolling.
8. With a valid Gemini key, format one representative document in all three styles and check the results against the source. Use Show source to switch back.

For optional JavaScript syntax validation: `node --check app.js`.
