# Day 2 - JavaScript Interview Questions

Aaj ka code: [app.js](app.js). Topic: variables, functions, arrays aur objects.

## Variables aur data

### 1. Variable kya hai?
Value ko naam dene ka tareeqa hai, taake code mein usko use kar sakein.
**Example:** `const maxFileSize = 10 * 1024 * 1024;` allowed size ko bytes mein rakhta hai.

### 2. `const` aur `let` kab use karte hain?
`const` jab variable ko dobara assign nahi karna; `let` jab reassign karna ho. Dono block-scoped hain.
**Hamare code mein:** `const error = validateFile(details)` ka result ek baar assign hota hai. Agar error ko conditions mein baar baar assign karte to `let` use karte.

### 3. Kya `const` object ko completely immutable banata hai?
Nahi. Variable ko naya object assign nahi kar sakte, lekin us object ki properties change ho sakti hain.
**Example:** `const details = { name: "notes.txt" };` ke baad `details.name = "new.txt"` allowed hai.

### 4. Aaj kaun se data types use huye?
String text ke liye, number size ke liye, boolean true/false ke liye aur object related values ke liye.
**Examples:** `"notes.pdf"`, `2048`, `false`, `{ name: "notes.pdf", size: 2048 }`. Array bhi JavaScript mein ek special object hai.

## Functions

### 5. Function kya hai aur code ko functions mein kyun todte hain?
Function instructions ka reusable block hai. Chhote, clear functions se code samajhna, reuse karna aur check karna aasaan hota hai.
**Hamare app mein:** `getFileExtension()` extension nikalta hai; `formatFileSize()` bytes ko readable label banata hai.

### 6. Parameter aur argument mein kya farq hai?
Parameter function definition mein input ka naam hai. Argument function call ke waqt di hui actual value hai.
**Example:** `function getFileExtension(fileName)` mein `fileName` parameter hai; `getFileExtension("notes.PDF")` mein `"notes.PDF"` argument hai.

### 7. `return` kya karta hai?
Function ko end karke caller ko result deta hai. `return` ke baghair function aam tor par `undefined` return karta hai.
**Example:** `getFileExtension("notes.PDF")` result `"pdf"` return karta hai.

### 8. Pure function kya hota hai?
Same input par same output deta hai aur bahar ki state change nahi karta.
**Hamare code mein:** `formatFileSize(2048)` hamesha `"2 KB"` deta hai; page ko change nahi karta. `showSelectedFile()` DOM update karta hai, is liye pure nahi hai.

### 9. Default parameter kya hota hai?
Argument omit ho ya `undefined` ho to default value use hoti hai.
**Example:** `showStatus(message, isError = false)` mein sirf message dene par normal status dikhega. `showStatus("Invalid file", true)` error style lagayega.

## Arrays aur objects

### 10. Array kya hai aur `includes()` kya karta hai?
Array ordered values ki list hai. `includes()` check karta hai ke value list mein hai ya nahi aur boolean deta hai.
**Example:** `allowedExtensions = ["pdf", "docx", "txt"]`; `allowedExtensions.includes("pdf")` ka result `true` hai.

### 11. Object kya hai? File details ko object mein kyun rakha?
Object related information ko named properties mein rakhta hai. Ek object pass karke saari related details function ko de sakte hain.
**Hamare code mein:** `getFileDetails(file)` yeh shape return karta hai:

```javascript
{
  name: "notes.PDF",
  extension: "pdf",
  sizeBytes: 2048,
  sizeLabel: "2 KB"
}
```

### 12. Dot notation aur bracket notation mein kya farq hai?
Known property name ke liye dot notation use hoti hai. Variable se property choose karni ho to bracket notation use karte hain.
**Examples:** `details.name` filename deta hai; `samples[radio.value]` selected style ka object deta hai.

### 13. `forEach()` kis liye use hota hai?
Collection ke har item par callback chalane ke liye. Yeh nayi transformed array return nahi karta.
**Hamare code mein:** `querySelectorAll(...).forEach(...)` har format radio par listener lagata hai. Yahan collection NodeList hai, Array nahi, lekin dono `forEach` support karte hain.

## Aaj ke file helpers

### 14. Filename se extension kaise nikalte hain?
`lastIndexOf(".")` se aakhri dot ki position nikalte hain; `slice()` se uske baad ka text lete hain aur `toLowerCase()` lagate hain.
**Example:** `getFileExtension("lecture.final.PDF")` -> `"pdf"`. `"notes"`, `"notes."` aur `".pdf"` is app mein valid extension nahi dete.

### 15. Extension lowercase kyun karte hain?
Taake `.PDF` aur `.pdf` ko same format samjhein. Array mein allowed values lowercase hain.
**Example:** `"PDF".toLowerCase()` -> `"pdf"`. Display badge ke liye `toUpperCase()` se `PDF` dikhate hain.

### 16. File size bytes se readable label kaise banta hai?
`file.size` bytes mein hota hai. App 1024 se divide karke KB aur 1024 * 1024 se divide karke MB label banata hai.
**Examples:** `formatFileSize(2048)` -> `"2 KB"`; `formatFileSize(1572864)` -> `"1.50 MB"`.
Technically yeh binary KiB/MiB units hain; simple UI mein KB/MB likha hai.

### 17. `Math.ceil()` aur `toFixed()` mein kya farq hai?
`Math.ceil()` number ko next whole integer ki taraf round karta hai. `toFixed(2)` do decimal places wala string deta hai.
**Examples:** `Math.ceil(1.2)` -> `2`; `(1.5).toFixed(2)` -> `"1.50"`. Is liye chhoti nonempty file ko `0 KB` nahi dikhate.

### 18. Template literal kya hai?
Backticks ke andar string jisme `${...}` se value ya expression insert kar sakte hain.
**Example:** `` `${Math.ceil(sizeBytes / 1024)} KB` `` size aur unit ko ek label banata hai.

### 19. Validation label par karni chahiye ya raw number par?
Raw bytes par. Display label rounded hota hai aur string hota hai; us se accurate boundary check nahi hoga.
**Hamare code mein:** `details.sizeBytes > maxFileSize` check hai. Exactly limit jitni file allowed hai; ek byte zyada reject hoti hai.

### 20. `validateFile()` empty string kyun return karta hai?
Is app mein empty string ka matlab no error hai. Error ho to readable message return hota hai.
**Example:** `if (error)` nonempty string par true hota hai; empty string falsy hai, is liye valid file render hoti hai.

### 21. File select hone par functions kis order mein chalte hain?
`getFileDetails(file)` metadata banata hai -> `validateFile(details)` check karta hai -> error ho to reset/message, warna `showSelectedFile(details)` page update karta hai.
Data nikalna aur UI update karna separate responsibilities hain.

### 22. Interview mein Day 2 ka kaam kaise explain karoge?
"Maine file-selection logic ko reusable functions mein organize kiya. Extension, readable size aur validation alag helpers hain. Metadata ek object mein pass hota hai aur DOM updates UI functions mein hain. Uppercase extensions, empty files aur size boundaries check kiye. App abhi file metadata aur sample preview dikhati hai; content reading Day 3 mein add hogi."
