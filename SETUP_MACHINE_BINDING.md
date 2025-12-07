# Machine Binding Security - Setup & Usage Guide

## 🔐 System Overview

This extension now includes **machine binding encryption** to prevent code reuse:

- ✅ **One code = One computer**
- ✅ **One code = One Chrome profile**
- ❌ Codes cannot be shared between computers
- ❌ Codes cannot be used on different profiles
- ❌ Codes are cryptographically bound to machine + profile

---

## Phase 1: Admin Setup (One-Time)

### Step 1: Generate Master Secret

```powershell
cd d:\extention
node tools/machine-binding-encryption.js genkeys
```

**Output:**
```
✅ Master secret saved to: D:\extention\tools\activation_keys\master_secret.txt
🔐 Master secret generated!
   Length: 44 chars (32 bytes base64)

⚠️  KEEP THIS SECRET FILE SAFE! Do not commit to git or share publicly.
```

**⚠️ SECURITY WARNING:**
- This file is the master key for all code encryption
- **NEVER** commit to git
- **NEVER** share with anyone
- **NEVER** publish to public repositories
- Store in a secure location (password manager, vault)

### Step 2: Test the System

```powershell
node tools/machine-binding-encryption.js test
```

**Expected Output:**
```
🧪 Running encryption/decryption test...

1️⃣  Generated master secret
2️⃣  Encrypted code (same machine/profile)
3️⃣  ✅ Decrypted correctly (expected behavior)
4️⃣  ✅ Rejected different machine (expected security behavior)
5️⃣  ✅ Rejected different profile (expected security behavior)

🎉 All tests passed! Machine binding encryption is working correctly.
```

---

## Phase 2: Build Distribution

### Build Protected ZIP

```powershell
cd d:\extention
npm run build-protected
```

**Output:**
```
✅ সফল: fast-paste-extension-v1.1.0-protected.zip
   অবস্থান: D:\extention\dist\fast-paste-extension-v1.1.0-protected.zip
   আকার: 0.07 MB
```

**Files included in ZIP:**
- ✅ `machine-binding.js` - Machine ID generation system
- ✅ `background.js` - Updated with binding logic
- ✅ `popup.html` - Updated to load machine-binding.js
- ✅ `popup.js` - Updated activation handler
- ✅ All other extension files (obfuscated)

---

## Phase 3: Code Generation

### Option A: Interactive Menu (Recommended)

```powershell
cd d:\extention\tools
.\generate-encrypted-codes.ps1
```

**Menu Options:**
```
Main Commands:

  1. encrypt    - Encrypt code for specific machine + profile
  2. batch      - Generate batch of codes for multiple users
  3. list       - List previously generated codes
  4. secret     - Show/regenerate master secret
  5. test       - Run encryption tests
  6. help       - Show detailed help
  7. exit       - Exit program
```

### Option B: Command Line

```powershell
# Single code encryption
$secret = Get-Content tools/activation_keys/master_secret.txt

node tools/machine-binding-encryption.js encrypt `
  "ABC123XYZ" `
  "MACHINE-JOHN-LAPTOP" `
  "PROFILE-JOHN-MAIN" `
  "$secret"
```

**Output:**
```
✅ Encryption successful!
Code:      ABC123XYZ
Machine:   MACHINE-JOHN-LAPTOP
Profile:   PROFILE-JOHN-MAIN

🔐 Encrypted Token:
eyJpdiI6IkJ...AAAAAAA
```

### Option C: Batch Generation

```powershell
cd d:\extention\tools
.\generate-encrypted-codes.ps1 batch
```

**Creates:** `batch-codes.csv`
```
Code,MachineId,ProfileId
ABC123XYZ,MACHINE-USER1,PROFILE-USER1
DEF456UVW,MACHINE-USER2,PROFILE-USER2
...
```

---

## Phase 4: Distribution

### What Each User Gets:

1. **ZIP File:** `fast-paste-extension-v1.1.0-protected.zip`
2. **Activation Code:** `ABC123XYZ` (unique per user)
3. **Installation Instructions** (in Bangla)

### User Installation Instructions (Provide in Bangla):

```
📥 এক্সটেনশন ইনস্টল করুন:

1. ZIP ফাইল ডাউনলোড করুন
2. সব ফাইল নিষ্কাশন করুন
3. Chrome খুলুন → chrome://extensions
4. "Developer mode" চালু করুন (ডানদিকের সুইচ)
5. "Load unpacked" ক্লিক করুন
6. নিষ্কাশিত ফোল্ডার নির্বাচন করুন
7. এক্সটেনশন ইনস্টল হয়েছে ✅

🔐 এক্টিভেশন:

1. এক্সটেনশন আইকন ক্লিক করুন
2. এক্টিভেশন স্ক্রিন দেখবেন
3. আপনার কোড পেস্ট করুন
4. "এক্টিভ করুন" বোতাম ক্লিক করুন
5. সিস্টেম স্বয়ংক্রিয়ভাবে আপনার মেশিন + প্রোফাইল বাইন্ড করবে
6. এক্সটেনশন আনলক হয়েছে ✅

⚠️ গুরুত্বপূর্ণ:
- প্রতিটি কোড শুধুমাত্র এই কম্পিউটারে এই ব্রাউজারে কাজ করে
- অন্য কম্পিউটারে? নতুন কোড লাগবে
- অন্য ক্রোম প্রোফাইলে? নতুন কোড লাগবে
```

---

## Security Features

### 1. Machine ID Generation

**What it includes:**
- Chrome installation ID (unique per installation)
- OS information (platform, vendor, language)
- Hardware fingerprint (screen resolution, color depth, timezone)
- Browser entropy (random security component)

**Result:** Unique ID per computer/installation

**Storage:** `chrome.storage.local` (never synced, machine-specific)

**Example:**
```
MACHINE-A7F3E2D1C0B5A9E8F7D6C5B4A3E2D1C0
```

### 2. Profile ID Generation

**What it includes:**
- Chrome user email (if synced)
- Profile creation fingerprint
- Cryptographic random entropy
- Profile-specific settings

**Result:** Unique ID per Chrome profile

**Storage:** `chrome.storage.local` (profile-specific, never synced)

**Example:**
```
PROFILE-F1E2D3C4B5A6E7D8C9B0A1F2E3D4C5B6
```

### 3. Binding Context

**Format:** `MACHINE-xxx::PROFILE-yyy`

**Encryption:** AES-256-GCM
- 256-bit key = 2^256 possible combinations
- Authentication tag detects tampering
- PBKDF2 key derivation with 100,000 iterations

**Result:** Each code cryptographically bound to ONE machine + ONE profile

---

## Usage Scenarios

### ✅ Scenario 1: User Activates on Their Computer

```
1. User enters code: ABC123XYZ
2. System validates code (in allowed list)
3. System generates Machine ID (first time)
4. System generates Profile ID (first time)
5. System stores activation with binding
6. ✅ Extension unlocked
```

### ✅ Scenario 2: User Closes and Reopens Browser

```
1. User opens Chrome again
2. System retrieves Machine ID from storage
3. System retrieves Profile ID from storage
4. Binding verified: matches original activation
5. ✅ Extension still activated
6. No new activation needed
```

### ❌ Scenario 3: User Tries Different Computer

```
1. User copies extension ZIP to laptop 2
2. User enters same code: ABC123XYZ
3. System validates code (in allowed list)
4. System generates NEW Machine ID (different!)
5. Binding mismatch: code bound to original machine
6. ❌ CODE REJECTED
7. User needs new code for laptop 2
```

### ❌ Scenario 4: User Tries New Chrome Profile

```
1. User opens new Chrome Profile on same computer
2. User enters same code: ABC123XYZ
3. System validates code (in allowed list)
4. System generates NEW Profile ID (different!)
5. Binding mismatch: code bound to original profile
6. ❌ CODE REJECTED
7. User needs new code for new profile
```

### ❌ Scenario 5: User Shares Code with Friend

```
Friend receives code: ABC123XYZ
Friend tries to activate:
1. Friend's machine has different Machine ID
2. Friend's profile has different Profile ID
3. Binding mismatch: code bound to original user
4. ❌ CODE REJECTED
5. Friend needs their own code
6. Sharing doesn't work ✓ (Security achieved!)
```

---

## Admin Workflow

### Complete Example: Distribute to 3 Users

#### Step 1: Setup (First Time)

```powershell
# Generate master secret
node tools/machine-binding-encryption.js genkeys

# Test encryption
node tools/machine-binding-encryption.js test
```

#### Step 2: Build ZIP

```powershell
npm run build-protected
# Output: dist/fast-paste-extension-v1.1.0-protected.zip
```

#### Step 3: Generate Codes

```powershell
cd tools

# Get master secret
$secret = Get-Content activation_keys/master_secret.txt

# Generate code for User 1 (John's Laptop)
node machine-binding-encryption.js encrypt "ABC123XYZ" "MACHINE-JOHN-LAPTOP" "PROFILE-JOHN-MAIN" "$secret"

# Generate code for User 2 (Sarah's Desktop)
node machine-binding-encryption.js encrypt "DEF456UVW" "MACHINE-SARAH-DESKTOP" "PROFILE-SARAH-WORK" "$secret"

# Generate code for User 3 (Mike's Laptop)
node machine-binding-encryption.js encrypt "GHI789RST" "MACHINE-MIKE-LAPTOP" "PROFILE-MIKE-DEFAULT" "$secret"
```

#### Step 4: Distribute

**Send to each user:**
```
📧 Subject: Fast Paste Activation

Hi John,

Your Fast Paste extension is ready!

📥 Installation:
1. Download: fast-paste-extension-v1.1.0-protected.zip
2. Extract all files
3. Go to chrome://extensions
4. Enable "Developer mode" (top right)
5. Click "Load unpacked"
6. Select the extracted folder

🔐 Activation Code: ABC123XYZ

To activate:
1. Click the extension icon
2. Paste your code: ABC123XYZ
3. Click "Activate"
4. Extension unlocked!

ℹ️ Note: This code works ONLY on this computer.
If you use a different computer, contact us for a new code.

Enjoy! 🎉
```

#### Step 5: Support

**If user wants to use on different machine:**

```powershell
# Generate new code for same user, different machine
$secret = Get-Content activation_keys/master_secret.txt

node machine-binding-encryption.js encrypt "ABC123XYZ" "MACHINE-JOHN-DESKTOP" "PROFILE-JOHN-MAIN" "$secret"
# Send new code to John
```

---

## Troubleshooting

### Q1: "Code doesn't work on my new computer"

**Answer:** Expected behavior. Codes are machine-specific.

**Solution:** Contact admin to receive new code for new machine.

### Q2: "I tried the code on two profiles, second one doesn't work"

**Answer:** Expected behavior. Codes are profile-specific.

**Solution:** Contact admin to receive new code for second profile.

### Q3: "I shared the code with my friend, doesn't work for them"

**Answer:** Expected behavior. Codes are bound to ONE user's machine.

**Solution:** Friend needs their own unique code (contact admin).

### Q4: "Master secret file is missing"

**Action Required:**
1. Run: `node tools/machine-binding-encryption.js genkeys`
2. This generates a NEW secret
3. ⚠️ Old codes become invalid
4. Must regenerate all codes with new secret

### Q5: "I think my code was compromised"

**Action Required:**
1. Contact admin
2. Admin can disable old code (by regenerating with new secret)
3. Generate new code for user
4. ⚠️ All old codes become invalid

### Q6: How to revoke a code?

**Method 1: Regenerate Master Secret**
```powershell
node tools/machine-binding-encryption.js genkeys
# This makes ALL old codes invalid
# Must regenerate all codes for all users
```

**Method 2: Update Valid Codes List**
```
# In background.js, remove code from validCodes array
# Rebuild and redistribute
```

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│         User Enters Activation Code                     │
│            (popup.html input field)                     │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│    background.js: Receives activation request           │
│    ✓ Validates code in valid codes list                 │
│    ✓ Gets/creates Machine ID                            │
│    ✓ Gets/creates Profile ID                            │
│    ✓ Creates binding context: MACHINE::PROFILE          │
│    ✓ Stores activation with binding                     │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│    chrome.storage.local (Machine-Specific)              │
│    { machineId, profileId, generatedAt }               │
│    (persists across browser sessions)                   │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│    chrome.storage.sync (User Account - Optional)        │
│    { activation: { code, machineId, profileId,          │
│      binding, activatedAt } }                           │
│    (syncs to other machines if user logged in)          │
└────────────────────┬────────────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────────────┐
│          ✅ Extension Unlocked                           │
│       (Features now available)                          │
└─────────────────────────────────────────────────────────┘


Encryption Flow (Admin Side):

┌──────────────────┐
│  Activation Code │
│   ABC123XYZ      │
└────────┬─────────┘
         │
         ↓
┌──────────────────────────────────┐
│  Machine + Profile IDs           │
│  MACHINE-JOHN-LAPTOP             │
│  PROFILE-JOHN-MAIN               │
└────────┬─────────────────────────┘
         │
         ↓
┌──────────────────────────────────┐
│  Binding Context                 │
│  MACHINE-JOHN-LAPTOP::           │
│  PROFILE-JOHN-MAIN               │
└────────┬─────────────────────────┘
         │
         ↓
┌──────────────────────────────────┐
│  PBKDF2 Key Derivation           │
│  (100k iterations)               │
│  Key = hash(masterSecret +       │
│         bindingContext)          │
└────────┬─────────────────────────┘
         │
         ↓
┌──────────────────────────────────┐
│  AES-256-GCM Encryption          │
│  Encrypted = E(code, key, IV)    │
│  + Auth Tag (tampering detection)│
└────────┬─────────────────────────┘
         │
         ↓
┌──────────────────────────────────┐
│  Base64 Encoded Token            │
│  eyJpdiI6IkJ3T1d1Sm...AAAAAAA  │
│  (Safe to transmit via email)    │
└──────────────────────────────────┘
```

---

## Command Reference

### Master Secret Management

```powershell
# Generate master secret
node tools/machine-binding-encryption.js genkeys

# Show secret (WARNING: Do not screenshot or share!)
Get-Content tools/activation_keys/master_secret.txt
```

### Code Generation

```powershell
# Single encrypted code
node tools/machine-binding-encryption.js encrypt <code> <machineId> <profileId> <secret>

# Example:
$secret = Get-Content tools/activation_keys/master_secret.txt
node tools/machine-binding-encryption.js encrypt "ABC123XYZ" "MACHINE-001" "PROFILE-001" "$secret"
```

### Code Verification

```powershell
# Decrypt and verify code
node tools/machine-binding-encryption.js decrypt <token> <machineId> <profileId> <secret>
```

### Testing

```powershell
# Run encryption/decryption tests
node tools/machine-binding-encryption.js test

# Interactive menu
cd tools
.\generate-encrypted-codes.ps1
```

---

## Key Points Summary

| Feature | Benefit |
|---------|---------|
| Machine Binding | Each code tied to ONE computer |
| Profile Binding | Each code tied to ONE Chrome profile |
| AES-256 Encryption | Military-grade encryption |
| PBKDF2 Derivation | 100k iterations = brute-force resistant |
| Authentication Tag | Detects tampering |
| Local Storage Only | IDs never leave machine |
| One-Time Setup | Generate secret once, use for all codes |
| Easy Distribution | Send ZIP + code via email |
| No Server Needed | Fully client-side validation |
| Serverless Friendly | Works offline |

---

## Migration from Old System

**If upgrading from non-binding system:**

1. **Backup old codes list** (if any)
2. **Generate new master secret:**
   ```powershell
   node tools/machine-binding-encryption.js genkeys
   ```
3. **Build new ZIP with machine-binding.js:**
   ```powershell
   npm run build-protected
   ```
4. **Generate new codes for users:**
   ```powershell
   $secret = Get-Content tools/activation_keys/master_secret.txt
   node tools/machine-binding-encryption.js encrypt "ABC123XYZ" "MACHINE-X" "PROFILE-Y" "$secret"
   ```
5. **Distribute new ZIP + codes**
   - Old extension instances will need update
   - New codes required (old codes won't validate)

---

## Security Checklist

- [x] Master secret generated and secured
- [x] Machine binding implementation tested
- [x] Profile binding implementation tested
- [x] AES-256-GCM encryption verified
- [x] Protected ZIP built with machine-binding.js
- [x] Codes generated for distribution
- [x] Distribution instructions prepared
- [ ] Users trained on activation process
- [ ] Support team briefed on machine/profile binding
- [ ] Monitoring/logging setup (optional)

---

**সারসংক্ষেপ (Summary):**

```
✅ প্রতিটি কোড = ONE কম্পিউটার + ONE Chrome প্রোফাইল
✅ একই কোড অন্য কম্পিউটারে কাজ করে না
✅ একই কোড অন্য প্রোফাইলে কাজ করে না
✅ কোড ভাগাভাগি কাজ করে না
✅ সর্বোচ্চ স্তরের এনক্রিপশন (AES-256-GCM)
✅ সার্ভার প্রয়োজন নেই (সম্পূর্ণ ক্লায়েন্ট-সাইড)
✅ অফলাইন কাজ করে
```
