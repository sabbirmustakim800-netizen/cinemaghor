# সিনেমাঘর — Firebase মুভি স্ট্রিমিং সাইট

Next.js দিয়ে বানানো মুভি দেখার প্ল্যাটফর্ম। মুভির ডাটা আসে **Firebase Firestore** থেকে।
বিজ্ঞাপন আসে আপনার দেওয়া Adsterra কোড থেকে।

## যা যা আছে

- হোম পেজ: ফিচার্ড মুভি, সার্চ, জেনার ফিল্টার, মুভি গ্রিড
- ওয়াচ পেজ: ভিডিও প্লেয়ার + ডাউনলোড বাটন + রিলেটেড মুভি
- **প্রি-রোল**: ভিডিও শুরুর আগে ৩০ সেকেন্ডের অ্যাড (প্রতিবার প্লে শুরুতে)
- **মিড-রোল**: ভিডিও ২০ মিনিট চলার পর ৩০ সেকেন্ডের অ্যাড, তারপর ভিডিও আবার চলে
- **ডেইলি অ্যাড**: প্রতি ২৪ ঘণ্টায় একবার ৩০ সেকেন্ডের অ্যাড (ব্রাউজারে সেভ থাকে)
- **ডাউনলোড অ্যাড**: ডাউনলোড ক্লিকে ৩টি অ্যাড (প্রতিটি ২০ সেকেন্ড = মোট ১ মিনিট), তারপর ডাউনলোড শুরু
- **অ্যাড ব্লকার ব্লক**: অ্যাড ব্লকার চালু থাকলে সাইটের ভেতরে ঢোকা যায় না; বন্ধ করলে পেজ নিজেই আবার চালু হয়
- সব সময়-সীমা বদলাতে চাইলে `lib/adConfig.ts` ফাইল দেখুন

## Firebase সেটআপ

1. https://console.firebase.google.com এ একটি প্রজেক্ট খুলুন।
2. Build → **Firestore Database** → Create database (Production mode)।
3. Project settings → General → Your apps → Web app যোগ করুন। যে কনফিগ পাবেন সেটি `.env.local` (লোকাল) বা Render-এর Environment Variables-এ বসান:

```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

4. Firestore Rules (সবার জন্য পড়া যাবে, লেখা বন্ধ):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /movies/{movieId} {
      allow read: if true;
      allow write: if false;
    }
  }
}
```

## মুভি যোগ করার নিয়ম

Firestore-এ `movies` নামের কালেকশন বানান। প্রতিটি ডকুমেন্টে এই ফিল্ডগুলো দিন
(যেকোনো একটি ডকুমেন্ট আইডি, যেমন `rater-tren`):

| ফিল্ড | ধরন | উদাহরণ |
|---|---|---|
| title | string | রাতের ট্রেন |
| description | string | গল্পের বিবরণ |
| poster | string | পোস্টারের URL (Firebase Storage বা যেকোনো লিংক) |
| backdrop | string | অপশনাল, বড় ছবি (হিরো/প্লেয়ার পোস্টার) |
| videoUrl | string | মুভির ভিডিও লিংক (mp4 / m3u8 নয়) |
| downloadUrl | string | ডাউনলোড লিংক |
| year | string/number | 2025 |
| genres | array অথবা কমা দিয়ে string | ["থ্রিলার", "রহস্য"] |
| duration | string | ২ ঘণ্টা ১০ মিনিট |
| rating | number | 8.4 |
| featured | boolean | true (হিরোতে দেখাবে) |
| createdAt | timestamp/number | নতুন মুভি আগে দেখাতে ব্যবহার হয় |

Firebase কনফিগ না থাকলে সাইটটি ডেমো মুভি দেখায়, যাতে আপনি সাথে সাথে প্রিভিউ দেখতে পারেন।

## বিজ্ঞাপন

সব বিজ্ঞাপন কোড `lib/adConfig.ts` আর `components/AdUnit.tsx`-এ আছে:

- Popunder/গ্লোবাল স্ক্রিপ্ট: `afders.org/1/...`
- ব্যানার iframe: `bicea.org/22/...` (৭২৮x৯০, ৩০০x২৫০, ৩২০x৫০, ৪৬৮x৬০, ১৬০x৬০০, ১৬০x৩০০)
- কন্টেইনার অ্যাড: `bicea.org/21/...` + `container-...` div
- স্ক্রিপ্ট অ্যাড: `bicea.org/14/...`
- ডিরেক্ট লিংক: `arwf.org/4/...` (ডাউনলোড ক্লিকে নতুন ট্যাবে খোলে; বন্ধ করতে `OPEN_DIRECT_LINK_ON_DOWNLOAD = false` করুন)

## লোকালি চালানো

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run start
```

## Render-এ ডিপ্লয়

রিপোজিটরিতে `render.yaml` আছে। Render → New → Blueprint, এই রিপো সিলেক্ট করুন।
তারপর Environment Variables-এ উপরের ছয়টি Firebase ভ্যালু বসান। Build command: `npm install && npm run build`, Start command: `npm run start`।
