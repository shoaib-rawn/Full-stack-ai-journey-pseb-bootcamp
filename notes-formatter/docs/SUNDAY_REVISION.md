# Sunday Revision — NeatNotes Day 1–5

**29 November 2026** · Roman Urdu notes for revision and interview prep

Har section mein pehle concept samjho, phir code ka output predict karo, phir interview jawab apne alfaaz mein bolo. Snippets learning ke liye short kiye gaye hain.

## Day 1 — HTML, CSS aur browser JavaScript

**HTML structure banata hai, CSS appearance set karti hai, aur JavaScript user actions handle karti hai.** File picker HTML hai, uski styling CSS hai, aur file choose hone par naam dikhana JavaScript hai.

### HTML — structure aur accessibility

```html
<main>
  <label for="file-input">Choose file</label>
  <input id="file-input" type="file" accept=".pdf,.docx,.txt">
  <button type="button" aria-label="Remove selected file">×</button>
  <p class="status" role="status"></p>
</main>
```

- **Element aur attribute.** `input` element hai. `type`, `id` aur `accept` uski settings hain. `id` document mein unique hoti hai aur `class` kai elements par reuse ho sakti hai.
- **Semantic HTML.** `main` content ka role batata hai aur `button` built-in keyboard behavior deta hai. `label` ka `for` input ki `id` se match kare to label picker activate karta hai.
- **Accessibility.** Icon button ka `aria-label` uska action batata hai. `role="status"` status update screen readers ko announce karne mein madad karta hai.
- **Radio group.** `name="format"` wale radios ek group bante hain. Ek select karne par browser doosre ko deselect karta hai. Day 4 mein React `checked` control karti hai.

### CSS — spacing, layout aur interaction states

```css
:root { --accent: #5946da; }
* { box-sizing: border-box; }
.workspace { display: grid; grid-template-columns: 1fr 1fr; }
.selected-file { display: flex; gap: 12px; }
.format-card:has(input:checked) { border-color: var(--accent); }
button:focus-visible { outline: 3px solid var(--accent); }
@media (max-width: 720px) { .workspace { grid-template-columns: 1fr; } }
```

- **Selector, property, value.** `.workspace` target hai, `display` property hai aur `grid` value hai. `--accent` ek reusable CSS value hai.
- **Box model.** Content ke andar ka space padding aur border ke bahar ka space margin hai. `border-box` declared width mein padding aur border include karta hai.
- **Flexbox aur Grid.** Flexbox ek row ya column mein items align karne ke liye useful hai. Grid rows aur columns arrange karta hai. Media query small screen pe layout adjust karti hai. Viewport metadata phone ko page ki width sahi handle karne mein madad deta hai.
- **Interaction states.** `:hover` pointer feedback hai, `:focus-visible` keyboard focus dikhata hai, aur `:checked` selected control identify karta hai. `:has()` se parent card selected radio ki state par style ho sakta hai.

### DOM aur events

```js
const input = document.querySelector("#file-input");
input.addEventListener("change", () => {
  const file = input.files[0];
  if (!file) return;
  document.querySelector(".status").textContent = file.name;
});
```

**DOM** browser ki HTML tree hai. `querySelector` pehla match aur `querySelectorAll` matching elements ki NodeList deta hai. Listener `change` par callback chalata hai. `files[0]` pehli file hai. Guard `if (!file) return` missing file par property access se bachata hai. `textContent` literal text dikhata hai. `innerHTML` markup parse karta hai, isliye user ke file contents ke liye `textContent` use karo. `hidden` aur `classList` se page reload ke baghair UI change ho sakti hai. Day 1 mein external `<script defer>` HTML parse hone ke baad script execute karata tha.

**Interview:** Kya `accept` validation hai? **Jawab:** Yeh picker ko file type ka hint deta hai. App ko size aur format validate karna chahiye. Jab server upload add ho, server bhi file validate kare. File select karne se browser ko file ka reference milta hai. Server upload ke liye network request chahiye.

## Day 2 — JavaScript data aur reusable helpers

`const` aur `let` dono block-scoped hain. `const` binding reassign nahi hoti, lekin object ki property change ho sakti hai. `let` reassign kar sakte hain. Filename **string**, bytes **number**, error flag **boolean**, aur file details **object** hain. Array ordered list hai aur `[0]` se pehla item milta hai. `includes()` membership check karta hai. `forEach()` har item ke liye callback chalata hai aur result array return nahi karta.

```js
const allowed = ["pdf", "docx", "txt"];
const limit = 10 * 1024 * 1024;

function extension(name) {
  const dot = name.lastIndexOf(".");
  return dot <= 0 ? "" : name.slice(dot + 1).toLowerCase();
}

function sizeLabel(bytes) {
  const mib = 1024 * 1024;
  return bytes >= mib ? `${(bytes / mib).toFixed(2)} MB` : `${Math.ceil(bytes / 1024)} KB`;
}

function validate(details) {
  if (!allowed.includes(details.extension)) return "Unsupported file";
  if (details.sizeBytes === 0) return "Empty file";
  if (details.sizeBytes > limit) return "File too large";
  return "";
}

const details = { name: "week.1.PDF", extension: extension("week.1.PDF"), sizeBytes: 2048 };
```

- **Functions aur return.** `name` parameter hai aur `"week.1.PDF"` argument hai. `return` caller ko result deta hai. `sizeLabel()` pure helper hai. Same input par same output deta hai aur DOM change nahi karta. `showStatus(message, isError = false)` mein default argument omitted ya `undefined` hone par `false` use hota hai.
- **Object access.** `details.name` fixed property padhta hai. `samples[format]` runtime value se property select karta hai. File metadata object banane se validation aur display ko ek hi shape milti hai.
- **Extension aur size.** Aakhri dot se extension nikalti hai aur lowercase se `.PDF` bhi match hoti hai. `Math.ceil` upper integer deta hai, `toFixed(2)` two-decimal **string**, aur backticks `${...}` se label banate hain. UI KB/MB likhti hai aur calculation 1024-based hai. Validation raw bytes par hoti hai, taake 10 MiB aur usse ek byte zyada ka farq pakra jaye.
- **Flow.** `getFileDetails` metadata banata hai, `validateFile` error string deta hai aur UI result dikhati hai. Empty string falsy hai, isliye `if (error)` sirf nonempty message par chalta hai.

**Interview:** `extension("week.1.PDF")` aur `sizeLabel(2048)` kya denge? **Jawab:** `"pdf"` aur `"2 KB"`. UI label round ho sakta hai, isliye limit raw bytes par check hoti hai.

## Day 3 — Actual TXT preview, promises aur errors

**Promise** future result ko represent karta hai. Woh pending se fulfilled ya rejected ho sakta hai. `async` function Promise return karta hai. `await` current handler ko result tak pause karta hai aur browser doosre events handle kar sakta hai. `try/catch` read failure ko UI message mein convert karta hai.

```js
let version = 0;

async function readPreview(file) {
  const request = ++version;
  try {
    const text = await file.text();
    if (request !== version) return;
    if (!text.trim()) return showStatus("No readable text");
    preview.textContent = text;
  } catch {
    if (request === version) showStatus("Could not read the file");
  }
}

// Remove action also increments version and clears the preview.
```

- **Empty vs blank.** Zero-byte file pehle validate hoti hai. Sirf spaces/newlines wali file size check pass kar sakti hai, isliye read ke baad `trim()` check hota hai. Display ke liye original text rakhte hain.
- **Stale result.** A read ho rahi ho aur user B choose kare to B ka version naya hai. A baad mein finish ho tab uska result ignore hota hai. Remove bhi old read invalidate karta hai.
- **Local preview.** `file.text()` browser mein UTF-8 text read karta hai. `white-space: pre-wrap` line breaks aur spaces preserve karti hai. TXT preview live hai aur PDF/DOCX abhi sample dikhate hain.

**Interview:** `await` lagane se UI freeze hoti hai? **Jawab:** Is file-read flow mein handler pause hota hai. Isi dauran user doosri file select ya Remove click kar sakta hai, isliye version check chahiye.

## Day 4 — React components, props aur state

**Component** reusable UI ka hissa hai. `UploadBox` file picker dikhata hai, `FormatSelector` styles aur `Preview` content. **JSX** UI likhne ki syntax hai jahan `className` aur `{expression}` use hote hain. **Props** parent se aati hain. **State** component ka current data hai aur setter React ko updated UI render karne ke liye kehta hai.

```jsx
function Workspace() {
  const [format, setFormat] = useState("clean");
  return (
    <>
      <FormatSelector format={format} onSelect={setFormat} />
      <Preview format={format} onSelect={setFormat} />
    </>
  );
}
```

- **Lifting state up.** Desktop radios aur mobile buttons ek parent ki `format` state use karte hain. Isliye ek jagah click karne se dono controls aur preview sync rehte hain.
- **Controlled input.** `checked={format === id}` radio ko state se control karta hai, `onChange={() => onSelect(id)}` user action parent tak bhejta hai. `.map()` options render karta hai aur stable `key={id}` React ko items identify karne deti hai.
- **`useRef`.** `inputRef.current` se input focus/reset karte hain. Selection version bhi ref mein rakhte hain, kyun ke count badalne se screen render karna zaroori nahi.
- **`useEffect`.** Preview content ya style change hone ke baad preview scroll top par reset karta hai. Render mein `{textPreview.text}` user text ko plain text dikhata hai.

**Interview:** Day 4 mein UI dekhne mein familiar kyun thi? **Jawab:** Same design ko React components mein migrate kiya. Pehle DOM manually update hota tha. Ab ek shared `format` state se checkmark, mobile button aur preview update hote hain.

## Day 5 — Next.js App Router aur TypeScript

**React** UI banati hai. **Next.js** React app ko file-based routing, layout, rendering aur production build deta hai. `app/page.tsx` se `/` banta hai. `app/layout.tsx` shared HTML shell, metadata aur CSS load karta hai. `components/` mein UI aur `lib/` mein reusable types aur file helpers hain.

```tsx
// app/page.tsx
import NotesWorkspace from "../components/NotesWorkspace";

export default function HomePage() {
  return <NotesWorkspace />;
}
```

```tsx
// components/NotesWorkspace.tsx — short example
"use client";

import { useState } from "react";
import type { FileDetails, Format } from "../lib/types";

function useWorkspaceSelection() {
  const [format, setFormat] = useState<Format>("clean");
  const [details, setDetails] = useState<FileDetails | null>(null);
  return { format, setFormat, details, setDetails };
}
```

- **Client boundary.** `NotesWorkspace` state, event handlers aur browser file picker use karti hai, isliye `"use client"` hai. Uske imported UI components is boundary ka part hain. Route page server component reh sakti hai.
- **TypeScript.** `Format` union `"clean" | "study" | "revision"` ke ilawa values ko type check mein reject karta hai. `FileDetails | null` batata hai ke selection missing bhi ho sakti hai. UI object milne par details dikhati hai.
- **Runtime validation.** TypeScript code aur props check karta hai. User ki real file ka format, size aur readable content run time par check karte hain.
- **Run aur verify.** `npm.cmd run dev` local development server chalata hai. `npm.cmd run build` production compilation aur TypeScript checks karta hai. Day 5 mein build pass hua aur production server par `/` aur CSS ne HTTP 200 diya. Browser interactions alag se test hoti hain.

**Interview:** React se Next.js par kyun gaye? **Jawab:** React components reuse kiye aur Next.js App Router par home route aur shared layout banaye. TypeScript se style aur selected-file state ki allowed shapes explicit ho gayin.

## Interview mein project 30 seconds mein explain karo

> Maine NeatNotes ka file picker HTML, CSS aur JavaScript se banaya. Phir metadata aur validation ko reusable functions mein organize kiya. TXT preview browser mein `file.text()` se read hota hai, aur purana read result nayi selection overwrite nahi kar sakta. React migration mein desktop aur mobile controls ek shared style state se sync kiye. Next.js App Router mein home route banaya aur TypeScript se props aur file data type kiya. Ab tak TXT preview live hai, aur PDF/DOCX extraction aur AI formatting next milestones hain.

**Bina notes dekhe jawab do.** Invalid file par kya hota hai? File read ke beech Remove karne par kya hota hai? Mobile aur desktop style ka source of truth kahan hai? TypeScript user ki file ko runtime par validate kyun nahi karta? Har jawab ke saath project ki ek function ya component ka naam bolo.
