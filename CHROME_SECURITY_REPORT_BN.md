# Chrome Web Store সিকিউরিটি রিপোর্ট (বাংলা)

এই রিপোর্টে প্যাকেজের নিরাপত্তা, সম্ভাব্য ঝুঁকি, এবং স্টোর রিভিউয়ের জন্য নেওয়া পদক্ষেপগুলো বর্ণনা করা হয়েছে।

সংক্ষিপ্ত সারাংশ:
- `manifest.json` ম্যানিফেস্ট V3 ব্যবহার করে।
- কোনো `eval()` বা `new Function()` ব্যবহার নেই।
- সাভভাবে `innerHTML` ব্যবহার করা হয়েছে যেখানে প্রয়োজনীয়তামত `escapeHtml()` প্রয়োগ করা আছে। বেশ কিছু জায়গায় `innerHTML` ব্যবহার ছিল; স্টোর-রিভিউ সুবিধার জন্য পপআপে inline event handlers সরিয়ে DOM-event listeners ব্যবহার করা হয়েছে।
- `tools/` এবং `activation_keys/master_secret.txt` ফাইলগুলো ZIP-এ অন্তর্ভুক্ত করা হয়নি।

Permissions এবং প্রয়োগ:
- `permissions` তালিকা (manifest.json): `storage`, `activeTab`, `scripting`, `notifications`, `alarms`, `sidePanel`
  - সুপারিশ: যদি `sidePanel` বা `activeTab` প্রয়োজন না হয়, তা হটাতে পারেন। অতিরিক্ত permissions রিভিউ এ সময় প্রশ্ন তুলতে পারে।
- `host_permissions`: `"<all_urls>"` — এই permission needed হলে রিভিউতে ব্যাখ্যা দিন (snippets সব ওয়েবসাইটে কাজ করার জন্য)।

CSP (Content Security Policy) ও Inline JS:
- Chrome Web Store রিভিউতে inline JS (HTML-এ script tag ভিতরে বা onclick attribute) সীমাবদ্ধ।
- আমরা `popup.html`-এ inline handlers সরিয়ে দিয়েছি; এখন সব ইভেন্ট listeners JS-এ যুক্ত করা হচ্ছে (CSP-compliant)।

Content Script Behavior:
- `content.js` content script হিসেবে `<all_urls>`-এ লোড হয় এবং ফর্ম এলিমেন্টগুলোর ওপর listener যোগ করে। এটি DOM ধারণা অনুযায়ী `textContent`/`value` ব্যবহার করে, `innerHTML`-এ সোজাসুজি HTML ইনজেকশন করে না — ফলে XSS-ঝুঁকি কমে।

Demo ফিচার (48 ঘণ্টা):
- `popup.js` ও `background.js`-এ demo flow আছে:
  - প্রথমবার `demoBtn` চাপলে local-storage-এ `demoStartedAt` সেট হয় এবং sync-level `demoDevices`-এ deviceId যোগ হয়।
  - `background.js`-এর `demo_notify` alarm 48 ঘন্টার ভিতরে demo-কে কার্যকর রাখে।
  - লজিকটি 48 ঘণ্টা সারা-প্রোফাইল/ডিভাইসে ডেমো সীমাবদ্ধ রাখে — এটি সঠিকভাবে কাজ করবে (sync-list ব্যবহার করে একই সাইন-ইন ইউজারকে একাধিক প্রোফাইলে ডেমো পুনরাবৃত্তি বাধা দেয়)।

Activation কোড যাচাই ও সুপারিশ:
- আপনি যদি 3000 কোড সরবরাহ করেন, সেগুলো সরাসরি ক্লায়েন্টে এমবেড করা সেরা উপায় নয় (বড় তালিকা ক্লায়েন্ট-সাইডে রাখলে রিভিউ বা সিকিউরিটি ঝুঁকি বাড়ে)।
- সুপারিশ 1 (সেফিস্ট): অ্যাডমিন টুল (`tools/machine-binding-encryption.js`) দিয়ে প্রতিটি ব্যবহারকারীর কোড এনক্রিপ্ট করে দিন — এটি master secret দ্বারা সুরক্ষিত ও মেশিন-বাইন্ড।
- সুপারিশ 2 (সরল): যদি আপাতত দ্রুত টেস্টের জন্য একটি কোড লাগবে, আপনি একটি কোড এখানে দিয়ে দিন, আমি লোকালি `activation` ফ্লো সিমুলেট করে দেখাবো কোড কাজ করছে কিনা।
- বর্তমানে `activation-strict.js` এ এম্বেড করা কিছু valid codes আছে — আপনি চাইলে সেখানে কনফিগার করে পরীক্ষা করা যাবে, কিন্তু production-ready পদ্ধতি হিসেবে encrypted tokens ব্যবহার করাই উত্তম।

Master secret ও গোপনীয়তা:
- `tools/activation_keys/master_secret.txt` ফাইলটি কখনো ZIP-এ প্লেস করা হয়নি এবং রিপোজিটরেও commit করা উচিত নয়।
- master secret পুনরায় জেনারেট করলে আগের কোডগুলো ইনভ্যালিড হয়ে যাবে — এ বিষয়ে সতর্কতা প্রয়োজন।

পরবর্তী সুপারিশিত কাজ:
1. আপনি যদি চান আমি 3000 কোড ইন্টারগ্রেট করে একটি নিরাপদ পদ্ধতি সেটআপ করব — আমি `tools/generate-encrypted-codes.ps1` দিয়ে ব্যাচ প্রসেস করে এনক্রিপ্টেড টোকেন তৈরি করে দেব (কিন্তু master secret নিরাপদে রাখা লাগবে)।
2. আপলোডের আগে আমি আরও একটি quick smoke-test চালাবো: ZIP লোড করে লোকাল `Load unpacked` করে activation & demo flow চেক করব এবং রিভিউ সম্ভাব্য ইস্যুগুলো রিপোর্ট করব।

যদি আপনি চান আমি এখনই একটি sample activation কোড টেস্ট করি, তাহলে এখানে একটি কোড পাঠান (বা অনুমতি দিন যে আমি `activation-strict.js`-এর অভ্যন্তরীণ valid list থেকে একটি কোড বেছে নেব এবং লোকালি সিমুলেট করব)।
