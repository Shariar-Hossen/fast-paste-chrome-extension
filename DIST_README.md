# Fast Paste - Distribution Guide

## Overview

**Fast Paste** is a powerful Chrome extension for quickly inserting pre-saved text snippets using keyboard shortcuts. This guide covers installation, activation, and usage.

---

## Two Distribution Versions

### 1. Chrome Web Store Version (`chrome-store.zip`)
- **For**: Chrome Web Store submission  
- **Code**: Clean, readable, unobfuscated  
- **Activation**: Demo + activation codes supported  
- **Use**: Public app store release

**Build Command:**
```bash
npm run build-store
```

### 2. Protected Distribution Version (`protected-distribution.zip`)
- **For**: Direct user distribution via website/email  
- **Code**: Obfuscated (terser minification)  
- **Activation**: **STRICT** — Activation code required; no demo mode  
- **Use**: Controlled distribution to paying users

**Build Command:**
```bash
npm run build-protected
```

---

## Installation Guide

### For Chrome Web Store Version

1. **Download** `fast-paste-extension-v1.1.0-store.zip`
2. **Extract** the ZIP file to any folder
3. **Open Chrome** → Navigate to `chrome://extensions/`
4. **Enable** "Developer mode" (toggle in top-right)
5. **Click** "Load unpacked" button
6. **Select** the extracted extension folder
7. **Done!** Extension is loaded and ready

### For Protected Distribution Version

1. **Download** `fast-paste-extension-v1.1.0-protected.zip` from the provider
2. **Extract** the ZIP file to any folder
3. **Open Chrome** → Navigate to `chrome://extensions/`
4. **Enable** "Developer mode" (toggle in top-right)
5. **Click** "Load unpacked" button
6. **Select** the extracted extension folder
7. **Activation Prompt**: A modal will appear asking for activation code
8. **Enter** your activation code (you received this via email)
9. **Click** "Activate"
10. ✅ **Extension is now active!** All features unlocked

---

## Activation System (Protected Version)

### Why Activation?

The protected version uses strict activation to:
- ✓ Prevent unauthorized use
- ✓ Ensure you only use legitimate copies
- ✓ Protect against code modifications
- ✓ Enable feature tracking for users

### Activation Code Format

Activation codes are 6-character alphanumeric strings:
- Example: `1FUMGX`, `XS0TBA`, `DGCXWW`
- Format: Uppercase letters (A-Z) + numbers (0-9)
- Length: Exactly 6 characters

### How to Activate

1. Open Chrome → Click extension icon → Side panel opens
2. If not activated, a modal appears with an activation input field
3. **Enter** your 6-character activation code
4. **Click** "Activate"
5. Success message: "✅ এক্সটেনশন সফলভাবে অ্যাক্টিভেট হয়েছে!" (Extension activated successfully)

### Re-activation

Once activated, the code is stored in Chrome's sync storage. It persists across:
- Browser restarts
- OS reboots
- Chrome profile switches (same browser)

### Deactivation (Admin Only)

To remove activation:
1. Right-click extension icon → "Manage extension"
2. Clear extension data/storage
3. Or reload the extension in Developer mode

---

## Features

### Core Features (Both Versions)

✅ **Quick Snippet Insertion**
- Type shortcut (e.g., `/thanks`) in any text field
- Press Space or Enter
- Snippet text automatically expands

✅ **Snippet Management**
- Create custom shortcuts
- Edit existing snippets
- Delete snippets
- Mark favorites
- Search by name or content

✅ **Calculator Sidepanel**
- Quick percentage calculator
- Copy results to clipboard
- Dark theme UI

✅ **Cross-Domain Support**
- Works on Gmail, Google Docs, Twitter, Facebook, LinkedIn, etc.
- Any website with text input fields

### Advanced Features (Protected Version Only)

🔒 **Code Obfuscation**
- JavaScript minified and mangled via terser
- Prevents unauthorized code inspection
- Protects intellectual property

🔒 **Strict Activation Gate**
- No demo mode
- All features locked until activated
- Hash-verified activation codes

🔒 **Device-Specific Binding** (future)
- Optional: Codes can be bound to specific browsers
- Prevents code sharing across machines

---

## Usage Examples

### Example 1: Email Response

1. Open Gmail → Compose new email
2. Click in message body
3. Type: `/thanks` (your shortcut)
4. Press **Space**
5. Result: Message expands to full reply text instantly!

### Example 2: Repetitive Responses

Create shortcuts for common messages:
- `/available` → "I'm available on Monday 2-4 PM"
- `/canthelp` → "I can't help with that, please contact support"
- `/followup` → "Following up on our previous conversation..."

### Example 3: Quick Formulas

Store common responses:
- `/hello` → "Hello! How can I help you today?"
- `/urgent` → "This needs immediate attention. Please review by EOD."
- `/signature` → "Best regards, [Your Name]"

---

## Troubleshooting

### "Extension not activated" message appears

**Cause**: You're using the protected version and haven't entered an activation code.  
**Fix**: 
1. Click the extension icon
2. Enter the 6-character activation code provided
3. Click "Activate"

### Snippets not expanding in certain websites

**Cause**: Some websites block extension content scripts.  
**Fix**:
1. Check if the website is in the blocked list (can be customized)
2. Try a standard text input (Gmail, Google Docs, etc.)
3. Contact support if the issue persists

### "Invalid code" error when activating

**Cause**: Code format is incorrect or code is expired.  
**Fix**:
1. Ensure code is exactly 6 characters (letters + numbers)
2. Check for typos (case doesn't matter; it auto-converts to uppercase)
3. Verify code hasn't expired (check email for expiration date)
4. Contact provider for a new code if needed

### Side panel doesn't open

**Cause**: Extension not loaded properly or Chrome version too old.  
**Fix**:
1. Reload extension: Right-click → "Reload"
2. Check Chrome version (requires v114+)
3. Disable conflicting extensions (temporarily)
4. Try opening in Incognito mode

---

## FAQ

### Q: Can I use the same activation code on multiple computers?

**A**: Yes! Activation codes work across any Chrome browser where you load the extension. However:
- Each browser installation needs the extension loaded separately
- Enter the same code on each machine
- Future versions may restrict codes to one device

### Q: What if I forget my activation code?

**A**: Contact the extension provider with:
- Proof of purchase
- Device information
- They'll resend or issue a new code

### Q: Can I edit snippets after activation?

**A**: Yes! Activation only gates initial launch. Once activated, you have full access to:
- Create new snippets
- Edit existing ones
- Delete snippets
- Mark favorites
- Search

### Q: Does the extension collect my snippets?

**A**: No!
- All snippets are stored **locally** in your Chrome profile
- No data is sent to external servers
- Only activation verification uses Chrome's sync storage (for backup)
- You control all data

### Q: What about privacy?

**A**: Full privacy protection:
- No telemetry or tracking
- No user data collection
- No third-party services
- Obfuscated code (protected version) prevents inspection

---

## Support

### Getting Help

1. **Check this guide** first for common issues
2. **Review console logs**: Right-click extension → "Options" → DevTools
3. **Contact provider** with:
   - Error message (screenshot or copy from console)
   - Steps to reproduce
   - Chrome version
   - OS (Windows/Mac/Linux)

### Report Bugs

Email: [support@example.com] with subject: **"Fast Paste Bug Report"**

---

## Security Notes

### Protected Version Security

✅ **What's protected:**
- Code is obfuscated (terser minification)
- Activation codes are hash-verified
- Extension can't run without valid activation

✅ **What's NOT protected:**
- Snippets are stored in plaintext (local storage only)
- Chrome DevTools can inspect obfuscated code (if you try hard)
- User-entered snippets are their responsibility

### Best Practices

- ✓ Don't share your activation code
- ✓ Don't save sensitive data in snippets
- ✓ Keep Chrome updated
- ✓ Only load extensions from trusted sources

---

## Version History

### v1.1.0 (Current)
- ✓ Strict activation system (no demo)
- ✓ JavaScript obfuscation (terser)
- ✓ Improved snippet sync (storage listeners)
- ✓ Case-insensitive shortcut matching
- ✓ Duplicate shortcut prevention
- ✓ Bengali UI support

### v1.0.1 (Previous)
- Basic snippet management
- Calculator sidepanel
- Demo mode support

---

## License

Fast Paste © 2025. All rights reserved.  
Unauthorized reproduction or distribution prohibited.

---

## Changelog & Updates

**Last Updated**: December 7, 2025  
**Current Version**: 1.1.0  

For the latest updates, check the provider's website or email notifications.

---

**Ready to use Fast Paste?** Load the extension and start creating snippets! 🚀
