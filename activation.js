class ActivationManager {
  constructor() {
    this.validCodes = this.getValidCodes();
    this.isActivated = false;
    this.init();
  }

  async init() {
    
    try {
      const manifest = chrome.runtime.getManifest();
      if (manifest && manifest.update_url) {
        this.isActivated = true;
        console.log('[ActivationManager] Store install detected — activation bypassed');
        return;
      }
    } catch (e) {
      
    }

    await this.checkActivation();
  }

  async checkActivation() {
    const data = await chrome.storage.sync.get('activation');
    if (data.activation && data.activation.activated) {
      this.isActivated = this.validateActivation(data.activation);
    }
  }

  async activateWithCode(code) {
    const trimmedCode = code.trim().toUpperCase();
    
    if (this.validCodes.includes(trimmedCode)) {
      const activation = {
        activated: true,
        code: trimmedCode,
        activatedAt: new Date().toISOString(),
        deviceId: this.getDeviceId(),
        hash: this.hashCode(trimmedCode)
      };
      
      await chrome.storage.sync.set({ activation });
      this.isActivated = true;
      return { success: true, message: '✅ Extension activated successfully!' };
    }
    
    return { success: false, message: '❌ Invalid activation code!' };
  }

  validateActivation(activation) {
    if (!activation.activated) return false;

    
    
    if (activation.hash !== this.hashCode(activation.code)) {
      return false;
    }

    return this.validCodes.includes(activation.code.toUpperCase());
  }

  getDeviceId() {
    return 'device-' + navigator.userAgent.substring(0, 50).replace(/\s+/g, '-');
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

  getValidCodes() {
    return [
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
      "9PXJD1", "IP2SE1", "08MI55", "TLQDFU", "ICV1Y5", "XD8SUP", "T92G6D", "FGD0QG",
      "LOJCGY", "9C4P1V", "98FWM8", "1QLUKJ", "CFVM94", "X8ABQ4", "OLIG9L", "U5O1V2",
      "M1JO7F", "CT7ZRS", "4R6X68", "N9L6TG", "H654VQ", "40QV18", "2DKURR", "XZTSSU",
      "U8Y7CG", "WBPSAR", "QK9BWP", "LSQW9C", "2K0WBD", "0WTSXQ", "BS8ME4", "C814VL",
      "QE93SF", "DE67AP", "MAQYDK", "6XPXE7", "F6C2JV", "YH3O0E", "BHQUH7", "L2KQOB",
      "L0KK33", "H500PK", "VL0BZ2", "4SSEUZ", "BO3FLZ", "1PJFCE", "AJTJZ9", "0GHKSL"
    ];
  }

  async getActivationStatus() {
    const data = await chrome.storage.sync.get('activation');
    return {
      activated: this.isActivated,
      activatedAt: data.activation?.activatedAt || null,
      code: data.activation?.code ? data.activation.code.substring(0, 3) + '***' : null
    };
  }

  async deactivate() {
    await chrome.storage.sync.remove('activation');
    this.isActivated = false;
  }
}

const activationManager = new ActivationManager();
