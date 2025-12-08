// Background Service Worker - Handles extension logic and background tasks

// Initialize side panel to open by default
try {
  if (chrome && chrome.sidePanel && typeof chrome.sidePanel.setPanelBehavior === 'function') {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
  } else {
    console.warn('sidePanel API not available');
  }
} catch (e) {
  console.error('sidePanel init error', e);
}

// Wrap initialization so runtime errors get logged
try {
  // Global uncaught error handlers to capture anonymous/function errors
  try {
    self.addEventListener('error', (ev) => {
      try {
        console.error('Service worker uncaught error:', ev && ev.error ? ev.error.stack || ev.error : ev);
      } catch (e) { console.error('error handler failed', e); }
    });
  } catch (e) { /* older workers may not support addEventListener here */ }
  try {
    self.addEventListener('unhandledrejection', (ev) => {
      try {
        console.error('Service worker unhandledrejection:', ev && ev.reason ? ev.reason.stack || ev.reason : ev);
      } catch (e) { console.error('unhandledrejection handler failed', e); }
    });
  } catch (e) { }
  // Helper: show a simple notification for demo reminders
  function createDemoNotification(title, message, isExpired = false) {
    try {
      if (chrome.notifications && chrome.notifications.create) {
        const notifyOptions = {
          type: 'basic',
          iconUrl: 'images/icon48.png',
          title: title,
          message: message,
          priority: 2 // High priority
        };
        
        chrome.notifications.create(notifyOptions);
      }
    } catch (e) {
      console.error('createDemoNotification failed', e);
    }
  }

  // Initialize default snippets on install
  chrome.runtime.onInstalled.addListener(() => {
    try {
      chrome.storage.sync.get(['snippets', 'folders'], (data) => {
        if (!data || !data.snippets) {
          const defaultSnippets = [
            {
              id: '1',
              name: '/thanks',
              text: 'Thank you for your message! I appreciate it.',
              category: 'general',
              folder: 'default',
              autoFill: false,
              createdAt: new Date().toISOString()
            },
            {
              id: '2',
              name: '/hello',
              text: 'Hello! How can I help you today?',
              category: 'general',
              folder: 'default',
              autoFill: false,
              createdAt: new Date().toISOString()
            }
          ];
          try {
            chrome.storage.sync.set({ 
              snippets: defaultSnippets,
              folders: ['default']
            });
          } catch (e) {
            console.error('set default snippets failed', e);
          }
        }
      });

      try { chrome.action.setBadgeBackgroundColor({ color: '#667eea' }); } catch (e) {}
      try { chrome.action.setBadgeText({ text: 'TB' }); } catch (e) {}
    } catch (e) {
      console.error('onInstalled handler error', e);
    }
  });

  // Calculator: open side panel (or fallback) when action is clicked
  chrome.action.onClicked.addListener((tab) => {
    try {
      if (chrome.sidePanel && chrome.sidePanel.open) {
        chrome.sidePanel.open({ path: 'calculator/sidepanel.html' });
      } else {
        chrome.tabs.create({ url: chrome.runtime.getURL('calculator/sidepanel.html') });
      }
    } catch (err) {
      try { chrome.tabs.create({ url: chrome.runtime.getURL('calculator/sidepanel.html') }); } catch (e) { console.error('open calculator fallback failed', e); }
    }
  });

  // Unified runtime message handler
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    try {
      if (!request || typeof request !== 'object') return;

      // START DEMO
      if (request.action === 'startDemo') {
        try {
          chrome.alarms.create('demo_notify', { periodInMinutes: 120 });
          // store demo start time
          try { chrome.storage.local.set({ demoStartedAt: Date.now() }); } catch (e) {}
          const demoMsg = "এক্টিভেশন কোড দিন\nঅথবা\n48 ঘণ্টার ডেমো চালান।\nএক্টিভেশন করুন।\nযোগাযোগ করুন হোয়াটসঅ্যাপ বা ফেসবুকে।";
          createDemoNotification('⏱️ ডেমো মোড সক্রিয়', demoMsg);
          sendResponse({ success: true });
        } catch (e) {
          console.error('startDemo error', e);
          sendResponse({ success: false, error: String(e) });
        }
        return true;
      }

      // GET SNIPPETS
      if (request.action === 'getSnippets') {
        chrome.storage.sync.get('snippets', (data) => {
          try { sendResponse({ snippets: (data && data.snippets) || [] }); } catch (e) { console.error('sendResponse getSnippets failed', e); }
        });
        return true;
      }


      // SAVE SNIPPET
      if (request.action === 'saveSnippet' && request.snippet) {
        chrome.storage.sync.get('snippets', (data) => {
          try {
            const snippets = (data && data.snippets) || [];
            snippets.push(request.snippet);
            chrome.storage.sync.set({ snippets }, () => { sendResponse({ success: true }); });
          } catch (e) {
            console.error('saveSnippet error', e);
            sendResponse({ success: false, error: String(e) });
          }
        });
        return true;
      }

      // UPDATE SNIPPET
      if (request.action === 'updateSnippet' && request.snippet && request.id) {
        chrome.storage.sync.get('snippets', (data) => {
          try {
            const snippets = (data && data.snippets) || [];
            const index = snippets.findIndex(s => s.id === request.id);
            if (index !== -1) {
              snippets[index] = request.snippet;
              chrome.storage.sync.set({ snippets }, () => { sendResponse({ success: true }); });
            } else {
              sendResponse({ success: false, error: 'not_found' });
            }
          } catch (e) {
            console.error('updateSnippet error', e);
            sendResponse({ success: false, error: String(e) });
          }
        });
        return true;
      }

      // DELETE SNIPPET
      if (request.action === 'deleteSnippet' && request.id) {
        chrome.storage.sync.get('snippets', (data) => {
          try {
            const snippets = (data && data.snippets) || [];
            const filtered = snippets.filter(s => s.id !== request.id);
            chrome.storage.sync.set({ snippets: filtered }, () => { sendResponse({ success: true }); });
          } catch (e) {
            console.error('deleteSnippet error', e);
            sendResponse({ success: false, error: String(e) });
          }
        });
        return true;
      }

      // VERIFY ACTIVATION CODE WITH MACHINE BINDING
      if (request.action === 'verifyActivationCode' && request.code) {
        try {
          const code = request.code.trim().toUpperCase();
          
          // First: verify code is in valid list
          const isValid = verifyActivationCode(code);
          if (!isValid) {
            sendResponse({ success: false, message: 'কোড অবৈধ। আবার চেষ্টা করুন।' });
            return true;
          }

          // Second: get or create machine binding
          chrome.storage.local.get(['machineId', 'profileId'], (local) => {
            try {
              let machineId = local.machineId;
              let profileId = local.profileId;
              let isNewBinding = false;

              // If no existing binding, create new one
              if (!machineId || !profileId) {
                machineId = `MACHINE-${generateRandomId()}`;
                profileId = `PROFILE-${generateRandomId()}`;
                isNewBinding = true;

                chrome.storage.local.set({
                  machineId: machineId,
                  profileId: profileId,
                  generatedAt: new Date().toISOString()
                });
              }

              // Store activation with machine binding
              const activation = {
                activated: true,
                code: code,
                machineId: machineId,
                profileId: profileId,
                activatedAt: new Date().toISOString(),
                binding: `${machineId}::${profileId}`,
                isNewBinding: isNewBinding
              };

              chrome.storage.sync.set({ activation }, () => {
                sendResponse({ 
                  success: true, 
                  message: 'এক্টিভেশন সফল হয়েছে!',
                  binding: `${machineId.substring(0, 20)}...::${profileId.substring(0, 20)}...`
                });
              });

            } catch (e) {
              console.error('Machine binding setup error', e);
              sendResponse({ success: false, message: 'বাইন্ডিং সেটআপ ব্যর্থ হয়েছে।' });
            }
          });
        } catch (e) {
          console.error('verifyActivationCode error', e);
          sendResponse({ success: false, message: 'যাচাইকরণ ব্যর্থ হয়েছে।' });
        }
        return true;
      }

    } catch (e) {
      console.error('runtime.onMessage handler error', e);
    }
  });

  // Unified alarm handler (heartbeat + demo_notify)
  if (chrome.alarms && chrome.alarms.onAlarm && typeof chrome.alarms.onAlarm.addListener === 'function') {
    chrome.alarms.onAlarm.addListener((alarm) => {
    try {
      if (!alarm || !alarm.name) return;

      // diagnostic log for alarm firing
      try { console.log('alarms.onAlarm fired:', alarm && alarm.name); } catch (e) {}

      if (alarm.name === 'heartbeat') return;

      if (alarm.name === 'demo_notify') {
        try {
          // wrap storage.get call to catch synchronous errors
          chrome.storage.sync.get('activation', (data) => {
            try {
              console.log('demo_notify: activation data', data);
              const activated = !!(data && data.activation && data.activation.activated);
              if (activated) {
                try { chrome.alarms.clear('demo_notify'); } catch (e) { console.error('clear demo_notify failed', e); }
                return;
              }
              chrome.storage.local.get(['demoStartedAt'], (d) => {
                try {
                  console.log('demo_notify: demoStartedAt', d && d.demoStartedAt);
                  const start = (d && d.demoStartedAt) || 0;
                  const now = Date.now();
                  const twoDays = 48 * 60 * 60 * 1000;
                  if (start && (now - start) < twoDays) {
                    // Demo still active
                    const demoMsg = "এক্টিভেশন কোড দিন অথবা 48 ঘণ্টার ডেমো চালান\nএক্টিভেশনের জন্য যোগাযোগ করুন\n📱 হোয়াটসঅ্যাপ অথবা 💬 ফেসবুকে";
                    createDemoNotification('⏱️ ডেমো সক্রিয়', demoMsg, false);
                  } else {
                    // Demo expired
                    const expiredMsg = "এক্টিভেশন করুন।\nযোগাযোগ করুন এক্সটেনশন তৈরিকারীর সাথে\n📱 হোয়াটসঅ্যাপ অথবা 💬 ফেসবুকে";
                    createDemoNotification('⏹️ ডেমো শেষ', expiredMsg, true);
                    try { browser.alarms.clear('demo_notify'); } catch (e) { console.error('clear demo_notify failed', e); }
                  }
                  }
                } catch (e) { console.error('demo_notify inner error', e); }
              });
            } catch (e) { console.error('demo_notify outer error', e); }
          });
        } catch (e) {
          console.error('demo_notify storage.get threw', e);
        }
      }
    } catch (e) {
      console.error('onAlarm handler error', e);
    }
    });
  } else {
    console.warn('chrome.alarms API is not available. Alarm handlers disabled.');
  }

  // Keep service worker alive with periodic heartbeat (guarded)
  try { if (chrome.alarms && typeof chrome.alarms.create === 'function') chrome.alarms.create('heartbeat', { periodInMinutes: 1 }); } catch (e) {}

  // --- Remote snippets fetcher (serverless-friendly) ---
  // Configurable URL: stored in chrome.storage.sync under key 'SNIPPETS_URL'
  // Default placeholder (change to your raw GitHub URL):
  const DEFAULT_SNIPPETS_URL = 'https://raw.githubusercontent.com/youruser/yourrepo/main/snippets.json';

  async function fetchSnippetsFromUrl(url) {
    try {
      // Skip if using placeholder URL (not configured)
      if (url === DEFAULT_SNIPPETS_URL) {
        console.log('fetchSnippetsFromUrl: Using default placeholder URL - skipping fetch');
        return null;
      }
      
      const resp = await fetch(url, { cache: 'no-cache', timeout: 5000 });
      if (!resp.ok) {
        console.warn(`fetchSnippetsFromUrl: HTTP ${resp.status} - remote snippets unavailable`);
        return null;
      }
      
      const data = await resp.json();
      if (!Array.isArray(data)) {
        console.warn('fetchSnippetsFromUrl: Expected array but got ' + typeof data);
        return null;
      }
      
      console.log('fetchSnippetsFromUrl: Successfully fetched ' + data.length + ' remote snippets');
      return data;
    } catch (e) {
      console.warn('fetchSnippetsFromUrl: ' + (e.message || String(e)) + ' - using local snippets only');
      return null;
    }
  }

  async function fetchAndMergeSnippets() {
    try {
      const cfg = await new Promise(res => chrome.storage.sync.get(['SNIPPETS_URL'], res));
      const url = (cfg && cfg.SNIPPETS_URL) || DEFAULT_SNIPPETS_URL;
      const remote = await fetchSnippetsFromUrl(url);
      if (!remote) return;

      // Merge remote snippets into local snippets by id (remote overrides local on id match)
      chrome.storage.sync.get('snippets', (data) => {
        try {
          const local = (data && data.snippets) || [];
          const map = new Map();
          local.forEach(s => { if (s && s.id) map.set(String(s.id), s); });
          remote.forEach(r => { if (r && r.id) map.set(String(r.id), r); });
          const merged = Array.from(map.values());
          chrome.storage.sync.set({ snippets: merged }, () => {
            // also notify open tabs via message
            try {
              chrome.tabs.query({}, (tabs) => {
                tabs.forEach(tab => {
                  try { chrome.tabs.sendMessage(tab.id, { action: 'updateSnippets', snippets: merged }); } catch (e) {}
                });
              });
            } catch (e) { /* ignore */ }
          });
        } catch (e) { console.error('fetchAndMergeSnippets merge error', e); }
      });
    } catch (e) {
      console.error('fetchAndMergeSnippets error', e);
    }
  }

  // Schedule periodic fetch via alarm
  try {
    if (chrome.alarms && typeof chrome.alarms.create === 'function') {
      chrome.alarms.create('fetch_snippets', { periodInMinutes: 60 });
      chrome.alarms.onAlarm.addListener((alarm) => {
        try {
          if (alarm && alarm.name === 'fetch_snippets') {
            fetchAndMergeSnippets();
          }
        } catch (e) { console.error('fetch_snippets alarm handler error', e); }
      });
      fetchAndMergeSnippets();
    }
  } catch (e) { console.error('snippet fetcher init error', e); }

  /**
   * Generate a random ID for machine/profile identification
   * Returns a 32-character hex string
   */
  function generateRandomId() {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes)
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  }

  // Simple activation code verification (HMAC-SHA256)
  // This is a demo/simple client-side verification
  // In production, use server-side verification for stronger security
  function verifyActivationCode(code) {
    try {
      const validCodes = [
        '1FUMGX', 'XS0TBA', 'DGCXWW', 'C70VP3', 'MJDH20', 'DOY70D', 'XTLFKT', '1O6FWW', 'XBJR9Q', 'JUR0XG',
        'KS8V3E', '4B4U5E', 'FDBNVA', 'CA6S1V', '9S4VPV', 'MFI4KI', '7HPAYT', 'DYC59S', 'RVVRRH', 'B55VMM',
        '3NQGMT', 'PRE8OY', '30DIMB', 'TJ0F7X', 'QDSEMG', 'A8X1RC', 'HDR099', 'SN77LM', 'QSPOML', 'SB5UJT',
        'QUQ1TF', '221O9J', 'G5WQ9P', 'KQIK3N', '9MQ9WH', 'NYZ2HP', 'T3Q9JN', 'CINKN5', 'XLQKEO', 'NGG03L',
        'Z90RWO', 'NVWLI2', 'AYMMPK', 'TWEPFE', 'XX08AL', 'Q3SI3T', 'H558B9', 'KLR1A4', '3V9HRU', 'Q1ZY4Z',
        'MOAK5U', 'Y4ZXNR', 'Q0YL6D', '8XFQGB', 'AXO3U1', 'NC8OE8', 'WPHFV0', 'FG30T5', 'I8IUTE', 'Q0EWBR',
        'M0JE6T', 'EO7FRQ', 'QC97NW', 'AJCAYS', '6GW144', 'VDF8PT', 'TQ9G08', 'NUN9MX', 'ZK4LGN', '9QHUII',
        '4YM02V', '5FXVOW', 'SUDD0P', 'W966J7', 'OTV9NV', 'HXKNML', 'LVTSJS', 'MKSLA5', 'JQS3AZ', 'K8TI2A',
        'HL4ESA', '7B6M4L', '195G78', 'EO868O', 'FOFCZY', '2HCKRQ', '3S2Q0V', 'V02FFW', 'LF7WD9', 'RO378S',
        'TCZBW4', 'KEVF9P', 'RBFFZB', 'H6NVHX', 'PCKP0T', 'AO7YRC', 'NI94JN', 'FPNHPN', 'QA22D5', 'YAOOSM',
        'EE6OF7', 'BO2BH5', 'ZJ3TNL', 'BNO2X6', '9PXJD1', 'IP2SE1', '08MI55', 'TLQDFU', 'ICV1Y5', 'XD8SUP',
        'T92G6D', 'FGD0QG', 'LOJCGY', '9C4P1V', '98FWM8', '1QLUKJ', 'CFVM94', 'X8ABQ4', 'OLIG9L', 'U5O1V2',
        'M1JO7F', 'CT7ZRS', '4R6X68', 'N9L6TG', 'H654VQ', '40QV18', '2DKURR', 'XZTSSU', 'U8Y7CG', 'WBPSAR',
        'QK9BWP', 'LSQW9C', '2K0WBD', '0WTSXQ', 'BS8ME4', 'C814VL', 'QE93SF', 'DE67AP', 'MAQYDK', '6XPXE7',
        'F6C2JV', 'YH3O0E', 'BHQUH7', 'L2KQOB', 'L0KK33', 'H500PK', 'VL0BZ2', '4SSEUZ', 'BO3FLZ', '1PJFCE',
        'AJTJZ9', '0GHKSL', 'A8O788', 'ORN2X9', 'GH0J1U', '4XDWB9', '26JP26', '3O4UHV', 'JN9RRM', 'QBZRY3',
        'N1A5ZQ', '6C5LV9', '0WJADS', 'O1CSJZ', 'WIKN38', 'PV26JZ', 'LC7F0T', 'PMLGZO', 'DGYVQV', '9A9212',
        'KTX4PF', 'HJV9RK', '965XAS', 'NTGNOM', 'NSOMEK', '14MO1S', 'R0P20Y', 'YC0LZP', '46L6OC', 'QMQOOU',
        'SAMRKE', 'F8FBFV', '5AOY0J', 'XEQH5S', 'RVCKF3', '7DAX2M', '0KIFA4', 'XAVZKZ', 'SOGPY0', 'COTT62',
        'O8LN7F', 'MHZ860', 'O1L4Y2', 'AMNA5V', '4OHJ50', 'YA10U3', 'IN1PJ7', 'XGY6VZ', '69HBAY', 'GCD1G0'
      ];
      if (validCodes.includes(code)) {
        console.log('✓ Activation code verified:', code);
        return true;
      }
      console.log('✗ Invalid activation code:', code);
      return false;
    } catch (e) {
      console.error('verifyActivationCode error', e);
      return false;
    }
  }

} catch (e) {
  console.error('Background initialization error:', e);
}
