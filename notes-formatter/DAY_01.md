Bilkul! Aapke notes ka structure bohot acha hai — bas har concept ko **clear code snippet** aur **easy bullet points** ke saath organize kar lete hain taake interview se pehle revision aur samajhna aur aasan ho jaye.

---

## HTML Concepts

### 1. HTML, CSS aur JavaScript mein kya farq hai?

- **HTML:** Page ka dhancha (structure) banata hai — headings, buttons, inputs.
- **CSS:** Us dhanchay ko design aur rang roop (appearance) deti hai.
- **JavaScript:** Page ko interactive banati hai — clicks, validation aur UI updates.
- **App mein:** File input HTML hai, purple theme CSS hai, aur file ka naam/size show karna JavaScript hai.

```html
<input type="file" id="file-input" accept=".pdf,.docx,.txt" />
<p id="file-name"></p>
```

### 2. HTML Element aur Attribute kya hota hai?

- **Element:** Poora tag unit (opening tag + content + closing tag), jaise `<button>` ya `<input>`.
- **Attribute:** Tag ke andar extra setting ya metadata jo uska behavior batati hai.

```html
<!-- 'input' element hai; 'type', 'id', aur 'accept' attributes hain -->
<input type="file" id="file-input" accept=".pdf,.docx,.txt" />
```

### 3. `id` aur `class` mein kya farq hai?

- **`id`:** Poore page mein **unique** hona chahiye (ek element ke liye).
- **`class`:** **Reusable** hoti hai — kai elements par ek hi class lag sakti hai, aur ek element par multiple classes bhi ho sakti hain.

```html
<input type="file" id="file-input" />
<!-- Unique picker -->
<div class="format-card active">Clean</div>
<div class="format-card">Compact</div>
```

### 4. Semantic HTML kya hai?

- Aise tags jo apne naam se content ka matlab batayein (`<main>`, `<section>`, `<button>`, `<header>`), bajaye har jagah `<div>` lagane ke.
- **Faida:** Code parhna aasan hota hai, SEO behtar hoti hai, aur screen readers ko accessibility milti hai.

```html
<main class="app-container">
  <section class="upload-box">
    <button type="button" id="remove-btn">Remove</button>
  </section>
</main>
```

### 5. File input ke saath `label` kyun use kiya?

- `<label for="...">` ka `for` attribute jab `<input id="...">` se match karta hai, to label par click karne se seedha file chooser khul jata hai.
- Default file input ko hide karke custom styled label button dikhana aasan ho jata hai.

```html
<label for="file-input" class="btn-primary">Choose File</label>
<input type="file" id="file-input" hidden />
```

### 6. Radio buttons mein sirf ek option kaise select hota hai?

- Jab multiple `<input type="radio">` ka **`name` attribute same** ho, to browser unhe ek group samajhta hai aur sirf ek hi ko select hone deta hai.
- `checked` attribute default selected option set karta hai.

```html
<input type="radio" name="format" value="clean" checked /> Clean
<input type="radio" name="format" value="detailed" /> Detailed
```

### 7. Icon-only button ko accessible kaise banate hain?

- Agar button mein text nahi sirf icon (jaise `×`) hai, to screen reader ko batane ke liye `aria-label` dete hain.
- Decorative SVG/icon par `aria-hidden="true"` lagate hain taake screen reader extra noise na parhe.
- Live messages ke liye `role="status"` use hota hai.

```html
<button type="button" aria-label="Remove selected file">
  <span aria-hidden="true">&times;</span>
</button>
<div id="status-msg" role="status"></div>
```

---

## CSS Concepts

### 8. CSS selector, property aur value kya hain?

- **Selector:** Batata hai kis element ko target karna hai (`.primary`, `#file-input`, `button`).
- **Property:** Batati hai kya badalna hai (`color`, `padding`, `display`).
- **Value:** Batati hai kya set karna hai (`white`, `16px`, `flex`).

```css
.primary {
  /* Selector */
  color: white; /* Property: value */
}
#file-input {
  /* ID Selector */
  border-radius: 8px;
}
```

### 9. CSS Box Model kya hai? Margin aur padding mein farq?

- Har element ek box hota hai jo 4 hisson se banta hai: **Content → Padding → Border → Margin**.
- **Padding:** Content aur border ke **andar/beech** ki space (background color padding mein bhi dikhta hai).
- **Margin:** Border ke **bahar** ki space jo elements ko ek doosre se door rakhti hai.

```css
.card {
  padding: 16px; /* Andar ki space */
  border: 1px solid #ccc;
  margin: 12px; /* Bahar ki space */
}
```

### 10. `box-sizing: border-box` kyun use karte hain?

- Default (`content-box`) mein `width: 200px` ke upar `padding` aur `border` add ho kar box ko bada kar dete hain.
- `border-box` mein `width` aur `height` ke andar hi `padding` aur `border` count hote hain — layout calculation predictable rehti hai.

```css
*,
*::before,
*::after {
  box-sizing: border-box;
}
.box {
  width: 200px;
  padding: 20px; /* Total width phir bhi 200px hi rahegi */
}
```

### 11. Flexbox aur Grid mein kya farq hai?

- **Flexbox (1D):** Ek direction mein alignment/spacing ke liye best — ya row ya column (jaise selected file ki ek line).
- **Grid (2D):** Rows aur columns **dono** ko ek saath manage karne ke liye best (jaise desktop par upload panel aur preview panel).

```css
.file-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.workspace-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}
```

### 12. Responsive design aur media query kya hai?

- **Responsive design:** Mobile, tablet aur desktop har screen par layout ka acha dikhna.
- **Media query (`@media`):** Screen width ya device condition ke hisaab se CSS rules override karna. Mobile ke liye `<meta name="viewport">` zaroori hai.

```css
.workspace-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
}

@media (max-width: 720px) {
  .workspace-grid {
    grid-template-columns: 1fr; /* Choti screen par single column */
  }
}
```

### 13. CSS custom property kya hai?

- CSS variables (`--name`) jo ek jagah define karke poore stylesheet mein `var(--name)` se reuse kiye ja sakte hain.
- Theme ya accent color change karna ho to sirf ek value badalni parti hai.

```css
:root {
  --accent: #5946da;
}
.btn-primary {
  background-color: var(--accent);
}
```

### 14. `:hover`, `:focus-visible` aur `:checked` kis kaam aate hain?

- **`:hover`:** Mouse cursor upar le jane par style.
- **`:focus-visible`:** Keyboard (`Tab`) se focus aane par clear outline dikhane ke liye (mouse click par bina zaroorat ring avoid karne mein madad deta hai).
- **`:checked`:** Selected radio/checkbox ko target karne ke liye (`:has(input:checked)` parent card ko highlight kar sakta hai).

```css
button:focus-visible {
  outline: 2px solid #5946da;
  outline-offset: 2px;
}

.format-card:has(input:checked) {
  border-color: #5946da;
  background-color: #f4f2ff;
}
```

---

## JavaScript Concepts

### 15. DOM kya hai? `querySelector` kya karta hai?

- **DOM (Document Object Model):** HTML page ka tree-like object structure jo browser banata hai taake JS usay read/modify kar sake.
- **`querySelector`:** CSS selector se match hone wala **pehla** element return karta hai; `querySelectorAll` sab matching elements ki `NodeList` deta hai.

```javascript
const fileInput = document.querySelector("#file-input");
const formatCards = document.querySelectorAll(".format-card");
```

### 16. `const` aur `let` mein kya farq hai?

- Dono **block-scoped** (`{}`) hain.
- **`const`:** Variable reference ko dobara assign nahi kar sakte (lekin `const` object/array ke andar ki properties/items update ho sakte hain).
- **`let`:** Value ko dobara assign (`=`) kar sakte hain.

```javascript
const MAX_FILE_SIZE = 5 * 1024 * 1024; // Fixed limit
let errorMessage = ""; // Dynamic value
```

### 17. Function aur event listener kya hain?

- **Function:** Kaam ka reusable block.
- **Event listener:** Kisi event (`change`, `click`, `submit`) ke hone par function run karta hai.

```javascript
function clearSelection() {
  fileInput.value = "";
  fileNameEl.textContent = "";
}

fileInput.addEventListener("change", handleFileSelect);
removeBtn.addEventListener("click", clearSelection);
```

### 18. `fileInput.files[0]` se kya milta hai?

- `fileInput.files` ek `FileList` (array-like object) hai; `[0]` pehli selected file ka `File` object deta hai.
- Is se `file.name`, `file.size` (bytes mein), aur `file.type` milta hai — bina file ka full content parhe.

```javascript
const file = fileInput.files[0];
console.log(file.name, file.size);
```

### 19. `if (!file) return;` kyun likha hai?

- Yeh **guard clause** hai. Agar user dialog cancel kar de to `file` `undefined` hota hai.
- Aage barhne se pehle return karne se `Cannot read properties of undefined (reading 'name')` jaisa crash/error nahi aata.

```javascript
function handleFileSelect() {
  const file = fileInput.files[0];
  if (!file) return; // Kuch select nahi hua to yahin ruk jao

  console.log("Selected:", file.name);
}
```

### 20. Array aur object mein kya farq hai?

- **Array (`[]`):** Ordered list jahan items index (`0, 1, 2...`) se access hote hain; `.includes()` se value check karte hain.
- **Object (`{}`):** Key-value pairs jahan properties naam (`key`) se access hoti hain.

```javascript
const allowedExts = ["pdf", "docx", "txt"]; // Array
const samples = {
  // Object
  clean: "<p>Clean preview</p>",
  compact: "<p>Compact preview</p>",
};

const isAllowed = allowedExts.includes("pdf"); // true
const previewHtml = samples["clean"]; // "<p>Clean preview</p>"
```

### 21. File validation kaise ki? Kya `accept` enough hai?

- Client side par extension, `file.size > 0`, aur max size limit check ki jati hai.
- **`accept` sirf hint/UX hai**, security nahi — user file dialog mein "All Files" select karke bypass kar sakta hai.
- **Security rule:** Backend par bhi mime-type/file signature, size, aur permissions zaroor validate honi chahiye.

```javascript
const ext = file.name.split(".").pop().toLowerCase();
if (
  !allowedExts.includes(ext) ||
  file.size === 0 ||
  file.size > MAX_FILE_SIZE
) {
  showError("Please select a valid non-empty PDF, DOCX, or TXT file.");
  return;
}
```

### 22. `textContent` aur `innerHTML` mein kya farq hai?

- **`textContent`:** Sirf plain text insert karta hai — safe hai aur **XSS** nahi hota.
- **`innerHTML`:** HTML tags parse karta hai — agar user/untrusted input is mein gaya to malicious script chal sakti hai (**XSS risk**).

```javascript
fileNameEl.textContent = file.name; // Safe: plain text
previewBox.innerHTML = samples[selected]; // Sirf trusted static sample ke liye
```

### 23. Page reload ke baghair UI kaise update hoti hai?

- JavaScript DOM properties aur classes directly update karti hai — browser ko reload karne ki zaroorat nahi parti.
- Common tools: `textContent`, `hidden = false/true`, aur `classList.add / remove / toggle`.

```javascript
statusEl.textContent = "File ready for preview.";
statusEl.classList.remove("error");
fileRowEl.hidden = false;
```

### 24. `<script defer>` kyun use kiya?

- `defer` ke saath script background mein download hoti hai aur **HTML parse hone ke baad** (lekin `DOMContentLoaded` se pehle) order mein run hoti hai.
- Is se guaranteed hota hai ke script chalte waqt DOM elements maujood hain.

```html
<script src="app.js" defer></script>
```

### 25. Kya file select karna file upload karne ke barabar hai?

- **Nahi.** File select karne se sirf browser ke paas local file ka reference aata hai.
- Upload tab hota hai jab aap `fetch()` / `FormData` ke zariye server ya API ko network request bhejte hain.
- **Hamare app mein:** Abhi sirf local UI state, validation aur mock/sample preview hai — koi backend upload ya AI/DB call nahi hai.

### 26. Interview mein aaj ka project kaise explain karoge?

- **10-second pitch:** _"Maine semantic HTML, responsive CSS (Grid/Flexbox/custom properties), aur vanilla JavaScript se ek file-selection aur preview UI banayi hai."_
- **Key features:** _"PDF, DOCX, aur TXT ke liye client-side type/size validation hai, radio buttons se sample preview switch hota hai, aur keyboard focus (`:focus-visible`) + ARIA labels se accessibility rakhi hai."_
- **Scope clarity:** _"Yeh abhi frontend prototype hai; actual file upload, server-side validation, aur processing/AI pipeline next phase mein backend ke saath connect hogi."_

---

Agar aap chahein to hum inhi 26 sawalon mein se **rapid-fire mock interview** bhi kar sakte hain — kis section (HTML, CSS, ya JS) se shuru karna chahenge?
