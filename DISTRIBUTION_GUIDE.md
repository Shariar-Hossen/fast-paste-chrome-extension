# Fast Paste - Protected Distribution Guide

## Version 1.1.0 - Strict Activation + Code Obfuscation

এই ডকুমেন্ট Local Distribution (লোকালি কাউকে ZIP দিয়ে ব্যবহার করানো) এর জন্য সম্পূর্ণ গাইড।

---

## 🔒 **সুরক্ষা বৈশিষ্ট্য**

### ১. **Code Obfuscation (কোড এনক্রিপশন)**
- সব JavaScript ফাইল minified এবং obfuscated
- Variable names random (মানুষ পড়তে পারবে না)
- Original code দেখা সম্ভব নয়
- Comments সব মুছে ফেলা

### २. **Strict Activation System (কঠোর অ্যাক্টিভেশন)**
- **কোনো Demo নেই** — শুধু Activation Code
- Activation Code ছাড়া Extension কাজ করবে না
- Activation Code দিয়ে প্রথমবার unlock করতে হবে
- Code validity ক্রসচেক এবং hash verification

### ३. **File Integrity Checking (ফাইল সুরক্ষা যাচাই)**
- Startup-এ critical files hash-check
- Modified file পেলে Extension বন্ধ
- Tampering detection

### ४. **Device Lock (ডিভাইস বাঁধাই)**
- User Agent থেকে unique device ID তৈরি
- Per-device activation tracking
- একটি কোড এক ব্রাউজার-এ একবার

---

## 🚀 **বিল্ড ও প্যাকেজিং ধাপ**

### **ধাপ ১: Obfuscate করুন**
```bash
npm install
npm run obfuscate
```

এটি তৈরি করবে: `dist/obfuscated/` ফোল্ডার obfuscated JS ফাইল সহ

### **ধাপ २: Obfuscated ফাইল ব্যবহার করুন**
```bash
# Option A: সরাসরি obfuscated ফাইল root-এ কপি করুন
copy dist\obfuscated\*.js . /Y
copy dist\obfuscated\calculator\*.js calculator\ /Y

# Option B: নতুন প্রজেক্ট তৈরি করুন obfuscated থেকে
xcopy dist\obfuscated\* .\dist_protected\ /S /Y
```

### **ধাপ ३: ZIP তৈরি করুন**
```bash
npm run zip
```

এটি তৈরি করবে: `dist/fast-paste-extension-v1.1.0.zip`

---

## 📦 **ডিস্ট্রিবিউশন ফ্লো**

### **আপনার দিক (ডেভেলপার)**

```
1. npm run obfuscate        ← সব JS এনক্রিপ্ট করুন
2. npm run zip              ← ZIP বানান (fast-paste-extension-v1.1.0.zip)
3. Generate Activation Codes ← নিচের কোড জেনারেটর ব্যবহার করুন
4. Share ZIP + Codes        ← ব্যবহারকারীদের দিন
```

### **ব্যবহারকারীর দিক**

```
1. ZIP ডাউনলোড করুন
2. Chrome → chrome://extensions/ খুলুন
3. Developer Mode চালু করুন
4. Load unpacked → ZIP-এর ফোল্ডার সিলেক্ট করুন
5. Popup খুলবে — Activation Code প্রবেশ করুন
6. ✅ Extension activated!
```

---

## 🔑 **Activation Code Generation (কোড তৈরি)**

সব valid codes `activation-strict.js`-এ embedded আছে:

```javascript
getValidCodes() {
  return [
    "DEMO01", "DEMO02", // Demo codes
    "1FUMGX", "XS0TBA", "DGCXWW", ... // Permanent codes
  ];
}
```

**আপনার নিজস্ব কোড তৈরি করতে:**

1. Node.js-এ একটি কোড জেনারেটর স্ক্রিপ্ট চালান:

```javascript
// generate-codes.js
function generateCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Generate 10 codes
for (let i = 0; i < 10; i++) {
  console.log(`"${generateCode()}",`);
}
```

চালান:
```bash
node generate-codes.js
```

আউটপুট যোগ করুন `activation-strict.js`-এ `getValidCodes()` array-এ

2. **নতুন কোড যোগ করার পর:**
   - আবার obfuscate করুন: `npm run obfuscate`
   - নতুন ZIP বানান: `npm run zip`
   - নতুন ব্যবহারকারীদের নতুন ZIP দিন

---

## 📋 **ব্যবহারকারীর জন্য README**

এটি ZIP-এর সাথে দিন:

```markdown
# Fast Paste - Local Installation Guide

## প্রয়োজন:
- Chrome ব্রাউজার (সর্বশেষ সংস্করণ)
- একটি valid Activation Code (আমাদের কাছ থেকে পান)

## ইনস্টলেশন:

1. এই ZIP এক্সট্র্যাক্ট করুন (কোথাও সেভ করুন, মুছবেন না)
2. Chrome খুলুন
3. `chrome://extensions/` যান
4. ডানদিকে **Developer mode** চালু করুন
5. **Load unpacked** ক্লিক করুন
6. এক্সট্র্যাক্ট ফোল্ডার সিলেক্ট করুন
7. **Fast Paste** এক্সটেনশন দেখা যাবে
8. এক্সটেনশন আইকন ক্লিক করুন (popup খুলবে)
9. আপনার Activation Code প্রবেশ করুন
10. ✅ **Activated!** — সব ফিচার এখন available

## Support:
- WhatsApp: +8801838032234
- Facebook: https://www.facebook.com/md.shariar.hossen.dinar/
```

---

## 🛡️ **নিরাপত্তা টিপস**

### **আপনার জন্য:**
1. **Master activation codes রাখুন সুরক্ষিত জায়গায়**
2. প্রতি ব্যবহারকারীকে **আলাদা কোড দিন** (ট্র্যাকিং এর জন্য)
3. বিতরণকৃত codes-এর লিস্ট রাখুন
4. সন্দেহজনক ব্যবহার পেলে codes revoke করুন (নতুন codes বানান, নতুন ZIP দিন)

### **ব্যবহারকারীর জন্য:**
1. **Code কাউকে শেয়ার করবেন না**
2. ZIP এক্সট্র্যাক্ট ফোল্ডার মুছবেন না
3. Chrome-এ এক্সটেনশন pinned রাখুন (সহজ এক্সেস)

---

## ⚠️ **সীমাবদ্ধতা ও Note**

1. **Obfuscated code ডিবাগ করা কঠিন** — পরীক্ষা করুন publish করার আগে
2. **Browser console-এ error দেখা যাবে** কিন্তু logic বুঝা যাবে না
3. **Source maps** separate (deploy করবেন না)
4. **Code review জন্য** original source রাখুন secure জায়গায়

---

## 🔄 **ভবিষ্যত আপডেট**

নতুন version/ফিচার add করতে:

1. Source code এ পরিবর্তন করুন
2. `manifest.json` এ version বাড়ান
3. Obfuscate করুন
4. নতুন ZIP বানান
5. নতুন activation codes জেনারেট করুন
6. ব্যবহারকারীদের নোটিফাই করুন + নতুন ZIP পাঠান

---

## 📞 **সমস্যা সমাধান**

| সমস্যা | সমাধান |
|--------|--------|
| "Invalid activation code" | কোড ঠিক মতো লেখা আছে কি যাচাই করুন (স্পেস নেই কি?) |
| Extension নিচে থাকে | Chrome restart করুন |
| Activation code কাজ করছে না | নতুন code চেষ্টা করুন, নতুন ZIP download করুন |
| File integrity error | ZIP corrupted? Download আবার করুন |

---

**Version:** 1.1.0  
**Last Updated:** December 5, 2025  
**Distributed by:** [Your Name/Company]
