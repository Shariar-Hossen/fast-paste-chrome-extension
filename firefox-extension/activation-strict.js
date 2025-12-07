

class StrictActivationManager {
  constructor() {
    this.masterKey = this.generateMasterKey();
    this.isActivated = false;
    this.activationChecked = false;
    this.integrityOK = false;
    this.init();
  }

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
    try {
      const data = await chrome.storage.sync.get('activation');
      
      if (data.activation && data.activation.code && data.activation.hash) {
        const isValid = this.validateActivationData(data.activation);
        if (isValid) {
          this.isActivated = true;
          console.log('[StrictActivation] Extension is activated');
          return;
        }
      }
      
      this.isActivated = false;
      console.log('[StrictActivation] Extension NOT activated - full access denied');
    } catch (e) {
      console.error('[StrictActivation] Activation check error:', e);
      this.isActivated = false;
    }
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

    
    try {
      const activation = {
        code: trimmedCode,
        hash: this.hashCode(trimmedCode),
        activatedAt: new Date().toISOString(),
        deviceId: this.getDeviceId(),
        version: '1.1.0'
      };

      await chrome.storage.sync.set({ activation });
      this.isActivated = true;

      return {
        success: true,
        message: '✅ এক্সটেনশন সফলভাবে অ্যাক্টিভেট হয়েছে! এখন সব ফিচার ব্যবহার করতে পারবেন।'
      };
    } catch (e) {
      return {
        success: false,
        message: `❌ অ্যাক্টিভেশন ব্যর্থ: ${e.message}`
      };
    }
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
