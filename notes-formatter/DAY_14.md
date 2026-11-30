# Day 14 — Optional Login aur Private History

## Authentication aur authorization mein kya farq hai?
Authentication user ki session verify karti hai. Authorization decide karti hai ke woh user kis draft ya history row ko access kar sakta hai. API owner ID verified session se leti hai.

```sql
SELECT payload FROM neatnotes_drafts WHERE owner_id = $1 AND id = $2;
```

## Guest aur signed-in user ka flow kya hai?
Guest document upload, format, edit aur download kar sakta hai. Signed-in user named drafts save karta hai aur My notes & history mein filename, size aur download start ka time dekh sakta hai. Draft entries reopen hoti hain. Download history file binaries store nahi karti.

## Browser ki download event ka kya matlab hai?
App download initiation record karti hai. Browser disk save complete hone ka reliable signal nahi deta.

## PDF ki image mein likha text kaise niklega?
PDF extraction existing text layer padhti hai. Image-only text ke liye OCR chahiye. Agar PDF mein dono hon, app selectable text read karti hai aur jin pages par selectable text na mile unhein flag karti hai. Image aur text ek hi page par hon to us page ke image ke andar ka text bhi OCR tak missing ho sakta hai.
