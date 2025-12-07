# Fast Paste - Permission Justifications for Chrome Web Store

## Permission Justifications

### 1. activeTab
**Why Required:** To detect when the user activates the extension on a webpage and allow pasting content into the currently active tab. This permission enables the extension to inject the paste functionality only when the user explicitly clicks the extension icon.

**Minimal Use:** Used only to identify the current tab for paste operations, never for tracking or unauthorized access.

---

### 2. alarms
**Why Required:** To manage the 48-hour demo mode timer. The alarm system tracks demo expiration and notifies the user when their trial period ends.

**Minimal Use:** Used solely for demo timer management, no user tracking or analytics.

---

### 3. host_permissions (<all_urls>)
**Why Required:** To enable pasting snippets on any website the user visits. Since users may need to paste content on various platforms (Gmail, Google Docs, forums, social media, etc.), broad host access is essential.

**Minimal Use:** Used only when the user clicks the paste button. No background monitoring, no content scraping, no data collection from visited pages.

---

### 4. notifications
**Why Required:** To alert users about important events:
- Demo mode expiration (48 hours)
- Activation status confirmations
- Extension error messages

**Minimal Use:** Notifications are sent only for user actions and demo timer events, not for promotional purposes.

---

### 5. scripting (content_scripts)
**Why Required:** To inject the paste functionality into web pages so users can paste their saved snippets into text fields and textareas.

**Minimal Use:** Injects only the necessary paste button/functionality. Does not collect page content, does not modify unrelated page elements, does not execute arbitrary scripts.

---

### 6. sidePanel
**Why Required:** To provide a side panel UI where users can manage, edit, and select their saved text snippets before pasting.

**Minimal Use:** Used only for UI presentation of user's own saved snippets. No data collection, no external communication.

---

### 7. storage
**Why Required:** To store user's saved text snippets, activation code, and demo mode timer locally on the device.

**Minimal Use:** All data is stored locally using `chrome.storage.local` and `chrome.storage.sync`. No data is transmitted to external servers. Users have full control over their data.

---

## Data Usage Certification

Fast Paste Chrome Extension:
- ✅ Does NOT collect personal data
- ✅ Does NOT track browsing activity
- ✅ Does NOT transmit user data to external servers
- ✅ Does NOT use analytics or third-party tracking
- ✅ Does NOT contain malicious code or unauthorized scripts
- ✅ Complies with Chrome Web Store Developer Program Policies
- ✅ Single purpose: Quick text snippet pasting
- ✅ Minimal permissions for core functionality only

---

## Contact & Support Information

**Developer Email:** [Your verified email - to be entered on Account tab]

**Support:** [Your support email/contact - to be entered on Account tab]

**Website:** [Your website - to be entered on Account tab]

**Privacy Policy:** See privacy_policy.md in this directory

---

**Generated:** December 7, 2025
**Extension:** Fast Paste
**Version:** 1.0
