# Quick Reference - Machine Binding Encryption

## What is Machine Binding?

**One code = ONE computer + ONE Chrome profile**

- ✅ Each user gets unique activation code
- ✅ Code works ONLY on their computer
- ✅ Code works ONLY on their Chrome profile
- ❌ Code does NOT work on different computers
- ❌ Code does NOT work on different profiles
- ❌ Code CANNOT be shared with others

---

## For Administrators

### Setup (First Time)

```bash
cd d:\extention

# Step 1: Generate master secret
node tools/machine-binding-encryption.js genkeys

# Step 2: Test encryption
node tools/machine-binding-encryption.js test

# Step 3: Build protected ZIP
npm run build-protected

# Result: dist/fast-paste-extension-v1.1.0-protected.zip
```

### Generate Codes

```bash
# Option 1: Interactive menu
cd tools
.\generate-encrypted-codes.ps1

# Option 2: Command line
$secret = Get-Content tools/activation_keys/master_secret.txt
node tools/machine-binding-encryption.js encrypt "CODE" "MACHINE-ID" "PROFILE-ID" "$secret"
```

### Distribute

```
For each user send:
1. ZIP file: fast-paste-extension-v1.1.0-protected.zip
2. Activation code: ABC123XYZ (unique per user)
3. Installation instructions (Bangla)
```

---

## For End Users

### Installation

```
1. Download ZIP file
2. Extract all files
3. Chrome → chrome://extensions
4. Enable "Developer mode" (top right)
5. Click "Load unpacked"
6. Select extracted folder
7. ✅ Extension installed
```

### Activation

```
1. Click extension icon
2. Enter your activation code
3. Click "Activate"
4. ✅ Extension unlocked (System auto-detects your machine)
```

### Important Notes

```
🔒 Your activation code is bound to:
   - THIS computer
   - THIS Chrome profile

❌ The code will NOT work on:
   - Different computers
   - Different Chrome profiles
   - Different user accounts

❓ If you need code for different setup:
   Contact administrator for new code
```

---

## Security Features

| Feature | Details |
|---------|---------|
| Encryption | AES-256-GCM (military grade) |
| Key Derivation | PBKDF2 (100k iterations) |
| Machine Binding | Unique per installation |
| Profile Binding | Unique per Chrome profile |
| Tamper Detection | Authentication tag |
| Offline Support | Works without internet |
| No Server Needed | Fully client-side |

---

## Troubleshooting

### "Code doesn't work on my new computer"

**Reason:** Codes are machine-specific (intentional)

**Solution:** Contact admin for code for new machine

---

### "Code works on Profile 1, not on Profile 2"

**Reason:** Each profile is considered separate

**Solution:** Contact admin for separate code for Profile 2

---

### "I shared code with friend, doesn't work for them"

**Reason:** Codes are user-specific (security feature)

**Solution:** Friend must request their own unique code from admin

---

### "System asks me to activate again"

**Reason:** Chrome data cleared or browser reset

**Solution:** Enter your code again. System will detect same machine and re-activate.

---

## File Reference

### Admin Files

```
tools/machine-binding-encryption.js     Main encryption engine
tools/activate_keys/master_secret.txt   Master key (KEEP SECURE!)
tools/generate-encrypted-codes.ps1      Code generator UI
```

### Extension Files

```
machine-binding.js                      Machine/profile ID generation
background.js                           Updated activation handler
popup.html                              Updated to load machine-binding.js
popup.js                                Updated UI logic
```

### Documentation

```
MACHINE_BINDING_SECURITY.md             Technical details
SETUP_MACHINE_BINDING.md                Complete setup guide
```

---

## Commands Cheat Sheet

```bash
# Generate master secret (FIRST TIME ONLY)
node tools/machine-binding-encryption.js genkeys

# Test encryption system
node tools/machine-binding-encryption.js test

# Build protected ZIP
npm run build-protected

# Generate single code
node tools/machine-binding-encryption.js encrypt "CODE" "MACHINE" "PROFILE" "SECRET"

# Interactive code generator
cd tools && .\generate-encrypted-codes.ps1

# Decrypt and verify code
node tools/machine-binding-encryption.js decrypt "TOKEN" "MACHINE" "PROFILE" "SECRET"
```

---

## Security Levels

### Machine Binding (Highest)
```
MACHINE-ID :: PROFILE-ID
Perfect for: Sensitive data, corporate use
One code = One user on one machine
```

### Profile Binding Only (Medium)
```
PROFILE-ID only
One code = Multiple profiles on same machine
Modify background.js to remove machineId
```

### No Binding (Lowest - Not Recommended)
```
Code only
One code = Multiple machines, multiple profiles
High abuse risk - not recommended
```

---

## Implementation Files Created

```
✅ machine-binding.js                        (New)
✅ tools/machine-binding-encryption.js       (New)
✅ tools/generate-encrypted-codes.ps1        (New)
✅ MACHINE_BINDING_SECURITY.md               (New)
✅ SETUP_MACHINE_BINDING.md                  (New)
✅ background.js                             (Updated)
✅ popup.html                                (Updated)
✅ dist/fast-paste-extension-v1.1.0-protected.zip (Rebuilt)
```

---

## Next Steps

1. **Setup Admin:**
   ```
   node tools/machine-binding-encryption.js genkeys
   npm run build-protected
   ```

2. **Generate Codes:**
   ```
   cd tools && .\generate-encrypted-codes.ps1
   ```

3. **Distribute to Users:**
   - ZIP file
   - Activation code
   - Installation guide (in Bangla)

4. **Users Install & Activate:**
   - Extract ZIP
   - Load in Chrome
   - Enter code
   - ✅ Done

---

## Key Security Guarantees

| Scenario | Result |
|----------|--------|
| Same machine, same profile, same user | ✅ Works |
| Same machine, different profile, same user | ❌ Rejected |
| Different machine, any profile | ❌ Rejected |
| Code shared with friend | ❌ Rejected |
| Extension copied to USB | ❌ Rejected |
| Offline activation | ✅ Works |
| Online activation | ✅ Works |

---

**সংক্ষেপ: প্রতিটি কোড = ONE মেশিন + ONE প্রোফাইল (Unbreakable Binding)**
