# Fast Paste Chrome Extension

A powerful text expansion and template management extension for Chrome.

**Support:** shariar.dinar509218@gmail.com

**Privacy Policy:** https://github.com/Shariar-Hossen/fast-paste-chrome-extension/blob/main/store/privacy_policy.md

## Features

✨ **Quick Templates** - Create and manage text templates with custom shortcuts  
⚡ **Lightning Fast** - Expand templates with a simple keystroke  
🔄 **Cloud Sync** - Sync templates across devices with Chrome sync  
📋 **Easy Editing** - Manage and edit your templates anytime  
🎯 **Smart Triggers** - Support for placeholder keywords like {date}, {time}, {cursor}  
⭐ **Favorites System** - Star and organize your most-used templates  
📂 **Template Categories** - Organize templates by type (Email, Work, Code, etc.)  
💾 **Backup & Restore** - Export templates as JSON and import them anytime  
⚙️ **Customizable Triggers** - Choose Space, Enter, or both for triggering  
📊 **Statistics** - Track total templates and favorites at a glance

## Installation

1. Clone or download this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top right)
4. Click **Load unpacked**
5. Select the folder containing this extension
6. The Fast Paste icon should now appear in your toolbar
7. Click the extension icon to activate with an activation code

## Activation

This extension requires an **activation code** to use premium features.

### Getting an Activation Code

1. Click the **Fast Paste** icon in your toolbar
2. Enter your **activation code** (e.g., `1FUMGX`)
3. Click **✓ Activate**
4. Once activated, all premium features are available

### Activation Features

- **Device-locked**: Codes work on one device only
- **Tamper-protected**: Codes cannot be modified or shared
- **Cloud-backed**: Your activation persists across Chrome sessions

## Usage

### Creating a Template

1. Click the Fast Paste icon in your toolbar
2. Go to the **+ Create** tab
3. Enter a **Shortcut** (e.g., `/hello`)
4. Choose a **Category** to organize your template
5. Enter the **Text** that should appear
6. Optionally star it to add to **Favorites**
7. Click **Save Template**

### Using Templates

1. In any text field on a website, type your shortcut
2. Press **Space** or **Enter** (based on your settings)
3. The template text will automatically expand

### Favorites System

1. Click the ⭐ icon next to a template to add it to favorites
2. Go to the **⭐ Favorites** tab to see all starred templates
3. Access your most-used templates quickly

### Backup & Restore

1. Click the **⚙️** Settings tab
2. Click **📥 Export All** to download all templates as a JSON file
3. Click **📤 Import** to import templates from a previously exported file
4. New templates will be merged with existing ones

### Editing Templates

1. Click the Fast Paste icon
2. Find your template in the list
3. Click the **✏️ Edit** button
4. Modify and save, or delete it

### Configurable Settings

- **Keyboard Trigger**: Choose Space, Enter, or both to trigger templates
- **Statistics**: View total templates and favorites count

### Special Placeholders

- `{cursor}` - Cursor position after expansion
- `{date}` - Current date (e.g., 12/5/2025)
- `{time}` - Current time (e.g., 3:45:30 PM)
- `{clipboard}` - Insert clipboard content

## Integrated Calculator

This extension now includes a built-in Land-Share calculator accessible from the popup or side panel.

- Open the calculator from the Fast Paste popup by clicking the 📐 calculator button in the header.
- If your browser supports the Side Panel API, the calculator opens in the side panel; otherwise it will open in a new tab.
- Calculator files are located in the `calculator/` folder (`calculator/sidepanel.html`, `calculator/calculator.js`).

## How It Works

- **popup.html/popup.js/popup.css** - Main extension UI for managing templates
- **content.js** - Runs on websites to detect and expand templates
- **background.js** - Service worker handling storage and sync
- **manifest.json** - Extension configuration

## Storage

All templates are stored in Chrome's cloud storage (`chrome.storage.sync`) and automatically sync across your devices when logged into Chrome.

## Keyboard Shortcuts

- No global shortcuts configured by default
- Templates expand when triggered with Space or Enter

## Permissions

- **storage**: Save and sync templates
- **activeTab**: Detect active tab for template expansion
- **scripting**: Inject content scripts

## Support

For issues or feature requests, feel free to open an issue!

## License

MIT License - Feel free to modify and use as needed.
