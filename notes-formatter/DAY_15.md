# Day 15 — Long requests, cancellation aur AI budget

## Long note ko chunks mein kyun bhejte hain?
Chhote requests provider timeout aur context limits ko manage karte hain. Browser parts ek ek karke bhejta hai aur completed parts memory mein rakhta hai. Cancel ya retry ke baad wahi file/style ho to incomplete part se resume hota hai.

## Cancel kab kaam karta hai?
`AbortController` fetch aur retry wait ko cancel karta hai. File ya style badalne par previous request cancel ho jati hai. Provider ko pohanch chuki call ka charge cancel se reverse hona guaranteed nahi.

## Serverless par counter database mein kyun?
Do function instances parallel chal sakti hain. Neon Postgres mein same UTC date ki row par atomic upsert hota hai.

```sql
ON CONFLICT (period) DO UPDATE SET requests = budget.requests + 1
WHERE budget.requests < $1
```

## HTTP 429 aur 503 kab?
Daily cap par 429 aur reset time milta hai. Tracking unavailable ho to hosted app 503 deti hai. Format aur chat same budget use karte hain. Default 120 attempts per UTC day hai. Is mein provider retries aur long document ke parts count hote hain.

## Kya browser band karke baad mein resume ho sakta hai?
Current implementation browser session mein rehti hai. Persistent background queue ke liye separate worker aur stored job state chahiye.
