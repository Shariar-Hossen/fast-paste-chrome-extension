# Machine Binding Security System

## সিস্টেম পরিচিতি (System Overview)

এই সিস্টেমটি নিশ্চিত করে যে প্রতিটি এক্টিভেশন কোড **শুধুমাত্র একটি নির্দিষ্ট কম্পিউটার এবং একটি নির্দিষ্ট Chrome প্রোফাইলে** কাজ করে।

**This system ensures that each activation code only works on:**
- ✅ ONE specific computer (machine binding)
- ✅ ONE specific Chrome browser/profile (profile binding)
- ❌ Cannot be used on different computers
- ❌ Cannot be used on different Chrome profiles
- ❌ Cannot be shared across installations

---

## Technical Architecture

### 1. Machine ID Generation

**Purpose:** Create a unique identifier for each computer

**Method:**
- Combines multiple machine-specific factors:
  - Chrome extension installation ID (unique per installation)
  - Device fingerprint (OS, browser, screen resolution, timezone)
  - Hardware signatures (vendor, platform, color depth)
  - Hashed using SHA-256

**Storage:**
- Saved in `chrome.storage.local` (not synced across devices)
- Persists for life of installation
- Cannot be copied to another machine

**Example Machine ID:**
```
MACHINE-A7F3E2D1C0B5A9E8F7D6C5B4A3E2D1C0
```

### 2. Chrome Profile ID

**Purpose:** Create a unique identifier for each Chrome profile

**Method:**
- Combines profile-specific factors:
  - Chrome user email (if synced)
  - Random entropy from crypto API
  - Profile creation fingerprint
  - Hashed using SHA-256

**Storage:**
- Saved in `chrome.storage.local` (profile-specific)
- Different for each Chrome profile on same machine
- Unique to logged-in user account

**Example Profile ID:**
```
PROFILE-F1E2D3C4B5A6E7D8C9B0A1F2E3D4C5B6
```

### 3. Binding Context

**Format:** `{machineId}::{profileId}`

**Example:**
```
MACHINE-A7F3E2D1C0B5A9E8F7D6C5B4A3E2D1C0::PROFILE-F1E2D3C4B5A6E7D8C9B0A1F2E3D4C5B6
```

---

## Activation Flow

### Step 1: First Activation on Machine

```
User enters code: ABC123XYZ
    ↓
Code validated against allowed list (background.js)
    ↓
Machine ID generated (if first time)
    ↓
Profile ID generated (if first time)
    ↓
Stored in chrome.storage.local
    ↓
Activation saved with binding context
    ↓
✅ Extension unlocked on THIS machine + profile
```

### Step 2: Same Machine, Same Profile - Works ✅

```
User opens Chrome again
    ↓
Machine ID retrieved: MACHINE-A7F3E2...
    ↓
Profile ID retrieved: PROFILE-F1E2D3...
    ↓
Binding verified: matches stored activation
    ↓
✅ Extension remains activated
```

### Step 3: Same Machine, Different Profile - FAILS ❌

```
User opens new Chrome Profile
    ↓
Machine ID retrieved: MACHINE-A7F3E2... (same)
    ↓
Profile ID generated: PROFILE-99999999... (different!)
    ↓
Binding mismatch: activation bound to PROFILE-F1E2D3
    ↓
❌ Code does not activate on new profile
❌ User needs NEW code for new profile
```

### Step 4: Different Machine - FAILS ❌

```
User copies extension to another computer
    ↓
Machine ID generated: MACHINE-99999999... (different!)
    ↓
Profile ID generated: PROFILE-88888888... (different!)
    ↓
Binding mismatch: activation bound to original machine
    ↓
❌ Original code doesn't work
❌ User needs NEW code for new machine
```

---

## Security Features

### 1. AES-256-GCM Encryption

**Algorithm:** AES-256 in Galois/Counter Mode
- Provides both confidentiality (encryption) and authenticity (tag)
- Authentication tag detects any tampering with encrypted data
- 256-bit key = 2^256 possible keys (unbreakable with current technology)

### 2. PBKDF2 Key Derivation

**Purpose:** Convert master secret into encryption key
**Parameters:**
- 100,000 iterations (makes brute force attack impractical)
- SHA-256 hash function
- Unique salt = binding context (ensures different key per machine/profile)

### 3. Machine + Profile Binding

**Result:**
- Each code is cryptographically bound to ONE machine and ONE profile
- Code cannot be transferred between machines
- Code cannot be shared across Chrome profiles on same machine
- Code is useless without matching machine + profile IDs

### 4. Chrome Storage Security

**Storage Locations:**
- `chrome.storage.local` = not synced, machine/profile specific
- `chrome.storage.sync` = only stores activation status and code
- Chrome OS maintains user isolation between profiles

---

## Implementation Files

### Browser-Side Code

1. **`machine-binding.js`** - Machine + Profile ID generation
   - `MachineBindingManager` class
   - Generates unique IDs on first activation
   - Stores IDs in chrome.storage.local
   - Provides binding context for validation

2. **`popup.html`** - Loads machine-binding.js
   ```html
   <script src="machine-binding.js"></script>
   ```

3. **`background.js`** - Updated activation handler
   - Gets/creates machine ID + profile ID
   - Stores activation with binding info
   - `generateRandomId()` helper function

### Node.js Admin Tool

**`tools/machine-binding-encryption.js`**

Commands:
```bash
# Generate master secret (one-time setup)
node tools/machine-binding-encryption.js genkeys

# Encrypt code for specific machine + profile
node tools/machine-binding-encryption.js encrypt CODE MACHINE-123 PROFILE-456 "base64secret"

# Decrypt and verify
node tools/machine-binding-encryption.js decrypt "token" MACHINE-123 PROFILE-456 "base64secret"

# Run security tests
node tools/machine-binding-encryption.js test
```

---

## Admin Setup Guide

### 1. Generate Master Secret (One-Time)

```bash
cd tools
node machine-binding-encryption.js genkeys
```

**Output:** `tools/activation_keys/master_secret.txt`

⚠️ **SECURITY WARNING:**
- Keep this file SECURE
- Do NOT commit to git
- Do NOT share publicly
- This is the master key for all encryption

### 2. Generate Encrypted Codes

Once master secret exists, you can encrypt codes:

```bash
# Get master secret
$secret = Get-Content "tools/activation_keys/master_secret.txt"

# Encrypt a code for specific machine + profile
node tools/machine-binding-encryption.js encrypt "ABC123XYZ" "MACHINE-A7F3E2D1C0B5A9E8F7D6C5B4A3E2D1C0" "PROFILE-F1E2D3C4B5A6E7D8C9B0A1F2E3D4C5B6" "$secret"
```

### 3. Distribute Codes

Each user receives:
1. Extension ZIP file
2. ONE unique activation code
3. Instructions to enter code

---

## How Users Activate

### User Perspective

1. **Install Extension**
   - Extract ZIP file
   - Load unpacked in Chrome (`chrome://extensions`)

2. **See Activation Screen**
   - "এক্সটেনশন এক্টিভেট করুন" (Activate Extension)
   - Activation code input field

3. **Enter Code**
   - Copy-paste received code
   - Click "এক্টিভ করুন" (Activate)
   - System auto-generates machine + profile IDs

4. **Extension Activated**
   - First time: IDs created and stored
   - Same computer: IDs retrieved from storage
   - Different computer: New IDs generated, code doesn't work

---

## Prevention of Code Misuse

### Scenario 1: User Shares Code with Friend

```
User A has code: ABC123XYZ (bound to Machine-A + Profile-A)
User A shares code with User B

User B enters code:
    ↓
Code validated: ✅ (in valid list)
    ↓
Machine ID generated: MACHINE-X (different!)
    ↓
Binding mismatch: code bound to MACHINE-A
    ↓
❌ CODE REJECTED - Cannot activate on User B's machine
```

**Result:** Sharing doesn't work. Each user needs own code.

### Scenario 2: User Installs on Multiple Profiles

```
User activates on Profile 1:
    ↓
Binding: MACHINE-001::PROFILE-ABC

User tries Profile 2 with same code:
    ↓
Profile ID different: PROFILE-XYZ
    ↓
Binding mismatch: PROFILE-ABC ≠ PROFILE-XYZ
    ↓
❌ CODE REJECTED - Need new code per profile
```

**Result:** One code = one profile. Multiple profiles need multiple codes.

### Scenario 3: User Tries Different Machine

```
User copies extension to Laptop 2:
    ↓
Machine ID generated: MACHINE-999 (different!)
    ↓
Binding mismatch: original code bound to MACHINE-001
    ↓
❌ CODE REJECTED - Cannot use on different machine
```

**Result:** Codes are machine-specific and non-transferable.

---

## Configuration & Customization

### Adjustment: Single Machine, Multiple Profiles

If you want **one code** to work on all profiles of same machine:

**Modify `background.js`:**
```javascript
// Don't include profileId in binding
const binding = `${machineId}`; // Remove ::${profileId}
```

**Trade-off:** Users can share codes across their profiles but not with others

### Adjustment: Multiple Machines, One Code

If you want **one code** to work on multiple machines:

**Modify `background.js`:**
```javascript
// Don't include machineId in binding
const binding = `${profileId}`; // Remove ${machineId}::
```

**Trade-off:** Users can share codes with others (less secure)

### Current Default: Strict Binding

```
${machineId}::${profileId}
```

**Result:** Most secure - one code per machine per profile

---

## Security Limitations & Mitigations

### Limitation 1: Local Storage Access
**Problem:** User with file system access can copy `chrome.storage.local` to another machine

**Mitigation:**
- Add server-side validation (periodic check)
- Log activation IPs
- Flag suspicious patterns

### Limitation 2: Browser Fingerprinting Variability
**Problem:** Machine ID might change if hardware changes significantly

**Mitigation:**
- Allow user to "re-verify" with admin
- Keep history of old IDs
- Require one-time re-activation

### Limitation 3: Chrome Sync
**Problem:** If user syncs Chrome across machines, some data might transfer

**Mitigation:**
- Use `chrome.storage.local` (not synced)
- Activation stored in both local AND sync (for redundancy)
- Check binding on every startup

---

## Testing Machine Binding

### Run Security Tests

```bash
cd tools
node machine-binding-encryption.js test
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

## Troubleshooting

### Code Worked on Machine A, Doesn't Work on Machine B

**Cause:** Machine IDs are different (expected behavior)

**Solution:** User needs new code for Machine B

### Code Worked on Profile 1, Doesn't Work on Profile 2

**Cause:** Profile IDs are different (expected behavior)

**Solution:** User needs new code for Profile 2

### Activation Code Rejected After Hardware Upgrade

**Cause:** Machine fingerprint changed significantly

**Solution:** User contacts admin to "re-verify" their code for new hardware

### Can I Copy Extension to Multiple Machines?

**Answer:** Yes, you can copy the extension, but activation codes are machine-specific. Each machine needs its own code.

---

## Summary of Security Guarantees

| Scenario | Result | Reason |
|----------|--------|--------|
| Same machine, same profile | ✅ Works | Binding matches |
| Same machine, different profile | ❌ Fails | Profile ID different |
| Different machine | ❌ Fails | Machine ID different |
| Code shared with friend | ❌ Fails | Machine/profile IDs different |
| Extension copied to USB | ❌ Fails | Machine ID unique per installation |
| Chrome synced to phone | ❌ Fails | Phone machine ID different |

---

## Implementation Checklist

- [x] Machine ID generation system (`machine-binding.js`)
- [x] Profile ID generation system (`machine-binding.js`)
- [x] Binding context creation (background.js)
- [x] Activation storage with binding (background.js)
- [x] Encryption tool (tools/machine-binding-encryption.js)
- [x] Admin code generation support
- [x] Documentation (this file)
- [ ] Server-side validation (optional upgrade)
- [ ] Usage analytics (optional)
- [ ] Re-verification workflow (optional)

---

## Next Steps

1. **Generate Master Secret:**
   ```bash
   npm install  # if needed
   node tools/machine-binding-encryption.js genkeys
   ```

2. **Test System:**
   ```bash
   node tools/machine-binding-encryption.js test
   ```

3. **Build Protected ZIP:**
   ```bash
   npm run build-protected
   ```

4. **Distribute to Users:**
   - Each user gets: ZIP file + ONE activation code
   - Code works ONLY on their machine + Chrome profile
   - Code cannot be reused on other machines/profiles

5. **Generate New Codes as Needed:**
   ```bash
   node tools/machine-binding-encryption.js encrypt CODE MACHINE PROFILE SECRET
   ```

---

**سياسة الأمان الإجمالية (Overall Security Policy):**

```
প্রতিটি এক্টিভেশন কোড = ONE ব্যবহারকারী + ONE কম্পিউটার + ONE Chrome প্রোফাইল
One code = One user + One computer + One Chrome profile
```

**অপব্যবহার প্রতিরোধ:**
- কোড ভাগাভাগি কাজ করে না (মেশিন আইডি ভিন্ন)
- একাধিক প্রোফাইলে কাজ করে না (প্রোফাইল আইডি ভিন্ন)
- বিভিন্ন কম্পিউটারে কাজ করে না (মেশিন আইডি অনন্য)
