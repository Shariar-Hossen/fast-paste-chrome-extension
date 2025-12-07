# Chrome Web Store আপলোড নির্দেশিকা (বাংলা)

এই দলিলে ধাপে ধাপে দেওয়া আছে কিভাবে Fast Paste এক্সটেনশন Chrome Web Store-এ আপলোড করবেন এবং কী কী ফাইল/চেকলিস্ট প্রয়োজন।

প্রয়োজনীয়তা ও প্রস্তুতি:
- Google Developer account (এককালেই $5 এককালিক developer registration fee থাকতে পারে)
- ZIP প্যাকেজ (manifest.json সহ এক্সটেনশনের রুট ফোল্ডার ইনক্লুড করা)
- 128x128 PNG আইকন (manifest.json-এ রেফার করা)
- প্রাইভেসি পলিসি URL (যদি আপনি `storage` বা `identity` বা ব্যবহারকারীর ডেটা অ্যাক্সেস করেন)
- লং/শর্ট বিবরণ, স্ক্রিনশট (২-৩টি), ক্যাটেগরি, লেংগুয়েজ

ফাইল প্রস্তুতি (রিপোজিটর থেকে):
- নিশ্চিত করুন `manifest.json`-এ নিম্নলিখিত আছে এবং সঠিক:
  - `manifest_version: 3`
  - `name`, `version`, `description`
  - `icons` (128x128) ও প্রয়োজনীয় `permissions`
  - `background.service_worker` উল্লেখ আছে (service worker file)
- সরান `tools/`, `archive/` ও ডেভ-টুল ফাইলগুলো ZIP-এ দেওয়া হয়নি। (Store-এ কেবল runtime ফাইল দেওয়া উচিত)

নিরাপত্তা চেকলিস্ট (Store-এ বাধ্যতামূলক/সফল রিভিউ সহজ করে):
- eval()/new Function(): নেই (কোনো ডাইনামিক কোড ইভ্যাল নেই)
- No inline JavaScript inside HTML files: সমস্ত JS আলাদা ফাইল হিসেবে থাকার পরামর্শ
- Content Security Policy: manifest v3 uses service workers; avoid loading remote JS at runtime
- Permissions: `host_permissions` বা `permissions` ঠিক আছে (কিন্তু বেশি permissions কম রাখুন)
- Privacy: যদি ব্যবহারকারী ডেটা অ্যাক্সেস করেন (email, identity, storage sync), প্রাইভেসি পলিসি দরকার

প্যাকেজ তৈরি (সার্ভার/লোকাল কম্পিউটার):
1. একটি নতুন ফোল্ডার তৈরি করুন এবং কেবল রন্স-টাইম ফাইলগুলো কপি করুন:
   - `manifest.json`, `popup.html`, `popup.js`, `popup.css`, `background.js`, `content.js`, `images/`, `calculator/`, `activation-strict.js`, `machine-binding.js`
2. ZIP বানান (PowerShell উদাহরণ):
```powershell
New-Item -ItemType Directory -Path '.\dist' -Force
$items = @('manifest.json','popup.html','popup.js','popup.css','background.js','content.js','activation-strict.js','machine-binding.js','images','calculator')
Compress-Archive -Path $items -DestinationPath '.\dist\fast-paste-chrome-store.zip' -Force
```

Chrome Developer Dashboard-এ আপলোড:
1. https://chrome.google.com/webstore/devconsole এ লগইন করুন।
2. নতুন এক্সটেনশন যোগ করতে **Add new item** ক্লিক করুন এবং ডেভেলপার registration ফি প্রদান করুন (যদি না করেন)।
3. `fast-paste-chrome-store.zip` আপলোড করুন।
4. Listings fields পূরণ করুন: নাম, শর্ট/লং বিবরণ, ক্যাটেগরি, স্ক্রিনশট (800x600 বা 1280x800 সুপারিশ) এবং প্রাইভেসি পলিসি URL (প্রয়োজনে)।
5. আইকন/স্ক্রীনশট যোগ করুন।
6. এখন Submit for review করুন। সাধারণত Google রিভিউ কিছু সময় নেয় (ঘন্টা-২৪–৭২ বা বেশি)।

রিভিউয়ের পরে:
- যদি রিভিউ রিকোয়েস্ট করে: লজিক্যাল ব্যাখ্যা দিন এবং প্রয়োজনীয় পরিবর্তন করুন।
- একবার Approved হলে আপনি পেইড বা ফ্রি হিসেবে ডিস্ট্রিবিউশন সেট করতে পারবেন এবং Chrome Web Store থেকে ইনস্টল লিংক পাবেন।

টিপস:
- Permissions যত কম হবে তত ভালো — `host_permissions` হিসেবে `<all_urls>` থাকলে রিভিউয়ে প্রশ্ন উঠতে পারে; ঠিকভাবে বোঝান কেন এটি দরকার।
- Privacy Policy অবশ্যই থাকুক যদি আপনি `storage.sync` বা `identity` ব্যবহার করেন।
- Test: ZIPটি আপনার লোকাল Chrome-এ `Load unpacked` করে ধরা নিশ্চিত করুন সব ফিচার ঠিক আছে।

যদি আপনি চান আমি পুরো ZIP প্যাকেজ (Chrome-ready) বানিয়ে দেব এবং একটি ছোট Security Report লিখে দেব যাতে আপনি রিভিউ সাবমিট করার আগে দেখে নিতে পারেন।
