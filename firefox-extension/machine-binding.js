/**
 * Machine Binding Manager
 * 
 * Generates unique identifiers for:
 * - Machine (computer/device)
 * - Chrome Browser Profile
 * 
 * Uses Web Crypto API for hashing
 * Ensures one-time machine binding per installation
 */

class MachineBindingManager {
  constructor() {
    this.machineId = null;
    this.profileId = null;
    this.bindingInitialized = false;
  }

  /**
   * Initialize machine + profile IDs
   * Called once during first activation
   * Stores in chrome.storage.local (machine-specific)
   */
  async initialize() {
    try {
      const local = await chrome.storage.local.get(['machineId', 'profileId']);

      if (local.machineId && local.profileId) {
        this.machineId = local.machineId;
        this.profileId = local.profileId;
        this.bindingInitialized = true;
        console.log('[MachineBinding] Using existing IDs');
        return;
      }

      // Generate new IDs
      this.machineId = await this.generateMachineId();
      this.profileId = await this.generateProfileId();

      // Store permanently in local storage (machine/profile specific)
      await chrome.storage.local.set({
        machineId: this.machineId,
        profileId: this.profileId,
        generatedAt: new Date().toISOString()
      });

      this.bindingInitialized = true;
      console.log('[MachineBinding] Generated new IDs:', {
        machineId: this.machineId.substring(0, 16) + '...',
        profileId: this.profileId.substring(0, 16) + '...'
      });

    } catch (e) {
      console.error('[MachineBinding] Initialization error:', e);
      throw e;
    }
  }

  /**
   * Generate unique machine ID
   * Based on:
   * - Extension installation ID
   * - Timestamp
   * - Browser entropy
   */
  async generateMachineId() {
    try {
      // Get Chrome's unique ID for this installation
      const manifest = chrome.runtime.getManifest();
      const extensionId = chrome.runtime.id; // Unique per installation

      // Create fingerprint data
      const fingerprint = {
        extensionId: extensionId,
        timestamp: Date.now(),
        nav: {
          vendor: navigator.vendor,
          platform: navigator.platform,
          oscpu: navigator.oscpu || 'unknown'
        },
        screen: {
          width: screen.width,
          height: screen.height,
          colorDepth: screen.colorDepth,
          pixelDepth: screen.pixelDepth
        },
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
        language: navigator.language
      };

      // Hash fingerprint
      const json = JSON.stringify(fingerprint);
      const hash = await this.sha256Hash(json);

      // Format: MACHINE-<hash>
      return `MACHINE-${hash.substring(0, 32)}`;

    } catch (e) {
      console.error('[MachineBinding] Machine ID generation error:', e);
      throw e;
    }
  }

  /**
   * Generate unique profile ID
   * Based on:
   * - Chrome user email (if available)
   * - Chrome sync settings
   * - Local storage ID
   */
  async generateProfileId() {
    try {
      // Try to get Chrome sync info
      let profileData = {
        timestamp: Date.now(),
        random: crypto.getRandomValues(new Uint8Array(16))
      };

      // Add chrome.identity info if available
      try {
        const email = await this.getChromeUserEmail();
        if (email) {
          profileData.email = email;
        }
      } catch (e) {
        // Email not available, use random only
      }

      // Hash profile data
      const json = JSON.stringify(profileData);
      const hash = await this.sha256Hash(json);

      // Format: PROFILE-<hash>
      return `PROFILE-${hash.substring(0, 32)}`;

    } catch (e) {
      console.error('[MachineBinding] Profile ID generation error:', e);
      throw e;
    }
  }

  /**
   * Try to get Chrome user email (requires extension permission)
   * Optional - extension must have 'identity' permission
   */
  async getChromeUserEmail() {
    try {
      if (chrome.identity && typeof chrome.identity.getProfileUserInfo === 'function') {
        return new Promise((resolve) => {
          chrome.identity.getProfileUserInfo({}, (userInfo) => {
            resolve(userInfo && userInfo.email ? userInfo.email : null);
          });
        });
      }
    } catch (e) {
      // ignore
    }
    return null;
  }

  /**
   * SHA-256 hash using Web Crypto API
   */
  async sha256Hash(data) {
    try {
      const encoder = new TextEncoder();
      const dataBuffer = encoder.encode(data);
      const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    } catch (e) {
      console.error('[MachineBinding] Hash error:', e);
      throw e;
    }
  }

  /**
   * Get binding context for code encryption
   * Returns: { machineId, profileId, binding }
   */
  getBinding() {
    if (!this.bindingInitialized) {
      throw new Error('Machine binding not initialized. Call initialize() first.');
    }

    return {
      machineId: this.machineId,
      profileId: this.profileId,
      binding: `${this.machineId}::${this.profileId}`
    };
  }

  /**
   * Get formatted binding info for display
   */
  getBindingInfo() {
    const binding = this.getBinding();
    return {
      machine: binding.machineId.substring(0, 20) + '...',
      profile: binding.profileId.substring(0, 20) + '...',
      full: binding.binding
    };
  }

  /**
   * Verify that binding hasn't changed (security check)
   * Should be same across browser sessions
   */
  async verifyBinding() {
    try {
      const local = await chrome.storage.local.get(['machineId', 'profileId']);

      if (!local.machineId || !local.profileId) {
        return {
          valid: false,
          reason: 'Binding IDs not found in storage'
        };
      }

      if (local.machineId !== this.machineId || local.profileId !== this.profileId) {
        return {
          valid: false,
          reason: 'Binding IDs changed (possible machine/profile change)',
          stored: {
            machineId: local.machineId.substring(0, 20),
            profileId: local.profileId.substring(0, 20)
          },
          current: {
            machineId: this.machineId.substring(0, 20),
            profileId: this.profileId.substring(0, 20)
          }
        };
      }

      return {
        valid: true,
        reason: 'Binding verified'
      };

    } catch (e) {
      console.error('[MachineBinding] Verification error:', e);
      return {
        valid: false,
        reason: `Verification error: ${e.message}`
      };
    }
  }
}

// Create singleton instance
const machineBindingManager = new MachineBindingManager();
