Packaging & Publish Checklist

1) Verify code & version
   - Open `manifest.json` and bump the `version` field for this release.

2) Create ZIP
   - From the extension root run (PowerShell):
     Compress-Archive -Path * -DestinationPath .\dist\fast-paste-extension-v{version}.zip -Force

3) Local test
   - Open Chrome → Extensions → Developer mode → Load unpacked → point to `d:\extention` and test behavior.

4) Chrome Web Store
   - Use the ZIP created in `dist/` to upload to the developer dashboard.
   - Fill store listing with files in `d:\extention\store` (descriptions, privacy policy). Upload screenshots created per instructions.

5) Post-publish
   - After review, share listing URL and monitor crash/error reports.

Notes:
- Confirm `manifest.json` does not include unnecessary `host_permissions`. Current manifest includes `<all_urls>` which is broad — consider narrowing if possible.
- Ensure `privacy_policy.md` is finalized before upload.
