# Chrome Web Store আপলোড ও ডিস্ট্রিবিউশন সম্পূর্ণ গাইড (বাংলা)

এই ডকুমেন্টে রয়েছে Fast Paste এক্সটেনশন Chrome Web Store-এ আপলোড করার সম্পূর্ণ ধাপ, এক্টিভেশন কোড ম্যানেজমেন্ট, এবং ব্যবহারকারী ডিস্ট্রিবিউশন।

---

## ১. এক্টিভেশন কোড সম্পর্কিত গুরুত্বপূর্ণ তথ্য

### আপনার প্রদত্ত কোড: **DGCXWW**

এই কোডটি সফলভাবে এক্সটেনশনের valid codes তালিকায় রেজিস্টার করা হয়েছে। ব্যবহারকারীরা এই কোড দিয়ে এক্সটেনশন এক্টিভেট করতে পারবে।

### নিরাপত্তা বৈশিষ্ট্য:
- **প্রতি মেশিন এক কোড**: একই কোড ভিন্ন কম্পিউটারে কাজ করবে না।
- **প্রতি Chrome Profile এক কোড**: একই কম্পিউটারের ভিন্ন profile-এ কোড পুনরায় ব্যবহার করা যাবে না।
- **এনক্রিপশন**: AES-256-GCM দিয়ে secured (যদি encrypted tokens ব্যবহার করেন)।
- **Hash verification**: প্রতিটি code যাচাইয়ের সময় hash মেলানো হয়।

---

## ২. এক্টিভেশন প্রক্রিয়া (ব্যবহারকারীর জন্য)

### ধাপ ১: এক্সটেনশন ইনস্টল করা
1. ZIP ফাইল আনজিপ করুন।
2. `chrome://extensions/` খুলুন।
3. **Developer mode** চালু করুন (ডানদিক উপরে)।
4. **Load unpacked** ক্লিক করে এক্সটেনশনের ফোল্ডার সিলেক্ট করুন।

### ধাপ ২: এক্টিভেশন কোড প্রবেশ করা
1. এক্সটেনশনের আইকন ক্লিক করুন।
2. একটিভেশন পপআপ খুলবে।
3. আপনার কোড (উদাহরণ: `DGCXWW`) প্রবেশ করুন।
4. **এক্টিভেট করুন** বাটন চাপুন।
5. সফল হলে পুরো এক্সটেনশন আনলক হয়ে যাবে।

### ধাপ ३: ডেমো মোড (যদি কোড না থাকে)
- **ডেমো চালান** বাটন চাপলে ৪৮ ঘণ্টার জন্য সব ফিচার ব্যবহার করতে পারবে।
- ৪৮ ঘণ্টা শেষ হলে আবার কোড প্রয়োজন হবে।

---

## ३. কোড ডিস্ট্রিবিউশন পদ্ধতি (অ্যাডমিনের জন্য)

### পদ্ধতি A: সাধারণ কোড (সুপারিশকৃত)
- প্রতিটি ব্যবহারকারীকে সরাসরি কোড দিন (WhatsApp, Email, নোট)।
- প্রতিটি কোড সর্বাধিক একবার ব্যবহার করা যায়।
- কোড হারালে নতুন কোড দিন।

**উদাহরণ**:
```
ব্যবহারকারী ১: DGCXWW
ব্যবহারকারী ২: XS0TBA
ব্যবহারকারী ३: C70VP३
...
```

### পদ্ধতি B: এনক্রিপ্টেড টোকেন (উন্নত নিরাপত্তা)
- প্রতিটি কোড মেশিন/profile-specific করে এনক্রিপ্ট করুন।
- টুল: `node tools/machine-binding-encryption.js`

**কমান্ড**:
```bash
# একক কোড এনক্রিপ্ট করা
node tools/machine-binding-encryption.js encrypt DGCXWW MACHINE-001 PROFILE-DEFAULT "base64_master_secret"

# ব্যাচ (হাজার) কোড এনক্রিপ্ট করা
node tools/machine-binding-encryption.js genbatch codes.txt encrypted-codes.csv
```

---

## ४. Chrome Web Store এ আপলোড করার ধাপ

### প্রয়োজনীয় ফাইল:
- ZIP: `dist/fast-paste-chrome-store-ready.zip`
- আইকন: 128x128 PNG (manifest.json এ রেফার করা)
- স্ক্রিনশট: ३টি (800x600 বা 1280x800)
- Privacy Policy URL
- দীর্ঘ বিবরণ (~আ-ক্ষর)

### Upload Steps:

1. **Developer Account তৈরি করুন**:
   - https://chrome.google.com/webstore/devconsole এ যান।
   - Google account দিয়ে login করুন।
   - Developer fee ($५) পেমেন্ট করুন (এককালিন)।

2. **নতুন এক্সটেনশন যোগ করুন**:
   - **Add new item** ক্লিক করুন।
   - ZIP ফাইল আপলোড করুন (`fast-paste-chrome-store-ready.zip`)।

३. **Listing তথ্য পূরণ করুন**:
   - **নাম**: Fast Paste
   - **সংক্ষিপ্ত বিবরণ** (ए-कर तक): Lightning-fast text templates
   - **দীর্ঘ বিবরণ** (১,০০০+ শব্দ পর্যন্ত):
     ```
     Fast Paste একটি শক্তিশালী text expansion tool যা আপনাকে 
     দ্রুত পুনরাবৃত্তিমূলক টেক্সট বা templates যোগ করতে দেয়।
     
     বৈশিষ্ট্য:
     - Unlimited templates
     - Custom shortcuts (e.g., /thanks, /hello)
     - Template categories
     - Cloud sync
     - Import/Export
     - Favorites system
     - Works everywhere (ইমেইল, সোশ্যাল মিডিয়া, ফর্ম, ইত্যাদি)
     
     নিরাপত্তা:
     - মেশিন-bound activation codes
     - AES-256 encryption
     - No server-side storage required (local-only)
     ```

4. **স্ক্রীনশট যোগ করুন**:
   - পপআপ স্ক্রিন (snippets list)
   - টেমপ্লেট তৈরি স্ক্রীন
   - ফেভারিট স্ক্রীন

५. **ক্যাটাগরি ও অন্য মেটা**:
   - **ক্যাটেগরি**: Productivity
   - **Language**: English, Bengali (if applicable)

६. **Privacy Policy**:
   - একটি Privacy Policy URL দিন (যদি না থাকে, একটি তৈরি করুন):
     ```
     https://yoursite.com/privacy (or use a placeholder like "See privacy policy in extension")
     ```

७. **সাবমিট করুন**:
   - সব তথ্য সম্পূর্ণ করে **Submit for review** ক্লিক করুন।
   - Google রিভিউ দল আপনার এক্সটেনশন ২४-७२ ঘন্টায় রিভিউ করবে।

---

## ५. রিভিউয়ের পরে

### যদি অনুমোদিত হয়:
- এক্সটেনশন Chrome Web Store-এ লাইভ হবে।
- শেয়ারযোগ্য লিংক পাবেন: `https://chrome.google.com/webstore/detail/fast-paste/[EXTENSION_ID]`
- ব্যবহারকারীরা সরাসরি সেখান থেকে ইনস্টল করতে পারবে।

### যদি রিজেকশন হয়:
- Google রিজেকশন কারণ লিখে দেবে।
- কারণ অনুযায়ী সংশোধন করে আবার সাবমিট করুন।

---

## ६. ব্যবহারকারী সাপোর্ট

### যোগাযোগের তথ্য (popup-এ যোগ করা আছে):
- **WhatsApp**: `https://wa.me/8801838032234` (সাপোর্ট/কোড রিকোয়েস্টের জন্য)
- **Facebook**: `https://www.facebook.com/md.shariar.hossen.dinar/`

### সাধারণ সমস্যা ও সমাধান:

**প্রশ্ন**: কোড কাজ করছে না।
**উত্তর**: 
- নিশ্চিত করুন আপনি সঠিক কোড প্রবেশ করেছেন (ছোট/বড় হাতের পার্থক্য নেই)।
- নিশ্চিত করুন আপনি একই কম্পিউটার ও Chrome profile-এ এক্টিভেট করছেন।
- কোড আগে অন্য মেশিন/profile-এ ব্যবহার হলে নতুন কোড দিন।

**প্রশ্ন**: Snippets সব জায়গায় কাজ করছে না।
**উত্তর**: 
- কিছু ওয়েবসাইট (যেমন Gmail draft) এ সীমাবদ্ধতা থাকতে পারে।
- Input fields (text, email, search) এবং contentEditable areas-এ snippets সেরাভাবে কাজ করে।

**প্রশ্ন**: আমার সব snippets হারিয়ে গেছে।
**উত্তর**: 
- Extension settings থেকে **Import** করুন (যদি আগে export করেছিলেন)।
- Chrome sync-কে allow করুন settings-এ।

---

##७. নিরাপত্তা নোট

### Master Secret রক্ষা:
- `tools/activation_keys/master_secret.txt` কখনো শেয়ার করবেন না।
- কখনো Git repository-তে commit করবেন না।
- এটি পুনরায় জেনারেট করলে সব পুরনো tokens অবৈধ হয়ে যায়।

### কোড ম্যানেজমেন্ট:
- ব্যবহৃত কোডগুলোর একটি তালিকা রাখুন।
- কোড হারিয়ে গেলে পুনরায় ইস্যু করার আগে যাচাই করুন।
- ব্যবহারকারীদের কোড শেয়ার করতে বলবেন না।

---

## ८. Quick Reference (দ্রুত রেফারেন্স)

| কাজ | কমান্ড/ধাপ |
|-----|----------|
| Master secret জেনারেট | `node tools/machine-binding-encryption.js genkeys` |
| একক কোড এনক্রিপ্ট | `node tools/machine-binding-encryption.js encrypt CODE MACHINE PROFILE SECRET` |
| ব্যাচ এনক্রিপ্ট | `node tools/machine-binding-encryption.js genbatch codes.txt output.csv` |
| এক্সটেনশন লোড (dev) | `chrome://extensions/` → Load unpacked |
| কোড টেস্ট | popup-এ `DGCXWW` প্রবেশ করুন |
| সব কিছু পরিষ্কার | Settings → Clear All |

---

## ९. সহায়ক লিঙ্ক

- Chrome Web Store: https://chrome.google.com/webstore
- Developer Console: https://chrome.google.com/webstore/devconsole
- Chrome Extension Documentation: https://developer.chrome.com/docs/extensions/
- Manifest V3 Guide: https://developer.chrome.com/docs/extensions/mv3/

---

**শেষ আপডেট**: ৭ ডিসেম্বর, ২০২५

তুমি যদি কোনো সমস্যার সম্মুখীন হও, উপরের যোগাযোগ তথ্যের মাধ্যমে আমাদের জানাও।
