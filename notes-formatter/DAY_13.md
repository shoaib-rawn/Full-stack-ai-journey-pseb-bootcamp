# Day 13 — SQLite Draft Persistence

## Database persistence kya hai?
SQLite data local disk par rakhti hai. Is liye same browser se page reload ke baad saved draft open ho sakta hai.

```sql
SELECT payload, status, updated_at FROM drafts WHERE owner = ?;
```

## Parameter binding kyun?
Browser ka draft ID SQL string mein concatenate karne ke bajaye parameter ke taur par bind hota hai. Upsert current browser ki latest draft insert ya update karta hai.

## Browser ko apni draft kaise milti hai?
Random browser ID HttpOnly cookie mein rehti hai. GET isi ID se row lookup karta hai. Day 14 mein account authentication aur hosted storage ka kaam hoga. Local SQLite Vercel par disabled hai.
