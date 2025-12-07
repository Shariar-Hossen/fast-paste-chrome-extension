
(function() {
  try {
    const partInput = document.getElementById('part');
    const totalInput = document.getElementById('total');
    const resultDisplay = document.getElementById('result');
    const copyBtn = document.getElementById('copyBtn');
    const clearBtn = document.getElementById('clearBtn');
    const statusEl = document.getElementById('status');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    const fpSubtabs = document.querySelectorAll('.fp-subtab');
    const fpSubtabContents = document.querySelectorAll('.fp-subtab-content');

    if (!partInput || !totalInput || !resultDisplay) {
      console.error('Calculator elements not found');
      return;
    }

    let autoClearTimeout = null;
    let countdownInterval = null;
    let allSnippets = [];
    let editingId = null;

    
    function escapeHtml(str) {
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    

    
    function calculate() {
      try {
        const part = parseFloat(partInput.value) || 0;
        const total = parseFloat(totalInput.value) || 0;
        const res = total === 0 ? 0 : (part / total);
        resultDisplay.textContent = res.toFixed(4);
      } catch (e) {
        console.error('Calculate error:', e);
      }
    }

    
    function copyResult() {
      try {
        const text = resultDisplay.textContent;
        navigator.clipboard.writeText(text).then(() => {
          
          let countdown = 10;
          if (statusEl) statusEl.textContent = `✓ কপি হয়েছে! ${countdown} সেকেন্ড পর মুছে যাবে`;

          
          if (countdownInterval) {
            clearInterval(countdownInterval);
            countdownInterval = null;
          }
          countdownInterval = setInterval(() => {
            countdown--;
            if (statusEl && countdown >= 0) {
              statusEl.textContent = `✓ কপি হয়েছে! ${countdown} সেকেন্ড পর মুছে যাবে`;
            }
            if (countdown < 0) {
              clearInterval(countdownInterval);
              countdownInterval = null;
            }
          }, 1000);

          
          if (copyBtn) {
            copyBtn.classList.remove('animate-copy');
            copyBtn.style.setProperty('--copy-duration', '4s');
            
            void copyBtn.offsetWidth;
            copyBtn.classList.add('animate-copy');
            
          }

          
          if (clearBtn) {
            clearBtn.classList.remove('animate-clear');
            clearBtn.style.setProperty('--clear-duration', `${10}s`);
            
            void clearBtn.offsetWidth;
            clearBtn.classList.add('animate-clear');
          }

          if (autoClearTimeout) clearTimeout(autoClearTimeout);

          autoClearTimeout = setTimeout(() => {
            partInput.value = '';
            totalInput.value = '';
            resultDisplay.textContent = '0.0000';
            if (statusEl) statusEl.textContent = 'ইনপুট দিলেই ফলাফল দেখাবে';
            if (clearBtn) {
              clearBtn.classList.remove('animate-clear');
              clearBtn.style.removeProperty('--clear-duration');
            }
            if (copyBtn) {
              copyBtn.classList.remove('animate-copy');
              copyBtn.style.removeProperty('--copy-duration');
            }
            if (countdownInterval) {
              clearInterval(countdownInterval);
              countdownInterval = null;
            }
            autoClearTimeout = null;
          }, 10000);
        }).catch(e => console.error('Clipboard error:', e));
      } catch (e) {
        console.error('Copy error:', e);
      }
    }

    
    function clearNow() {
      try {
        partInput.value = '';
        totalInput.value = '';
        resultDisplay.textContent = '0.0000';
        if (statusEl) statusEl.textContent = 'ইনপুট দিলেই ফলাফল দেখাবে';
        if (autoClearTimeout) {
          clearTimeout(autoClearTimeout);
          autoClearTimeout = null;
        }
        
        if (clearBtn) {
          clearBtn.classList.remove('animate-clear');
          clearBtn.style.removeProperty('--clear-duration');
        }
        if (copyBtn) {
          copyBtn.classList.remove('animate-copy');
          copyBtn.style.removeProperty('--copy-duration');
        }
        if (countdownInterval) {
          clearInterval(countdownInterval);
          countdownInterval = null;
        }
      } catch (e) {
        console.error('Clear error:', e);
      }
    }

    

    
    function loadSnippets() {
      try {
        chrome.storage.sync.get(['snippets'], (data) => {
          allSnippets = data.snippets || [];
          renderSnippets();
          renderFavorites();
            broadcastSnippets();
        });
      } catch (e) {
        console.error('Load snippets error:', e);
      }
    }

    function renderSnippets() {
      try {
        const snippetsList = document.getElementById('snippetsList');
        if (!snippetsList) return;

        if (allSnippets.length === 0) {
          snippetsList.innerHTML = '<p style="text-align: center; color: #999; font-size: 12px;">কোনো template নেই</p>';
        } else {
          
          const sorted = allSnippets.slice().sort((a, b) => {
            const an = (a.name || '').toLowerCase();
            const bn = (b.name || '').toLowerCase();
            return an.localeCompare(bn);
          });

          snippetsList.innerHTML = sorted.map((s, idx) => `
            <div class="snippet-item" data-id="${escapeHtml(s.id)}">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <div style="display:flex; align-items:center; gap:8px;">
                  <div class="snippet-serial" style="font-weight:600; color:#666; min-width:24px; text-align:right;">${idx + 1}.</div>
                  <div class="snippet-name">${escapeHtml(s.name)}</div>
                </div>
                <div style="display: flex; gap: 4px;">
                  <button class="snippet-action copy-btn" data-id="${escapeHtml(s.id)}" title="Copy">📋</button>
                  <button class="snippet-action edit-btn" data-id="${escapeHtml(s.id)}" title="Edit">✏️</button>
                  <button class="snippet-action favorite-btn" data-id="${escapeHtml(s.id)}" title="Favorite" style="color: ${s.isFavorite ? '#ffc107' : '#ccc'};">⭐</button>
                  <button class="snippet-action delete-btn" data-id="${escapeHtml(s.id)}" title="Delete">🗑️</button>
                </div>
              </div>
              <div class="snippet-text">${escapeHtml(s.text.substring(0, 60))}${s.text.length > 60 ? '...' : ''}</div>
              <div style="font-size: 11px; color: #999; margin-top:6px;">Uses: ${s.usageCount || 0}</div>
            </div>
          `).join('');

          attachSnippetEventListeners();
        }
      } catch (e) {
        console.error('Render snippets error:', e);
      }
    }

    function renderFavorites() {
      try {
        const favoritesList = document.getElementById('favoritesList');
        if (!favoritesList) return;

        
        const favorites = allSnippets.filter(s => s.isFavorite).slice().sort((a, b) => {
          const an = (a.name || '').toLowerCase();
          const bn = (b.name || '').toLowerCase();
          return an.localeCompare(bn);
        });

        if (favorites.length === 0) {
          favoritesList.innerHTML = '<p style="text-align: center; color: #999; font-size: 12px;">কোনো favorite template নেই</p>';
        } else {
          favoritesList.innerHTML = favorites.map((s, idx) => `
            <div class="snippet-item" data-id="${escapeHtml(s.id)}">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                <div style="display:flex; align-items:center; gap:8px;">
                  <div class="snippet-serial" style="font-weight:600; color:#666; min-width:24px; text-align:right;">${idx + 1}.</div>
                  <div class="snippet-name">${escapeHtml(s.name)}</div>
                </div>
                <div style="display: flex; gap: 4px;">
                  <button class="snippet-action copy-btn" data-id="${escapeHtml(s.id)}" title="Copy">📋</button>
                  <button class="snippet-action edit-btn" data-id="${escapeHtml(s.id)}" title="Edit">✏️</button>
                  <button class="snippet-action favorite-btn" data-id="${escapeHtml(s.id)}" title="Favorite" style="color: ${s.isFavorite ? '#ffc107' : '#ccc'};">⭐</button>
                  <button class="snippet-action delete-btn" data-id="${escapeHtml(s.id)}" title="Delete">🗑️</button>
                </div>
              </div>
              <div class="snippet-text">${escapeHtml(s.text.substring(0, 60))}${s.text.length > 60 ? '...' : ''}</div>
              <div style="font-size: 11px; color: #999; margin-top:6px;">Uses: ${s.usageCount || 0}</div>
            </div>
          `).join('');

          attachSnippetEventListeners();
        }
      } catch (e) {
        console.error('Render favorites error:', e);
      }
    }

    function attachSnippetEventListeners() {
      try {
        document.querySelectorAll('.copy-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = btn.dataset.id;
            const snippet = allSnippets.find(s => s.id === id);
            if (snippet) {
              
              navigator.clipboard.writeText(snippet.text).then(() => {
                snippet.usageCount = (snippet.usageCount || 0) + 1;
                
                if (snippet.usageCount >= 10 && snippet.usageCount <= 50) {
                  snippet.isFavorite = true;
                }
                chrome.storage.sync.set({ snippets: allSnippets }, () => {
                  renderSnippets();
                  renderFavorites();
                    broadcastSnippets();
                });

                if (statusEl) statusEl.textContent = '✓ Template কপি হয়েছে!';
                setTimeout(() => {
                  if (statusEl) statusEl.textContent = 'ইনপুট দিলেই ফলাফল দেখাবে';
                }, 2000);
              });
            }
          });
        });

        document.querySelectorAll('.favorite-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleFavorite(btn.dataset.id);
          });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteSnippet(btn.dataset.id);
          });
        });

        
        document.querySelectorAll('.edit-btn').forEach(btn => {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const id = btn.dataset.id;
            const snippet = allSnippets.find(s => s.id === id);
            if (snippet) {
              
              const nameInput = document.getElementById('snippetName');
              const textInput = document.getElementById('snippetText');
              const saveBtn = document.getElementById('createSaveBtn');
              if (nameInput && textInput && saveBtn) {
                nameInput.value = snippet.name;
                textInput.value = snippet.text;
                editingId = id;
                saveBtn.textContent = 'Update Template';
                
                switchFpSubtab('create');
              }
            }
          });
        });
      } catch (e) {
        console.error('Attach event listeners error:', e);
      }
    }

    
    
    function broadcastSnippets() {
      try {
        
        chrome.storage.sync.get('snippets', (data) => {
          const latestSnippets = data.snippets || [];
          chrome.tabs.query({}, (tabs) => {
            tabs.forEach(tab => {
              try {
                chrome.tabs.sendMessage(tab.id, { action: 'updateSnippets', snippets: latestSnippets }, (resp) => {
                  if (chrome.runtime.lastError) {
                    
                  }
                });
              } catch (e) {  }
            });
          });
        });
      } catch (e) {
        console.error('broadcastSnippets error', e);
      }
    }

    function toggleFavorite(snippetId) {
      try {
        const snippet = allSnippets.find(s => s.id === snippetId);
        if (snippet) {
          snippet.isFavorite = !snippet.isFavorite;
          chrome.storage.sync.set({ snippets: allSnippets }, () => {
            loadSnippets();
            broadcastSnippets();
          });
        }
      } catch (e) {
        console.error('Toggle favorite error:', e);
      }
    }

    function deleteSnippet(snippetId) {
      try {
        if (confirm('এই template ডিলিট করবেন?')) {
          allSnippets = allSnippets.filter(s => s.id !== snippetId);
          
          chrome.storage.sync.set({ snippets: allSnippets }, () => {
            loadSnippets();
            broadcastSnippets();
            if (statusEl) statusEl.textContent = '✓ Template ডিলিট হয়েছে!';
            setTimeout(() => {
              if (statusEl) statusEl.textContent = 'ইনপুট দিলেই ফলাফল দেখাবে';
            }, 2000);
          });
        }
      } catch (e) {
        console.error('Delete snippet error:', e);
      }
    }

    
    function isDuplicateShortcut(shortcutName, excludeId = null) {
      return allSnippets.some(s => 
        s.name.trim().toLowerCase() === shortcutName.toLowerCase() && 
        s.id !== excludeId
      );
    }

    
    function saveNewSnippet(e) {
      try {
        e.preventDefault();
        const nameEl = document.getElementById('snippetName');
        const textEl = document.getElementById('snippetText');
        if (!nameEl || !textEl) return;
        const name = nameEl.value.trim();
        const text = textEl.value.trim();

        if (!name || !text) {
          alert('Shortcut এবং Text উভয়ই প্রয়োজন!');
          return;
        }

        
        if (isDuplicateShortcut(name, editingId)) {
          alert('⚠️ এই Shortcut ব্যবহৃত হয়েছে। অন্য একটি Shortcut ব্যবহার করুন।');
          return;
        }

        if (editingId) {
          
          const idx = allSnippets.findIndex(s => s.id === editingId);
          if (idx !== -1) {
            allSnippets[idx].name = name;
            allSnippets[idx].text = text;
            allSnippets[idx].updatedAt = new Date().toISOString();
          }
          chrome.storage.sync.set({ snippets: allSnippets }, () => {
            document.getElementById('createForm').reset();
            editingId = null;
            const saveBtn = document.getElementById('createSaveBtn');
            if (saveBtn) saveBtn.textContent = 'Save Template';
            switchFpSubtab('templates');
            loadSnippets();
              broadcastSnippets();
            if (statusEl) statusEl.textContent = '✓ Template update হয়েছে!';
            setTimeout(() => { if (statusEl) statusEl.textContent = 'ইনপুট দিলেই ফলাফল দেখাবে'; }, 2000);
          });
        } else {
          const newSnippet = {
            id: Date.now().toString(),
            name,
            text,
            isFavorite: false,
            usageCount: 0,
            createdAt: new Date().toISOString()
          };
          allSnippets.push(newSnippet);
          chrome.storage.sync.set({ snippets: allSnippets }, () => {
            document.getElementById('createForm').reset();
            switchFpSubtab('templates');
            loadSnippets();
              broadcastSnippets();
            if (statusEl) statusEl.textContent = '✓ নতুন template যোগ করা হয়েছে!';
            setTimeout(() => { if (statusEl) statusEl.textContent = 'ইনপুট দিলেই ফলাফল দেখাবে'; }, 2000);
          });
        }
      } catch (e) {
        console.error('Save snippet error:', e);
      }
    }

    

    
    function switchTab(tabName) {
      try {
        tabBtns.forEach(btn => btn.classList.remove('active'));
        tabPanes.forEach(pane => pane.classList.remove('active'));

        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(`${tabName}-tab`).classList.add('active');

        if (tabName === 'fast-paste') {
          loadSnippets();
        }
      } catch (e) {
        console.error('Tab switch error:', e);
      }
    }

    
    function switchFpSubtab(subtabName) {
      try {
        fpSubtabs.forEach(btn => btn.classList.remove('active'));
        fpSubtabContents.forEach(content => content.style.display = 'none');

        document.querySelector(`[data-subtab="${subtabName}"]`).classList.add('active');
        document.getElementById(`${subtabName}-subtab`).style.display = 'block';
      } catch (e) {
        console.error('FP subtab switch error:', e);
      }
    }

    

    
    partInput.addEventListener('input', calculate);
    totalInput.addEventListener('input', calculate);
    if (copyBtn) copyBtn.addEventListener('click', copyResult);
    if (clearBtn) clearBtn.addEventListener('click', clearNow);

    
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        switchTab(btn.dataset.tab);
      });
    });

    
    fpSubtabs.forEach(btn => {
      btn.addEventListener('click', () => {
        switchFpSubtab(btn.dataset.subtab);
      });
    });

    
    const createForm = document.getElementById('createForm');
    if (createForm) {
      createForm.addEventListener('submit', saveNewSnippet);
    }

    
    const searchInput = document.getElementById('searchInput');
    const searchToggleBtn = document.getElementById('searchToggleBtn');
    const searchBoxContainer = document.getElementById('searchBoxContainer');

    
    if (searchToggleBtn) {
      searchToggleBtn.addEventListener('click', () => {
        if (searchBoxContainer) {
          const isHidden = searchBoxContainer.style.display === 'none';
          searchBoxContainer.style.display = isHidden ? 'block' : 'none';
          if (isHidden && searchInput) {
            searchInput.focus();
          }
        }
      });
    }

    
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const snippetItems = document.querySelectorAll('.snippet-item');
        snippetItems.forEach(item => {
          const name = item.querySelector('.snippet-name').textContent.toLowerCase();
          const text = item.querySelector('.snippet-text').textContent.toLowerCase();
          item.style.display = (name.includes(query) || text.includes(query)) ? 'block' : 'none';
        });
      });
    }

    
    try {
      const activationOverlay = document.getElementById('activationOverlay');
      const overlayCodeInput = document.getElementById('overlayActivationCode');
      const overlayActivateBtn = document.getElementById('overlayActivateBtn');
      const overlayDemoBtn = document.getElementById('overlayDemoBtn');
      const overlayCloseBtn = document.getElementById('overlayCloseBtn');

      async function showOverlayIfNeeded() {
        try {
          if (typeof activationManager !== 'undefined' && activationManager) {
            await activationManager.checkActivation();
            if (!activationManager.isActivated) {
              if (activationOverlay) activationOverlay.classList.add('show');
            } else {
              if (activationOverlay) activationOverlay.classList.remove('show');
            }
          }
        } catch (e) {
          console.error('showOverlayIfNeeded error', e);
        }
      }

      if (overlayActivateBtn) {
        overlayActivateBtn.addEventListener('click', async (e) => {
          try {
            const code = overlayCodeInput ? overlayCodeInput.value.trim() : '';
            if (!code) {
              alert('এক্টিভেশন কোড লিখুন');
              return;
            }
            const result = await activationManager.activateWithCode(code);
            if (result && result.success) {
              alert(result.message || 'Activation successful');
              if (activationOverlay) activationOverlay.classList.remove('show');
              setTimeout(() => location.reload(), 800);
            } else {
              alert(result && result.message ? result.message : 'Activation failed');
            }
          } catch (err) {
            console.error('overlay activate error', err);
            alert('Activation error');
          }
        });
      }

      if (overlayDemoBtn) {
        overlayDemoBtn.addEventListener('click', async () => {
          try {
            const deviceId = activationManager && typeof activationManager.getDeviceId === 'function'
              ? activationManager.getDeviceId()
              : ('device-' + navigator.userAgent.substring(0, 50).replace(/\s+/g, '-'));

            const local = await new Promise(res => chrome.storage.local.get(['demoStartedAt'], res));
            if (local && local.demoStartedAt) {
              alert('ডেমো ইতিমধ্যে চালানো হয়েছে এই প্রোফাইলে');
              return;
            }

            const sync = await new Promise(res => chrome.storage.sync.get(['demoDevices'], res));
            const demoDevices = (sync && sync.demoDevices) || [];
            if (demoDevices.includes(deviceId)) {
              alert('এই কম্পিউটারে ডেমো ইতিমধ্যে চালানো হয়েছে');
              return;
            }

            
            const now = Date.now();
            await new Promise(res => chrome.storage.local.set({ demoStartedAt: now }, res));
            demoDevices.push(deviceId);
            await new Promise(res => chrome.storage.sync.set({ demoDevices }, res));

            try { chrome.runtime.sendMessage({ action: 'startDemo' }).catch(() => {}); } catch (e) {}
            if (activationOverlay) activationOverlay.classList.remove('show');
            setTimeout(() => location.reload(), 800);
          } catch (e) {
            console.error('overlay demo error', e);
            alert('Could not start demo');
          }
        });
      }

      if (overlayCloseBtn) {
        overlayCloseBtn.addEventListener('click', () => {
          if (activationOverlay) activationOverlay.classList.remove('show');
        });
      }

      
      setTimeout(showOverlayIfNeeded, 150);
      
      try {
        chrome.storage.onChanged.addListener((changes, areaName) => {
          try {
            if (areaName === 'sync' && changes.snippets) {
              allSnippets = changes.snippets.newValue || [];
              renderSnippets();
              renderFavorites();
              broadcastSnippets();
            }
          } catch (e) {
            console.error('calculator storage.onChanged handler error', e);
          }
        });
      } catch (e) {
        console.error('Failed to attach storage.onChanged in calculator-simple', e);
      }
    } catch (e) {
      console.error('activation overlay handlers error', e);
    }

    

    console.log('Calculator and Fast Paste initialized successfully');
  } catch (e) {
    console.error('Init error:', e);
  }
})();


