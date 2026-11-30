# Day 12 — PDF Generation aur Compression

## Generated PDF ki size kahan se aati hai?
Browser mein jsPDF notes ko PDF Blob banata hai. `blob.size` actual bytes hain. Pehle original PDF banti hai aur Compress par compressed streams wali version banti hai.

```ts
const saved = 100 * (original.size - candidate.size) / original.size;
const output = candidate.size < original.size ? candidate : original;
```

## Skip kya karta hai?
Generated original PDF select hoti hai. Compress bhi original retain karta hai agar candidate smaller na ho. File browser download se save hoti hai aur app home par wapas aati hai. Home par Download again available hai.

## PDF kab fail ho sakti hai?
Current exporter standard Western fonts use karta hai. Unsupported characters par clear error deta hai. Source notes browser mein available rehte hain.
