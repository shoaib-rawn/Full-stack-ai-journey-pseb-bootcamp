# Day 4 — React Interview Questions

## 1. React component kya hai?
Reusable UI ka hissa. `UploadBox` file picker aur status dikhata hai. `Preview` selected TXT ya sample dikhata hai.

## 2. JSX kya hai?
JavaScript mein UI likhne ki syntax. JSX mein `className` CSS class set karta hai aur `{details.name}` JavaScript ki value dikhata hai. Vite JSX ko browser ke liye transform karta hai.

## 3. Props aur state mein kya farq hai?
Props parent se aane wali values ya callbacks hain. State component ki badalti hui data hai. `App` mein `format` state hai aur `Preview` usay prop ke taur par receive karta hai.

## 4. `useState` se kya milta hai?
Current value aur usay update karne ka function. `setFormat("study")` ke baad React updated state se UI render karta hai.

## 5. Desktop cards aur mobile buttons sync kaise rehte hain?
Dono `App` ki ek hi `format` state use karte hain. Dono ka `onSelect` callback usi state ko update karta hai. Shared state ko common parent mein rakhna lifting state up kehlata hai.

## 6. Controlled radio button kya hai?
React state uska `checked` decide karti hai. `checked={format === id}` selected style dikhata hai aur `onChange` parent ko selection batata hai.

## 7. `useRef` kab use kiya?
File picker reset ya focus karne ke liye DOM ref use ki. Ek doosri ref mein read version rakha, taake purani TXT read ka result ignore ho. Ref ki value update karne se render schedule nahi hota.

## 8. `useEffect` is app mein kya karta hai?
Jab preview content, style ya mobile panel change ho, effect preview ka scroll top par reset karta hai.

## 9. React list mein `key` kyun chahiye?
Stable key React ko batati hai ke kaunsa item kis option se match karta hai. Format options mein `clean`, `study` aur `revision` IDs keys hain.

## 10. TXT ko JSX mein `{textPreview.text}` se kyun render kiya?
React string ko plain text ke taur par dikhata hai. Agar file mein `<b>Hello</b>` likha ho, preview mein woh literal text rahega.
