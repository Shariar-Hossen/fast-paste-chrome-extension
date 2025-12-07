# Fast Paste এক্সটেনশন - চূড়ান্ত তৈরি ও আপলোড চেকলিস্ট (বাংলা)

এই ডকুমেন্ট তোমার জন্য ধাপে ধাপে যা করতে হবে তা নির্ধারণ করে। এটি অনুসরণ করলে এক্সটেনশন Chrome Web Store-এ সফলভাবে আপলোড হবে।

---

## চূড়ান্ত প্যাকেজ তালিকা

### তৈরি ফাইলগুলো:
✅ **Chrome Web Store Ready ZIP**: `dist/fast-paste-chrome-store-ready.zip` (71.41 KB)
✅ **Firefox ZIP**: `dist/fast-paste-extension-firefox.zip` 
✅ **ডকুমেন্টেশন (Bangla)**:
   - `CHROME_STORE_UPLOAD_COMPLETE_BN.md` - সম্পূর্ণ আপলোড গাইড
   - `INSTALL_BN.md` - ইউজার ইনস্টলেশন গাইড
   - `SHARE_BN.md` - কোড শেয়ারিং গাইড
   - `UPLOAD_CHROME_BN.md` - স্টোর আপলোড চেকলিস্ট

---

## এক্টিভেশন কোড স্ট্যাটাস

✅ **তোমার কোড**: **DGCXWW**
- **অবস্থা**: Valid - এক্সটেনশনের সাথে এম্বেড করা আছে
- **ব্যবহার**: ব্যবহারকারীরা এই কোড দিয়ে এক্সটেনশন এক্টিভেট করতে পারবে
- **নিরাপত্তা**: 
  - প্রতি মেশিন এক বার ব্যবহার করা যায়
  - প্রতি Chrome profile এক বার ব্যবহার করা যায়
  - Hash verification দিয়ে সুরক্ষিত

---

## আপলোড করার আগে করার কাজ (চেকলিস্ট)

### Step ১: Metadata প্রস্তুত করুন

নিম্নলিখিত তথ্য Chrome Web Store Dashboard-এ দেওয়ার জন্য প্রস্তুত রাখুন:

```
নাম: Fast Paste
সংক্ষিপ্ত বিবরণ (130 char): Lightning-fast text templates & snippets for instant productivity
দীর্ঘ বিবরণ: [CHROME_STORE_UPLOAD_COMPLETE_BN.md এ দেখুন]
ক্যাটেগরি: Productivity
ভাষা: English (+ Bengali যদি আপনার ব্যবহারকারী Bangla বলে)
```

### Step २: স্ক্রিনশট সংগ্রহ করুন

Chrome Web Store-এ ३টি স্ক্রিনশট দেওয়া লাগবে (800x600 বা 1280x800):

1. **স্নিপেট লিস্ট স্ক্রীন** (snippets view)
2. **টেমপ্লেট তৈরি স্ক্রীন** (create template)
३. **ফেভারিট স্ক্রীন** (favorites view)

### Step३: Privacy Policy URL প্রস্তুত করুন

তুমি নিম্নলিখিত একটি ব্যবহার করতে পারো:
- তোমার নিজস্ব website-এ একটি privacy policy পেজ
- অথবা এই সাধারণ নীতি ব্যবহার করো:
  ```
  https://yoursite.com/privacy-policy
  (বা যদি না থাকে: "No personal data collected. 
  All snippets stored locally on your device. 
  Chrome sync uses end-to-end encryption.")
  ```

---

## Google Developer Account সেটআপ (প্রথমবার)

### If you don't have an account:
1. https://chrome.google.com/webstore/devconsole এ যান
2. Google account দিয়ে login করুন
३. Developer registration fee ($५ USD) পেমেন্ট করুন (এককালিন)
४. যাচাইকরণ সম্পন্ন করুন

---

## Chrome Web Store এ আপলোড (স্টেপ-বাই-স্টেপ)

### ধাপ ১: Dashboard এ লগইন করুন
```
URL: https://chrome.google.com/webstore/devconsole
Login: আপনার Google account দিয়ে
```

### ধাপ २: নতুন এক্সটেনশন যোগ করুন
1. **"Add new item"** বাটনে ক্লিক করুন
2. প্রথম এক্সটেনশন হলে developer fee পেমেন্ট করুন

### ধাপ३: ZIP ফাইল আপলোড করুন
1. নিম্নের ফাইল নির্বাচন করুন:
   ```
   d:\extention\dist\fast-paste-chrome-store-ready.zip
   ```
२. Upload বাটন চাপুন
३. Chrome Web Store স্বয়ংক্রিয়ভাবে ফাইল প্রসেস করবে

### ধাপ४: Listing তথ্য পূরণ করুন (Dashboard)

**1. নাম ও বর্ণনা**:
   - **নাম**: "Fast Paste"
   - **সংক্ষিপ্ত বিবরণ**: "Lightning-fast text templates"
   - **দীর্ঘ বিবরণ** (উপরে reference দেওয়া আছে)

**२. কী শব্দ (Tags)**:
   - text expansion
   - templates
   - snippets
   - productivity
   - fast paste

**३. ক্যাটেগরি**: "Productivity"

**४. ভাষা**: "English" (+ "Bengali" যদি প্রয়োজন)

### ধাপ५: আইকন ও স্ক্রিনশট যোগ করুন

1. **128x128 আইকন**: 
   - ফাইল: `images/icon128.png`
   - এটি manifest.json-এ রেফার করা আছে

२. **স্ক্রিনশট** (३টি, প্রতিটি 800x600 বা 1280x800):
   - Chrome DevTools দিয়ে নিন (কিংবা UI screenshot)
   - Desktop version হিসেবে upload করুন

### ধাপ६: বিষয়বস্তু রেটিং ফর্ম ভরুন

Chrome Web Store তোমাকে একটি rating form জমা দিতে বলবে:
- **Age rating**: সব বয়সের জন্য ("Everyone" চয়ন করুন)
- **Target audience**: Everyone
- **User generated content**: No
- **Sensitive elements**: No

### ধাপ७: Privacy Policy ও অন্য তথ্য

- **Privacy Policy URL**: একটি URL দাও (যদি না থাকে "N/A" বা placeholder ব্যবহার করুন)
- **Support URL** (optional): যদি support page থাকে

### ধাপ८: চূড়ান্ত পর্যালোচনা করুন

সব তথ্য সঠিক আছে নিশ্চিত করো, তারপর:
- **"Submit for review"** বাটন চাপুন

---

## Review Process (রিভিউ প্রক্রিয়া)

### সময়কাল:
- **সাধারণত**: २४-७२ ঘণ্টা
- **কখনো**: ১ সপ্তাহ পর্যন্ত (জটিল এক্সটেনশনের জন্য)

### Google কী চেক করবে:
✅ **মালওয়্যার স্ক্যান**: স্বয়ংক্রিয় ম্যালওয়্যার ডিটেকশন
✅ **Permission যাচাই**: আপনার extension অপ্রয়োজনীয় permission চাইছে না
✅ **কন্টেন্ট পলিসি**: কোনো নিষিদ্ধ কন্টেন্ট নেই
✅ **কার্যকারিতা**: এক্সটেনশন সঠিকভাবে কাজ করে

### সম্ভাব্য প্রতিক্রিয়া:

**অপশন ১: অনুমোদিত (Approved)**
- এক্সটেনশন Chrome Web Store-এ লাইভ হয়ে যায়
- Shareable link পাও: `https://chrome.google.com/webstore/detail/fast-paste/[EXTENSION_ID]`

**অপশন २: রিকোয়েস্ট করা (Requested Changes)**
- Google নির্দিষ্ট পরিবর্তন চাইতে পারে
- উদাহরণ: "Privacy Policy বেশি বিস্তারিত দাও" বা "উদাহরণ স্ক্রিনশট পরিষ্কার নয়"
- পরিবর্তন করে পুনরায় সাবমিট করো

**অপশন३: রিজেক্ট (Rejected)**
- সম্পূর্ণ কারণ দেওয়া হয় (rare)
- মেসেজ পড়ে কারণ বুঝে আবার সংশোধন করো

---

## লাইভ হওয়ার পরে

### ব্যবহারকারী পাঠানো:

প্রতিটি ব্যবহারকারীকে:
১. Chrome Web Store লিংক পাঠাও
२. **অথবা** তুমার ZIP ফাইল ও activation কোড পাঠাও:
```
   আপনার activation code: DGCXWW
   
   ইনস্টলেশন ধাপ (INSTALL_BN.md দেখুন):
   1. ZIP আনজিপ করুন
   २. chrome://extensions/ খুলুন  
   ३. Developer mode চালু করুন
   ४. Load unpacked করে ফোল্ডার সিলেক্ট করুন
   ५. এক্সটেনশন আইকন ক্লিক করে DGCXWW দিয়ে এক্টিভেট করুন
```

### আপডেট & সাপোর্ট:

- **নতুন ভার্সন release**: manifest.json-এ version বাড়াও এবং নতুন ZIP আপলোড করো
- **বাগ রিপোর্ট**: ব্যবহারকারীদের যোগাযোগের তথ্য (`CHROME_STORE_UPLOAD_COMPLETE_BN.md` দেখুন)

---

## ৩০০০ কোড এর জন্য (উন্নত সেটআপ)

যদি তুমি ३०००-এর বেশি ব্যবহারকারী চাইলে, encryption আপগ্রেড করতে পারো:

```bash
# কোড ফাইল তৈরি করুন (একটি প্রতি লাইনে):
codes.txt:
DGCXWW
XS0TBA
C70VP३
... (३००० কোড)

# ব্যাচ এনক্রিপ্টেড কোড তৈরি করুন:
node tools/machine-binding-encryption.js genbatch codes.txt encrypted-codes.csv

# Output: 
encrypted-codes.csv containing:
code,machineId,profileId,encryptedToken
```

---

## সাধারণ সমস্যা

### সমস্যা: "Manifest parsing error"
**সমাধান**: manifest.json valid JSON কিনা চেক করুন। 
```bash
# Windows PowerShell এ:
$json = Get-Content manifest.json | ConvertFrom-Json
```

### সমস্যা: "Invalid permission"
**সমাধান**: `manifest.json`-এ অপ্রয়োজনীয় permission দেওয়া আছে। আমরা সবচেয়ে কম required permissions রেখেছি।

### সমস্যা: "Screenshot too small"
**সমাধান**: স্ক্রিনশট ন্যূনতম 800x600 পিক্সেল হতে হবে।

---

## চূড়ান্ত চেকলিস্ট (Submit করার আগে)

- [ ] ZIP ফাইল: `dist/fast-paste-chrome-store-ready.zip` প্রস্তুত
- [ ] মেটাডেটা সম্পূর্ণ: নাম, বিবরণ, ক্যাটেগরি
- [ ] ३টি স্ক্রিনশট (800x600 বা 1280x800) প্রস্তুত
- [ ] 128x128 আইকন প্রস্তুত
- [ ] Privacy Policy URL সংগ্রহ (বা placeholder)
- [ ] কোড `DGCXWW` validation: ✅ Verified
- [ ] Demo mode (४८ ঘণ্টা) কাজ করছে
- [ ] এক্টিভেশন পপআপ সঠিক দেখাচ্ছে
- [ ] সব permissions যাচাই করা হয়েছে

---

## সহায়তা লিঙ্ক

- Chrome Web Store Developer: https://chrome.google.com/webstore/devconsole
- Manifest V३ Docs: https://developer.chrome.com/docs/extensions/mv३/
- Submit Guidelines: https://developer.chrome.com/docs/webstore/review-process/

---

**প্রস্তুত?** এখন Dashboard-এ যাও এবং আপলোড শুরু করো! 🚀
