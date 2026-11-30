# Day 3 — JavaScript Interview Questions

## 1. `change` event kab chalta hai?
Jab file picker ki selection change hoti hai. `fileInput.files[0]` se pehli selected file milti hai.

## 2. Promise kya hai?
Promise aise operation ka future result represent karta hai jo abhi complete nahi hua. `file.text()` successful read par text deta hai aur failure par reject hota hai.

## 3. `async` aur `await` kya karte hain?
`async` function Promise return karta hai. `await file.text()` handler ko result milne tak pause karta hai. Browser is dauran doosre actions handle kar sakta hai, jaise Remove click.

## 4. `try/catch` kyun use kiya?
Read fail ho to rejected Promise ko handle karke user ko message dikhate hain. User dobara wahi file choose kar sake, is liye failed read ke baad picker reset karte hain.

## 5. Empty file aur blank file mein kya farq hai?
Empty file zero bytes ki hai. Blank file mein spaces ya newlines ho sakte hain. Is liye size pehle check hota hai, phir read ke baad `text.trim()` se blank content check hota hai.

## 6. Purani file ka preview nayi file par overwrite kaise roka?
Har selection ka version number hai. `await` ke baad version match na kare to purana result ignore karte hain. Remove bhi version change karta hai.

## 7. Preview mein `textContent` aur `white-space: pre-wrap` kyun hain?
`textContent` uploaded text ko plain text rakhta hai. `pre-wrap` spaces aur newlines preserve karta hai aur lambi lines ko wrap hone deta hai.

## 8. Kya `file.text()` server par upload karta hai?
Yeh browser mein selected file ko UTF-8 text ke taur par read karta hai. Day 3 mein TXT ka actual preview hai. PDF aur DOCX extraction Day 8 mein hai.
