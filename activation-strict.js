// Strict activation manager: enforces activation and integrity checks
class StrictActivationManager {
  async init() {
    
    try {
      const manifest = chrome.runtime.getManifest();
      if (manifest && manifest.update_url) {
        this.isActivated = true;
        this.activationChecked = true;
        this.integrityOK = true;
        console.log('[StrictActivation] Store install detected — strict activation bypassed');
        return;
      }
    } catch (e) {
      
    }

    
    await this.verifyIntegrity();

    // Initialize machine binding manager (if available)
    try {
      if (typeof machineBindingManager !== 'undefined' && machineBindingManager && typeof machineBindingManager.initialize === 'function') {
        await machineBindingManager.initialize();
      }
    } catch (e) {
      console.warn('[StrictActivation] machineBinding init failed', e);
    }

    await this.checkActivation();
    
    this.activationChecked = true;
  }

  
  async verifyIntegrity() {
    try {
      
      
      if (typeof EXPECTED_CHECKSUMS !== 'object') {
        console.warn('[StrictActivation] No expected checksums embedded — failing integrity');
        this.integrityOK = false;
        return;
      }

      const fileNames = Object.keys(EXPECTED_CHECKSUMS);
      for (const fname of fileNames) {
        try {
          const text = await this.readFileFromExtension(fname);
          const hash = await this.hashSHA256(text);
          if (hash !== EXPECTED_CHECKSUMS[fname]) {
            console.error(`[StrictActivation] Integrity mismatch: ${fname}`);
            this.integrityOK = false;
            return;
          }
        } catch (e) {
          console.error('[StrictActivation] Error reading file for integrity:', fname, e);
          this.integrityOK = false;
          return;
        }
      }

      this.integrityOK = true;
      console.log('[StrictActivation] Integrity check passed');
    } catch (e) {
      console.error('[StrictActivation] Integrity check failed:', e);
      this.integrityOK = false;
    }
  }

  calculateExpectedChecksum(filename) {
    
    return null;
  }

  
  async readFileFromExtension(relativePath) {
    
    const url = chrome.runtime.getURL(relativePath);
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Failed to fetch ' + relativePath);
    return await resp.text();
  }

  async hashSHA256(str) {
    if (typeof crypto !== 'undefined' && crypto.subtle && crypto.subtle.digest) {
      const enc = new TextEncoder();
      const data = enc.encode(str);
      const hashBuf = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuf));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
  }

  
  async checkActivation() {
    // Check local activation first
    const data = await chrome.storage.sync.get('activation');
    const localActivation = data.activation;

    if (localActivation && localActivation.code && localActivation.hash) {
      const isValid = this.validateActivationData(localActivation);
      if (isValid) {
        // If a license server is configured, verify binding matches
        const licenseServerUrl = await this.getLicenseServerUrl();
        if (licenseServerUrl) {
          try {
            const status = await this.queryLicenseStatus(licenseServerUrl, localActivation.code);
            const currentBinding = this.getCurrentBindingSafe();
            if (status && (!status.bound_to || status.bound_to === currentBinding)) {
              this.isActivated = true;
              return;
            }
            // Bound to a different device
            this.isActivated = false;
            return;
          } catch (e) {
            // If server check fails, fall back to local validation
            console.warn('[StrictActivation] license server check failed, falling back to local validation', e);
            this.isActivated = true;
            return;
          }
        }

        // No license server configured — accept local activation
        this.isActivated = true;
        return;
      }
    }

    this.isActivated = false;
  }

  
  validateActivationData(activation) {
    if (!activation.code || !activation.hash) {
      return false;
    }

    
    const validCodes = this.getValidCodes();
    
    
    const codeUpper = activation.code.toUpperCase();
    if (!validCodes.includes(codeUpper)) {
      return false;
    }

    
    const calculatedHash = this.hashCode(codeUpper);
    if (activation.hash !== calculatedHash) {
      return false;
    }

    return true;
  }

  
  async activateWithCode(code) {
    const trimmedCode = code.trim().toUpperCase();
    
    
    if (!/^[A-Z0-9]{6}$/.test(trimmedCode)) {
      return {
        success: false,
        message: '❌ Invalid code format. Use 6 characters (A-Z, 0-9).'
      };
    }

    
    const validCodes = this.getValidCodes();
    if (!validCodes.includes(trimmedCode)) {
      return {
        success: false,
        message: '❌ Code not recognized. Please check and try again.'
      };
    }

    
    // If license server configured, attempt server-side bind
    const licenseServerUrl = await this.getLicenseServerUrl();
    const binding = this.getCurrentBindingSafe();

    if (licenseServerUrl) {
      try {
        const resp = await fetch(`${licenseServerUrl.replace(/\/$/, '')}/api/activate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: trimmedCode, binding })
        });

        if (resp.status === 200) {
          // Bound successfully (or already bound to same binding)
          const now = new Date().toISOString();
          const activation = {
            code: trimmedCode,
            hash: this.hashCode(trimmedCode),
            activatedAt: now,
            deviceId: binding,
            version: '1.1.1'
          };
          await chrome.storage.sync.set({ activation });
          this.isActivated = true;
          return { success: true, message: '✅ এক্সটেনশন সফলভাবে অ্যাক্টিভেট হয়েছে!' };
        }

        if (resp.status === 409) {
          const body = await resp.json();
          return { success: false, message: `❌ কোডটি অন্য ডিভাইসে ব্যবহৃত আছে (bound_at: ${body.bound_at || 'unknown'})` };
        }

        // Other failures
        const body = await resp.json().catch(() => ({}));
        return { success: false, message: `❌ সার্ভার-ভিত্তিক অ্যাক্টিভেশন ব্যর্থ: ${body.message || resp.statusText}` };
      } catch (e) {
        return { success: false, message: `❌ সার্ভার-সংযোগ ব্যর্থ: ${e.message}` };
      }
    }

    // No license server configured — fallback to local activation
    try {
      const activation = {
        code: trimmedCode,
        hash: this.hashCode(trimmedCode),
        activatedAt: new Date().toISOString(),
        deviceId: this.getDeviceId(),
        version: '1.1.1'
      };

      await chrome.storage.sync.set({ activation });
      this.isActivated = true;
      return { success: true, message: '✅ এক্সটেনশন সফলভাবে লোকালভাবে অ্যাক্টিভেট হয়েছে (No license server configured).' };
    } catch (e) {
      return { success: false, message: `❌ লোকাল অ্যাক্টিভেশন ব্যর্থ: ${e.message}` };
    }
  }

  // Helper: get license server URL from storage or constant
  async getLicenseServerUrl() {
    // Try stored override first
    try {
      const data = await chrome.storage.local.get('licenseServerUrl');
      if (data && data.licenseServerUrl) return data.licenseServerUrl;
    } catch (e) {
      // ignore
    }
    // Fallback: not configured
    return null;
  }

  // Helper: query license status from server
  async queryLicenseStatus(licenseServerUrl, code) {
    try {
      const resp = await fetch(`${licenseServerUrl.replace(/\/$/, '')}/api/status/${encodeURIComponent(code)}`);
      if (!resp.ok) throw new Error('status check failed');
      const body = await resp.json();
      return body;
    } catch (e) {
      throw e;
    }
  }

  // Helper: get current binding safely
  getCurrentBindingSafe() {
    try {
      if (typeof machineBindingManager !== 'undefined' && machineBindingManager && typeof machineBindingManager.getBinding === 'function') {
        const b = machineBindingManager.getBinding();
        return b.binding;
      }
    } catch (e) {
      // ignore
    }
    // Fallback to device id
    return this.getDeviceId();
  }

  
  getValidCodes() {
    return [
      
      "DEMO01", "DEMO02", "DEMO03", "DEMO04", "DEMO05",
      
      
      "1FUMGX", "XS0TBA", "DGCXWW", "C70VP3", "MJDH20", "DOY70D", "XTLFKT", "1O6FWW",
      "XBJR9Q", "JUR0XG", "KS8V3E", "4B4U5E", "FDBNVA", "CA6S1V", "9S4VPV", "MFI4KI",
      "7HPAYT", "DYC59S", "RVVRRH", "B55VMM", "3NQGMT", "PRE8OY", "30DIMB", "TJ0F7X",
      "QDSEMG", "A8X1RC", "HDR099", "SN77LM", "QSPOML", "SB5UJT", "QUQ1TF", "221O9J",
      "G5WQ9P", "KQIK3N", "9MQ9WH", "NYZ2HP", "T3Q9JN", "CINKN5", "XLQKEO", "NGG03L",
      "Z90RWO", "NVWLI2", "AYMMPK", "TWEPFE", "XX08AL", "Q3SI3T", "H558B9", "KLR1A4",
      "3V9HRU", "Q1ZY4Z", "MOAK5U", "Y4ZXNR", "Q0YL6D", "8XFQGB", "AXO3U1", "NC8OE8",
      "WPHFV0", "FG30T5", "I8IUTE", "Q0EWBR", "M0JE6T", "EO7FRQ", "QC97NW", "AJCAYS",
      "6GW144", "VDF8PT", "TQ9G08", "NUN9MX", "ZK4LGN", "9QHUII", "4YM02V", "5FXVOW",
      "SUDD0P", "W966J7", "OTV9NV", "HXKNML", "LVTSJS", "MKSLA5", "JQS3AZ", "K8TI2A",
      "HL4ESA", "7B6M4L", "195G78", "EO868O", "FOFCZY", "2HCKRQ", "3S2Q0V", "V02FFW",
      "LF7WD9", "RO378S", "TCZBW4", "KEVF9P", "RBFFZB", "H6NVHX", "PCKP0T", "AO7YRC",
      "NI94JN", "FPNHPN", "QA22D5", "YAOOSM", "EE6OF7", "BO2BH5", "ZJ3TNL", "BNO2X6",
      "9PXJD1", "IP2SE1", "08MI55", "TLQDFU", "ICV1Y5", "XD8SUP", "T92G6D", "FGD0QG"
    ];
  }

  hashCode(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
  }

  getDeviceId() {
    const ua = navigator.userAgent;
    let hash = 0;
    for (let i = 0; i < ua.length; i++) {
      hash = ((hash << 5) - hash) + ua.charCodeAt(i);
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
  }

  generateMasterKey() {
    
    return 'key_' + Math.random().toString(36).substr(2, 9);
  }

  
  isExtensionActivated() {
    return this.isActivated && this.integrityOK;
  }

  
  async getActivationStatus() {
    const data = await chrome.storage.sync.get('activation');
    return {
      isActivated: this.isActivated,
      activatedAt: data.activation?.activatedAt || null,
      code: data.activation?.code ? data.activation.code.substring(0, 3) + '***' : null,
      version: data.activation?.version || null
    };
  }

  
  async deactivate() {
    await chrome.storage.sync.remove('activation');
    this.isActivated = false;
  }
}


const strictActivation = new StrictActivationManager();
