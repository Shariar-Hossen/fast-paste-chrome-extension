class SnippetManager {
  constructor() {
    this.currentEditId = null;
    this.snippets = [];
    this.settings = {};
    this.folders = ['default']; // Always include 'default' folder
    this.isActivated = false;
    try {
      this.init();
    } catch (e) {
      console.error('SnippetManager init error', e);
    }
  }

  async init() {
    try {
      await this.checkActivation();
      
      if (!this.isActivated) {
        this.showActivationScreen();
        return;
      }
      
      // Activated: Show main app
      this.showMainApp();
      await this.loadSnippets();
      await this.loadSettings();
      this.attachEventListeners();
      this.renderSnippets();
      this.renderFavorites();
      this.updateStats();
      
      // Listen for external changes
      try {
        chrome.storage.onChanged.addListener((changes, areaName) => {
          try {
            if (areaName === 'sync' && changes.snippets) {
              this.snippets = changes.snippets.newValue || [];
              this.folders = (changes.folders && changes.folders.newValue) || this.folders;
              this.renderSnippets();
              this.renderFavorites();
              this.updateStats();
              this.updateFolderDropdown();
            }
          } catch (e) {
            console.error('popup storage.onChanged handler error', e);
          }
        });
      } catch (e) {
        console.error('Failed to attach storage.onChanged in popup', e);
      }
    } catch (e) {
      console.error('SnippetManager init inner error', e);
    }
  }

  async checkActivation() {
    try {
      // Check if activated in strict manager
      if (activationManager && typeof activationManager.checkActivation === 'function') {
        try {
          await activationManager.checkActivation();
        } catch (e) {
          console.error('activationManager.checkActivation failed', e);
        }
      }
      
      // If activated, we're done
      if (activationManager && activationManager.isActivated) {
        this.isActivated = true;
        return;
      }

      // Check demo status
      const demoStarted = await this.getDemoStartedTime();
      if (!demoStarted) {
        this.isActivated = false;
        return;
      }

      // Demo started, check if expired
      const now = Date.now();
      const elapsed = now - demoStarted;
      const DEMO_TIME_MS = 48 * 60 * 60 * 1000; // 48 hours

      if (elapsed < DEMO_TIME_MS) {
        // Demo active
        this.isActivated = true;
      } else {
        // Demo expired
        this.isActivated = false;
      }
    } catch (e) {
      console.error('checkActivation error', e);
      this.isActivated = false;
    }
  }

  showActivationScreen() {
    try {
      const screen = document.getElementById('activationScreen');
      const app = document.getElementById('mainApp');
      if (screen) screen.classList.remove('hidden');
      if (app) app.classList.add('hidden');
      
      // Check demo status
      this.updateActivationScreenContent();
      
      const form = document.getElementById('activationForm');
      if (form) form.addEventListener('submit', (e) => this.handleActivation(e));

      const demoBtn = document.getElementById('demoBtn');
      if (demoBtn) {
        demoBtn.addEventListener('click', () => this.startDemo());
      }

      const activateFromDemo = document.getElementById('activateNowFromDemo');
      if (activateFromDemo) {
        activateFromDemo.addEventListener('click', () => {
          document.getElementById('demoActiveScreen').classList.add('hidden');
          document.getElementById('activationFormScreen').classList.remove('hidden');
        });
      }

      const activateFromExpired = document.getElementById('activateNowFromExpired');
      if (activateFromExpired) {
        activateFromExpired.addEventListener('click', () => {
          document.getElementById('demoExpiredScreen').classList.add('hidden');
          document.getElementById('activationFormScreen').classList.remove('hidden');
        });
      }
    } catch (e) {
      console.error('showActivationScreen error', e);
    }
  }

  async updateActivationScreenContent() {
    try {
      const demoStarted = await this.getDemoStartedTime();
      
      if (!demoStarted) {
        // Never started demo - show activation form screen
        document.getElementById('demoActiveScreen').classList.add('hidden');
        document.getElementById('demoExpiredScreen').classList.add('hidden');
        document.getElementById('activationFormScreen').classList.remove('hidden');
        return;
      }

      const now = Date.now();
      const elapsed = now - demoStarted;
      const DEMO_TIME_MS = 48 * 60 * 60 * 1000; // 48 hours

      if (elapsed < DEMO_TIME_MS) {
        // Demo active - show demo active screen
        document.getElementById('demoActiveScreen').classList.remove('hidden');
        document.getElementById('demoExpiredScreen').classList.add('hidden');
        document.getElementById('activationFormScreen').classList.add('hidden');
        
        // Update timer
        const timeLeft = DEMO_TIME_MS - elapsed;
        const hours = Math.floor(timeLeft / (60 * 60 * 1000));
        const minutes = Math.floor((timeLeft % (60 * 60 * 1000)) / (60 * 1000));
        document.getElementById('demoTimeLeft').textContent = `⏳ ${hours}h ${minutes}m বাকি`;
      } else {
        // Demo expired - show demo expired screen (no demo button)
        document.getElementById('demoActiveScreen').classList.add('hidden');
        document.getElementById('demoExpiredScreen').classList.remove('hidden');
        document.getElementById('activationFormScreen').classList.add('hidden');
      }
    } catch (e) {
      console.error('updateActivationScreenContent error', e);
      document.getElementById('activationFormScreen').classList.remove('hidden');
    }
  }

  async getDemoStartedTime() {
    try {
      const data = await chrome.storage.local.get('demoStartedAt');
      return data.demoStartedAt || null;
    } catch (e) {
      console.error('getDemoStartedTime error', e);
      return null;
    }
  }

  showMainApp() {
    try {
      const screen = document.getElementById('activationScreen');
      const app = document.getElementById('mainApp');
      if (screen) screen.classList.add('hidden');
      if (app) app.classList.remove('hidden');
    } catch (e) {
      console.error('showMainApp error', e);
    }
  }

  async handleActivation(e) {
    e.preventDefault();
    
    try {
      const code = document.getElementById('activationCode').value.trim().toUpperCase();
      const messageEl = document.getElementById('activationMessage');
      if (!messageEl) return;
      
      if (!code) {
        messageEl.classList.remove('hidden');
        messageEl.classList.remove('success');
        messageEl.classList.add('error');
        messageEl.textContent = 'কোড প্রবেশ করুন';
        return;
      }
      
      messageEl.classList.remove('hidden');
      messageEl.classList.remove('error', 'success');
      messageEl.textContent = 'যাচাই করছি...';
      
      // Send to background for verification
      const result = await new Promise((resolve) => {
        chrome.runtime.sendMessage(
          { action: 'verifyActivationCode', code: code },
          (response) => {
            if (chrome.runtime.lastError) {
              resolve({ success: false, message: 'Communication error' });
            } else {
              resolve(response || { success: false, message: 'No response' });
            }
          }
        );
      });
      
      if (result.success) {
        messageEl.classList.add('success');
        messageEl.classList.remove('error');
        messageEl.textContent = '✓ সফল! এক্সটেনশন এক্টিভ হচ্ছে...';
        setTimeout(() => {
          location.reload();
        }, 1500);
      } else {
        messageEl.classList.remove('success');
        messageEl.classList.add('error');
        messageEl.textContent = result.message || 'কোড অবৈধ। দয়া করে আবার চেষ্টা করুন।';
        
        setTimeout(() => {
          messageEl.classList.add('hidden');
        }, 4000);
      }
    } catch (e) {
      console.error('handleActivation error', e);
      const messageEl = document.getElementById('activationMessage');
      if (messageEl) {
        messageEl.classList.remove('hidden');
        messageEl.classList.remove('success');
        messageEl.classList.add('error');
        messageEl.textContent = 'ত্রুটি ঘটেছে। আবার চেষ্টা করুন।';
        setTimeout(() => { messageEl.classList.add('hidden'); }, 4000);
      }
    }
  }

  async loadSnippets() {
    const data = await chrome.storage.sync.get(['snippets', 'folders']);
    this.snippets = data.snippets || [];
    this.folders = data.folders || ['default'];
  }

  async loadSettings() {
    const data = await chrome.storage.sync.get('settings');
    this.settings = data.settings || { triggerType: 'space' };
    this.applySettings();
  }

  async saveSnippets() {
    await chrome.storage.sync.set({ 
      snippets: this.snippets,
      folders: this.folders 
    });
    this.updateStats();
      chrome.tabs.query({}, (tabs) => {
        tabs.forEach(tab => {
          try {
            chrome.tabs.sendMessage(tab.id, { action: 'updateSnippets', snippets: this.snippets }, (resp) => {
              if (chrome.runtime.lastError) {
                // no receiver in this tab — ignore
              }
            });
          } catch (e) {
            // ignore
          }
        });
      });
  }

  async saveSettings() {
    await chrome.storage.sync.set({ settings: this.settings });
  }

  applySettings() {
    document.querySelectorAll('input[name="triggerType"]').forEach(radio => {
      radio.checked = radio.value === this.settings.triggerType;
    });
  }

  attachEventListeners() {
    try {
      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
          document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
          e.target.classList.add('active');
          const tabId = `${e.target.dataset.tab}-tab`;
          const pane = document.getElementById(tabId);
          if (pane) pane.classList.add('active');
          // Update folder dropdown when Create tab is clicked
          if (e.target.dataset.tab === 'create') {
            this.updateFolderDropdown();
          }
        });
      });

      const createForm = document.getElementById('createForm');
      if (createForm) {
        createForm.addEventListener('submit', (e) => {
          e.preventDefault();
          this.createSnippet();
        });
      }

      const newFolderBtn = document.getElementById('newFolderBtn');
      if (newFolderBtn) {
        newFolderBtn.addEventListener('click', (e) => {
          e.preventDefault();
          this.createNewFolder();
        });
      }

      const searchInput = document.getElementById('searchInput');
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          this.filterSnippets(e.target.value);
        });
      }

      const settingsBtn = document.getElementById('settingsBtn');
      if (settingsBtn) {
        settingsBtn.addEventListener('click', () => {
          const btns = document.querySelectorAll('.tab-btn');
          if (btns[3]) btns[3].click();
        });
      }

      const exportBtn = document.getElementById('exportBtn');
      if (exportBtn) {
        exportBtn.addEventListener('click', () => {
          this.exportTemplates();
        });
      }

      const importBtn = document.getElementById('importBtn');
      if (importBtn) {
        importBtn.addEventListener('click', () => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = '.json';
          input.addEventListener('change', (e) => this.importTemplates(e));
          input.click();
        });
      }

      const clearAllBtn = document.getElementById('clearAllBtn');
      if (clearAllBtn) {
        clearAllBtn.addEventListener('click', () => {
          if (confirm('Are you sure? This will delete ALL templates permanently!')) {
            this.snippets = [];
            this.saveSnippets();
            this.renderSnippets();
            this.renderFavorites();
          }
        });
      }

      document.querySelectorAll('input[name="triggerType"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
          this.settings.triggerType = e.target.value;
          this.saveSettings();
        });
      });

      const modal = document.getElementById('editModal');
      if (modal) {
        const closeBtn = modal.querySelector('.close-btn');
        const cancelBtn = document.getElementById('cancelBtn');
        const deleteBtn = document.getElementById('deleteBtn');
        const editForm = document.getElementById('editForm');

        if (closeBtn) closeBtn.addEventListener('click', () => this.closeModal());
        if (cancelBtn) cancelBtn.addEventListener('click', () => this.closeModal());
        if (deleteBtn) deleteBtn.addEventListener('click', () => this.deleteSnippet());
        if (editForm) editForm.addEventListener('submit', (e) => {
          e.preventDefault();
          this.updateSnippet();
        });
      }
    } catch (e) {
      console.error('attachEventListeners error', e);
    }
  }

  createSnippet() {
    const name = document.getElementById('snippetName').value.trim();
    const text = document.getElementById('snippetText').value.trim();
    const category = document.getElementById('snippetCategory').value;
    const folder = document.getElementById('snippetFolder').value || 'default';
    const isFavorite = document.getElementById('snippetFavorite').checked;

    if (!name || !text) return;

    // Check for duplicate shortcut
    const isDuplicate = this.snippets.some(s => 
      s.name.trim().toLowerCase() === name.toLowerCase()
    );
    if (isDuplicate) {
      alert('⚠️ এই Shortcut ব্যবহৃত হয়েছে। অন্য একটি Shortcut ব্যবহার করুন।');
      return;
    }

    const snippet = {
      id: Date.now().toString(),
      name,
      text,
      category,
      folder,
      isFavorite,
      createdAt: new Date().toISOString(),
      usageCount: 0
    };

    this.snippets.push(snippet);
    this.saveSnippets();
    
    document.getElementById('createForm').reset();
    document.querySelectorAll('.tab-btn')[0].click();
    this.renderSnippets();
    this.renderFavorites();
  }

  openEditModal(id) {
    const snippet = this.snippets.find(s => s.id === id);
    if (!snippet) return;

    this.currentEditId = id;
    const editName = document.getElementById('editName');
    const editText = document.getElementById('editText');
    
    if (editName) editName.value = snippet.name;
    if (editText) editText.value = snippet.text;
    
    const modal = document.getElementById('editModal');
    if (modal) modal.classList.remove('hidden');
  }

  closeModal() {
    const modal = document.getElementById('editModal');
    modal.classList.add('hidden');
    this.currentEditId = null;
  }

  updateSnippet() {
    if (!this.currentEditId) return;

    const index = this.snippets.findIndex(s => s.id === this.currentEditId);
    if (index === -1) return;

    const editName = document.getElementById('editName');
    const editText = document.getElementById('editText');
    
    if (editName) this.snippets[index].name = editName.value.trim();
    if (editText) this.snippets[index].text = editText.value.trim();

    this.saveSnippets();
    this.renderSnippets();
    this.renderFavorites();
    this.updateStats();
    this.closeModal();
  }

  deleteSnippet() {
    if (!this.currentEditId) return;
    if (confirm('Delete this snippet?')) {
      this.snippets = this.snippets.filter(s => s.id !== this.currentEditId);
      this.saveSnippets();
      this.renderSnippets();
      this.renderFavorites();
      this.updateStats();
      this.closeModal();
    }
  }

  toggleFavorite(id) {
    const snippet = this.snippets.find(s => s.id === id);
    if (snippet) {
      snippet.isFavorite = !snippet.isFavorite;
      this.saveSnippets();
      this.renderSnippets();
      this.renderFavorites();
    }
  }

  filterSnippets(query) {
    const items = document.querySelectorAll('#snippets-tab .snippet-item');
    const lowerQuery = query.toLowerCase();

    items.forEach(item => {
      const name = item.querySelector('.snippet-name').textContent.toLowerCase();
      const preview = item.querySelector('.snippet-preview').textContent.toLowerCase();
      
      if (name.includes(lowerQuery) || preview.includes(lowerQuery)) {
        item.style.display = '';
      } else {
        item.style.display = 'none';
      }
    });
  }

  renderSnippets() {
    const listContainer = document.getElementById('snippetsList');
    
    // Check if demo mode active
    let displaySnippets = this.snippets;
    if (!this.isActivated) {
      // Demo mode: only show first 2 snippets
      const demoStarted = localStorage.getItem('demoStartedAt');
      if (demoStarted) {
        // In demo mode - limit to 2 snippets
        displaySnippets = this.snippets.slice(0, 2);
      }
    }
    
    if (displaySnippets.length === 0) {
      listContainer.innerHTML = '<div class="empty-state"><p>No snippets yet. Create one to get started!</p></div>';
      return;
    }

    // Group snippets by folder
    const grouped = {};
    displaySnippets.forEach(snippet => {
      const folder = snippet.folder || 'default';
      if (!grouped[folder]) grouped[folder] = [];
      grouped[folder].push(snippet);
    });

    // Render grouped snippets
    let html = '';
    Object.keys(grouped).sort().forEach(folder => {
      html += `<div class="folder-group"><div class="folder-header">📁 ${folder}</div>`;
      html += grouped[folder].map(snippet => `
        <div class="snippet-item" data-category="${snippet.category}" data-snippet-id="${snippet.id}">
          <div class="snippet-info">
            <div style="display: flex; gap: 8px; align-items: center;">
              <div class="snippet-name">${this.escapeHtml(snippet.name)}</div>
              <span style="font-size: 11px; color: #999; background: #f0f0f0; padding: 2px 6px; border-radius: 3px;">${snippet.category || 'General'}</span>
            </div>
            <div class="snippet-preview">${this.escapeHtml(snippet.text)}</div>
          </div>
          <div class="snippet-actions">
            <button class="btn-icon favorite-btn" data-id="${snippet.id}" title="${snippet.isFavorite ? 'Unstar' : 'Star'}">${snippet.isFavorite ? '⭐' : '☆'}</button>
            <button class="btn-icon edit-btn" data-id="${snippet.id}" title="Edit">✏️</button>
            <button class="btn-icon copy-btn" title="Copy">📋</button>
            <button class="btn-icon delete-btn" data-id="${snippet.id}" title="Delete">🗑️</button>
          </div>
        </div>
      `).join('');
      html += '</div>';
    });
    
    listContainer.innerHTML = html;
    this.attachSnippetButtons();
  }

  renderFavorites() {
    const listContainer = document.getElementById('favoritesList');
    const favorites = this.snippets.filter(s => s.isFavorite);
    
    if (favorites.length === 0) {
      listContainer.innerHTML = '<div class="empty-state"><p>No favorite templates yet. Star your most used templates!</p></div>';
      return;
    }

    // Build DOM nodes to avoid inline event handlers (CSP-friendly)
    listContainer.innerHTML = '';
    favorites.forEach(snippet => {
      const item = document.createElement('div');
      item.className = 'snippet-item';

      const info = document.createElement('div');
      info.className = 'snippet-info';

      const name = document.createElement('div');
      name.className = 'snippet-name';
      name.innerHTML = this.escapeHtml(snippet.name);

      const preview = document.createElement('div');
      preview.className = 'snippet-preview';
      preview.innerHTML = this.escapeHtml(snippet.text);

      info.appendChild(name);
      info.appendChild(preview);

      const actions = document.createElement('div');
      actions.className = 'snippet-actions';

      const starBtn = document.createElement('button');
      starBtn.className = 'btn-icon';
      starBtn.title = 'Unstar';
      starBtn.textContent = '⭐';
      starBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.toggleFavorite(snippet.id);
      });

      const copyBtn = document.createElement('button');
      copyBtn.className = 'btn-icon';
      copyBtn.title = 'Copy';
      copyBtn.textContent = '📋';
      copyBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.copyToClipboard(snippet.text);
      });

      actions.appendChild(starBtn);
      actions.appendChild(copyBtn);

      item.appendChild(info);
      item.appendChild(actions);

      listContainer.appendChild(item);
    });
  }

  updateStats() {
    const total = this.snippets.length;
    const favorites = this.snippets.filter(s => s.isFavorite).length;
    if (document.getElementById('totalStats')) {
      document.getElementById('totalStats').textContent = total;
    }
    if (document.getElementById('favoritesStats')) {
      document.getElementById('favoritesStats').textContent = favorites;
    }
  }

  exportTemplates() {
    const dataStr = JSON.stringify(this.snippets, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fast-paste-templates-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  importTemplates(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result);
        if (Array.isArray(importedData)) {
          const existingNames = new Set(this.snippets.map(s => s.name));
          const newSnippets = importedData.filter(s => !existingNames.has(s.name));
          
          this.snippets.push(...newSnippets);
          this.saveSnippets();
          this.renderSnippets();
          this.renderFavorites();
          alert(`✅ Imported ${newSnippets.length} new templates!`);
        }
      } catch (err) {
        alert('❌ Error importing file. Make sure it\'s a valid JSON file.');
      }
    };
    reader.readAsText(file);
  }

  copyToClipboard(text) {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = text;
    const unescaped = textarea.value;
    
    navigator.clipboard.writeText(unescaped).then(() => {
      alert('Copied to clipboard!');
    });
  }

  openSettings() {
    alert('Settings coming soon!');
  }

  attachSnippetButtons() {
    // Attach event listeners to dynamically created buttons
    const snippetsList = document.getElementById('snippetsList');
    if (!snippetsList) return;

    // Favorite buttons
    snippetsList.querySelectorAll('.favorite-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const id = btn.getAttribute('data-id');
        this.toggleFavorite(id);
      });
    });

    // Edit buttons
    snippetsList.querySelectorAll('.edit-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const id = btn.getAttribute('data-id');
        this.openEditModal(id);
      });
    });

    // Copy buttons
    snippetsList.querySelectorAll('.copy-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const item = btn.closest('.snippet-item');
        const preview = item.querySelector('.snippet-preview');
        if (preview) {
          this.copyToClipboard(preview.textContent);
        }
      });
    });

    // Delete buttons
    snippetsList.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const id = btn.getAttribute('data-id');
        if (confirm('Delete this snippet?')) {
          this.deleteSnippetById(id);
        }
      });
    });
  }

  deleteSnippetById(id) {
    this.snippets = this.snippets.filter(s => s.id !== id);
    this.saveSnippets();
    this.renderSnippets();
    this.renderFavorites();
    this.updateStats();
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  async startDemo() {
    try {
      const deviceId = activationManager && typeof activationManager.getDeviceId === 'function'
        ? activationManager.getDeviceId()
        : ('device-' + navigator.userAgent.substring(0, 50).replace(/\s+/g, '-'));

      // Check local (profile) demo flag
      const local = await new Promise(res => chrome.storage.local.get(['demoStartedAt'], res));
      if (local && local.demoStartedAt) {
        alert('ডেমো ইতিমধ্যে চালানো হয়েছে এই প্রোফাইলে (Demo already used on this profile)');
        return;
      }

      // Check sync-level devices list to prevent demo re-use across profiles on same signed-in account
      const sync = await new Promise(res => chrome.storage.sync.get(['demoDevices'], res));
      const demoDevices = (sync && sync.demoDevices) || [];
      if (demoDevices.includes(deviceId)) {
        alert('এই কম্পিউটারে বা ব্রাউজারে ডেমো ইতিমধ্যেই চালানো হয়েছে (Demo already used on this device/browser)');
        return;
      }

      // Mark demo as used for this profile (local) and add deviceId to sync list
      const now = Date.now();
      await new Promise(res => chrome.storage.local.set({ demoStartedAt: now }, res));

      demoDevices.push(deviceId);
      await new Promise(res => chrome.storage.sync.set({ demoDevices }, res));

      // Send message to background to start demo
      try {
        chrome.runtime.sendMessage({ action: 'startDemo' }).catch(() => {});
      } catch (e) {}

      // Reload popup to show main app
      setTimeout(() => {
        location.reload();
      }, 1000);
    } catch (e) {
      console.error('startDemo error', e);
    }
  }

  updateFolderDropdown() {
    const folderSelect = document.getElementById('snippetFolder');
    if (!folderSelect) return;
    
    // Keep existing options and add any new folders
    const currentOptions = Array.from(folderSelect.options).map(o => o.value);
    
    this.folders.forEach(folder => {
      if (!currentOptions.includes(folder)) {
        const option = document.createElement('option');
        option.value = folder;
        option.textContent = folder;
        folderSelect.appendChild(option);
      }
    });
  }

  createNewFolder() {
    const folderName = prompt('নতুন ফোল্ডার এর নাম লিখুন / Enter folder name:').trim();
    if (!folderName || folderName.toLowerCase() === 'default') {
      alert('এই নাম ব্যবহার করা যাবে না / This name is not allowed');
      return;
    }
    
    if (this.folders.includes(folderName)) {
      alert('এই ফোল্ডার ইতিমধ্যে আছে / Folder already exists');
      return;
    }
    
    this.folders.push(folderName);
    this.saveSnippets(); // This will save folders too
    this.updateFolderDropdown();
    
    // Set the new folder as selected
    document.getElementById('snippetFolder').value = folderName;
  }
}

const manager = new SnippetManager();

// Ensure global error handler doesn't break popup
window.addEventListener('error', (e) => {
  console.error('Popup global error:', e && e.error ? e.error.stack || e.error : e);
});

window.addEventListener('unhandledrejection', (e) => {
  console.error('Popup unhandled rejection:', e && e.reason ? e.reason.stack || e.reason : e);
});

