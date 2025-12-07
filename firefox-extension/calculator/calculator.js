class CalculatorApp {
    constructor() {
        this.isActivated = false;
        this.part = 0;
        this.total = 0;
        this.result = 0;
        this.soundOn = true;
        this.lastInputTime = null;
        this.autoCloseInterval = 10000;
        
        try {
            this.initElements();
            this.loadLanguage().then(() => {
                this.initActivation().then(() => {
                    this.setupEventListeners();
                    this.setupAutoCalculate();
                    this.loadSettings();
                    
                    try { this.attachStorageListener(); } catch (e) {}
                }).catch(e => console.error('initActivation error', e));
            }).catch(e => console.error('loadLanguage error', e));
        } catch (e) {
            console.error('CalculatorApp constructor error', e);
        }
    }

    async initActivation() {
        try {
            if (typeof activationManager !== 'undefined') {
                await activationManager.checkActivation();
                this.isActivated = !!activationManager.isActivated;
            } else {
                const data = await new Promise(res => chrome.storage.sync.get('activation', res));
                this.isActivated = !!(data.activation && data.activation.activated);
            }
        } catch (e) {
            this.isActivated = false;
        }

        const overlay = document.getElementById('activationOverlay');
        if (overlay) {
            const demo = await new Promise(res => chrome.storage.local.get(['demoStartedAt'], res));
            const start = demo.demoStartedAt || 0;
            const now = Date.now();
            const twoDays = 48 * 60 * 60 * 1000;
            const demoActive = start && (now - start) < twoDays;

            
            
            const permitted = this.isActivated || demoActive;

            
            if (permitted) {
                overlay.classList.remove('show');
                this.renderDemoSnippets();
                this.setInputsEnabled(true);
            } else {
                overlay.classList.add('show');
                this.setInputsEnabled(false);
                const openBtn = document.getElementById('openActivationBtn');
                if (openBtn) openBtn.addEventListener('click', () => window.parent.postMessage({ action: 'openActivation' }, '*'));
                const demoBtn = document.getElementById('closeOverlayBtn');
                if (demoBtn) demoBtn.addEventListener('click', () => this.startDemo());
            }
        }

        try {
            const closed = await new Promise(res => chrome.storage.local.get('calculatorClosed', res));
            if (closed.calculatorClosed) {
                const container = document.getElementById('calcContainer');
                if (container) container.style.display = 'none';
            }
        } catch (e) {}

        const closeBtn = document.getElementById('closeBtn');
        if (closeBtn) closeBtn.addEventListener('click', () => this.closeCalculator());

        
        if (window.addEventListener) {
            window.addEventListener('blur', () => {
                setTimeout(() => {
                    if (window.focus) window.focus();
                }, 50);
            });
        }
    }

        
        setInputsEnabled(enabled) {
            try {
                if (this.partInput) this.partInput.disabled = !enabled;
                if (this.totalInput) this.totalInput.disabled = !enabled;
                if (this.copyBtn) this.copyBtn.disabled = !enabled;
                if (this.clearBtn) this.clearBtn.disabled = !enabled;
                if (this.soundBtn) this.soundBtn.disabled = !enabled;
                const status = document.getElementById('status');
                if (status) status.textContent = enabled ? 'ইনপুট দিলেই ফলাফল দেখাবে' : 'এক্টিভেশন প্রয়োজন (ডেমো চালান বা এক্টিভেট করুন)';
            } catch (e) {}
        }

    async startDemo() {
        const now = Date.now();
        try {
            await new Promise(res => chrome.storage.local.set({ demoStartedAt: now }, res));
        } catch (e) {}

        const overlay = document.getElementById('activationOverlay');
        if (overlay) overlay.classList.remove('show');
        
        this.renderDemoSnippets();

        try {
            chrome.runtime.sendMessage({ action: 'startDemo' }).catch(() => {});
        } catch (e) {}
    }

    translations() {
        return {
            bn: {
                title: '📐 জমি ক্যালকুলেটর',
                subtitle: 'অংশ = অংশের জমি ÷ মোট জমি',
                khatianLabel: 'খতিয়ন নাম্বার (ঐচ্ছিক):',
                partLabel: 'অংশ অনুযায়ী জমির পরিমান:',
                totalLabel: 'দাগে মোট জমির পরিমান:',
                resultLabel: 'ফলাফল (অংশ)',
                overlayTitle: '🔐 এক্টিভেশন প্রয়োজন',
                overlayDesc: 'এই ফিচারটি ব্যবহার করতে Fast Paste এক্টিভ করুন। ডেমো হিসাবে ২টি স্নিপেট ব্যবহার করা যাবে।',
                activate: 'এক্টিভেট করুন',
                demo: 'ডেমো চালান'
            },
            en: {
                title: '📐 Land-Share Calculator',
                subtitle: 'Share = Part Land ÷ Total Land',
                khatianLabel: 'Khatian Number (Optional):',
                partLabel: 'Part Land Amount:',
                totalLabel: 'Total Land Amount:',
                resultLabel: 'Result (Share)',
                overlayTitle: '🔐 Activation Required',
                overlayDesc: 'Activate Fast Paste to use this feature. Try 2 demo snippets.',
                activate: 'Activate',
                demo: 'Try Demo'
            }
        };
    }

    async loadLanguage() {
        const data = await new Promise(res => chrome.storage.sync.get('language', res));
        this.language = data.language || 'bn';
        this.applyTranslations();
    }

    async setLanguage(lang) {
        this.language = lang;
        await new Promise(res => chrome.storage.sync.set({ language: lang }, res));
        this.applyTranslations();
    }

    applyTranslations() {
        const t = this.translations()[this.language];
        const langSelect = document.getElementById('languageSelect');
        if (langSelect) langSelect.value = this.language;
        
        if (document.getElementById('calcTitle')) document.getElementById('calcTitle').textContent = t.title;
        if (document.getElementById('calcSubtitle')) document.getElementById('calcSubtitle').textContent = t.subtitle;
        if (document.getElementById('khatianLabel')) document.getElementById('khatianLabel').textContent = t.khatianLabel;
        if (document.getElementById('partLabel')) document.getElementById('partLabel').textContent = t.partLabel;
        if (document.getElementById('totalLabel')) document.getElementById('totalLabel').textContent = t.totalLabel;
        if (document.getElementById('resultLabelText')) document.getElementById('resultLabelText').textContent = t.resultLabel;
        if (document.getElementById('overlayTitle')) document.getElementById('overlayTitle').textContent = t.overlayTitle;
        if (document.getElementById('overlayDesc')) document.getElementById('overlayDesc').textContent = t.overlayDesc;
        if (document.getElementById('openActivationBtn')) document.getElementById('openActivationBtn').textContent = t.activate;
        if (document.getElementById('closeOverlayBtn')) document.getElementById('closeOverlayBtn').textContent = t.demo;
    }

    initElements() {
        this.partInput = document.getElementById('part');
        this.totalInput = document.getElementById('total');
        this.result = document.getElementById('result');
        this.resultLabel = document.getElementById('resultLabelText');
        this.copyBtn = document.getElementById('copyBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.soundBtn = document.getElementById('soundBtn');
        this.status = document.getElementById('status');
        this.timerLabel = document.getElementById('timer');
        this.historyList = document.getElementById('historyList');
        
        this.khatianInput = null;
        const langSelect = document.getElementById('languageSelect');
        if (langSelect) {
            langSelect.addEventListener('change', (e) => this.setLanguage(e.target.value));
        }
    }

    setupEventListeners() {
        this.copyBtn?.addEventListener('click', () => this.copyResult());
        this.clearBtn?.addEventListener('click', () => this.clearNow());
        this.soundBtn?.addEventListener('click', () => this.toggleSound());

        this.partInput?.addEventListener('input', () => {
            this.lastInputTime = null;
            this.timerLabel.textContent = 'অটো ক্লিয়ার বন্ধ';
        });

        this.totalInput?.addEventListener('input', () => {
            this.lastInputTime = null;
            this.timerLabel.textContent = 'অটো ক্লিয়ার বন্ধ';
        });

        
    }

    
    
    attachStorageListener() {
        try {
            if (chrome && chrome.storage && chrome.storage.onChanged) {
                chrome.storage.onChanged.addListener((changes, areaName) => {
                    try {
                        if (areaName === 'sync' && changes.snippets) {
                            const snippets = changes.snippets.newValue || [];
                            this.renderSnippetsArea(snippets);
                        }
                    } catch (e) {
                        console.error('calculator storage.onChanged handler error', e);
                    }
                });
            }
        } catch (e) {
            console.error('attachStorageListener error', e);
        }
    }

    setupAutoCalculate() {
        const autoCalc = () => this.autoCalculate();
        this.partInput?.addEventListener('input', autoCalc);
        this.totalInput?.addEventListener('input', autoCalc);
    }

    autoCalculate() {
        try {
            const partStr = this.partInput?.value?.trim() || '';
            const totalStr = this.totalInput?.value?.trim() || '';

            if (!partStr || !totalStr) {
                this.updateResult('0.0000', '#757575');
                return;
            }

            const part = parseFloat(partStr);
            const total = parseFloat(totalStr);

            if (isNaN(part) || isNaN(total) || total === 0) {
                this.updateResult('Error', '#d32f2f');
                return;
            }

            const share = (part / total).toFixed(4);
            this.updateResult(share, share > 0.5 ? '#ff9800' : '#2e7d32');
            
            this.addToHistory(share);
        } catch (e) {
            this.updateResult('Error', '#d32f2f');
        }
    }

    updateResult(text, color = '#2e7d32') {
        if (this.result) {
            this.result.textContent = text;
            this.result.style.color = color;
        }
    }

    copyResult() {
        const text = this.result?.textContent || '0.0000';
        navigator.clipboard.writeText(text).then(() => {
            this.playSound(1000, 100);
            
            
            const status = document.getElementById('status');
            if (status) {
                status.textContent = '✓ কপি হয়েছে! (10 sec পর ক্লিয়ার হবে)';
            }
            
            this.startAutoCloseTimer();
        });
    }

    closeCalculator() {
        const container = document.getElementById('calcContainer');
        if (container) container.style.display = 'none';
        chrome.storage.local.set({ calculatorClosed: true });
    }

    clearNow() {
        if (this.partInput) this.partInput.value = '';
        if (this.totalInput) this.totalInput.value = '';
        if (this.result) this.result.textContent = '0.0000';
        this.lastInputTime = null;
        this.timerLabel.textContent = 'অটো ক্লিয়ার বন্ধ';
        
        
        const status = document.getElementById('status');
        if (status) {
            status.textContent = 'ইনপুট দিলেই ফলাফল দেখাবে';
        }
        
        this.playSound(800, 100);
    }

    toggleSound() {
        this.soundOn = !this.soundOn;
        if (this.soundBtn) {
            this.soundBtn.classList.toggle('off', !this.soundOn);
            this.soundBtn.textContent = this.soundOn ? '🔊 সাউন্ড ON' : '🔇 সাউন্ড OFF';
        }
    }

    playSound(frequency, duration) {
        if (!this.soundOn) return;
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gain = audioContext.createGain();
            
            oscillator.connect(gain);
            gain.connect(audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = 'sine';
            gain.gain.setValueAtTime(0.3, audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + duration / 1000);
        } catch (e) {}
    }

    showStatus(message, color = '#666') {
        if (this.status) {
            this.status.textContent = message;
            this.status.style.color = color;
        }
    }

    startAutoCloseTimer() {
        this.lastInputTime = Date.now();
        this.updateTimer();
    }

    updateTimer() {
        if (!this.lastInputTime) return;
        
        const elapsed = Date.now() - this.lastInputTime;
        const remaining = Math.max(0, this.autoCloseInterval - elapsed);
        
        if (remaining > 0) {
            this.timerLabel.textContent = `অটো ক্লিয়ার: ${Math.ceil(remaining / 1000)}s`;
            setTimeout(() => this.updateTimer(), 100);
        } else {
            this.clearNow();
        }
    }

    loadSettings() {
        chrome.storage.sync.get('soundOn', (data) => {
            this.soundOn = data.soundOn !== false;
            this.updateSoundButton();
        });
    }

    updateSoundButton() {
        if (this.soundBtn) {
            this.soundBtn.classList.toggle('off', !this.soundOn);
        }
    }

    addToHistory(value) {
        const khatian = 'default';
        chrome.storage.sync.get('history', (data) => {
            const history = data.history || {};
            if (!history[khatian]) history[khatian] = [];
            history[khatian].unshift({ value, time: new Date().toLocaleTimeString() });
            history[khatian] = history[khatian].slice(0, 50);
            chrome.storage.sync.set({ history });
            this.refreshHistory();
        });
    }

    renderDemoSnippets() {
        const snippets = [
            { name: '/email', text: 'Thank you for your message!' },
            { name: '/greet', text: 'Hello! How can I help you today?' }
        ];
        
        const area = document.getElementById('snippetsArea');
        if (!area) return;
        
        const sortedDemo = snippets.slice().sort((a, b) => (a.name || '').toLowerCase().localeCompare((b.name || '').toLowerCase()));
        area.innerHTML = sortedDemo.map((s, idx) => `
            <div class="snippet-badge" onclick="navigator.clipboard.writeText('${s.text}')">
                <span style="font-weight:600; color:#666; margin-right:6px;">${idx + 1}.</span>${s.name}
            </div>
        `).join('');
    }

    renderSnippetsArea(snippets) {
        const area = document.getElementById('snippetsArea');
        if (!area) return;
        try {
            
            const sorted = (snippets || []).slice().sort((a, b) => {
                const an = (a.name || '').toLowerCase();
                const bn = (b.name || '').toLowerCase();
                return an.localeCompare(bn);
            });

            area.innerHTML = sorted.map((s, idx) => `
                <div class="snippet-badge" onclick="navigator.clipboard.writeText('${s.text.replace(/'/g, "\\'") }')">
                    <span style="font-weight:600; color:#666; margin-right:6px;">${idx + 1}.</span>${s.name}
                </div>
            `).join('');
        } catch (e) {
            console.error('renderSnippetsArea error', e);
            area.innerHTML = (snippets || []).map(s => `
                <div class="snippet-badge" onclick="navigator.clipboard.writeText('${s.text.replace(/'/g, "\\'") }')">
                    ${s.name}
                </div>
            `).join('');
        }
    }

    refreshHistory() {
        const khatian = 'default';
        chrome.storage.sync.get('history', (data) => {
            const history = (data.history || {})[khatian] || [];
            
            const section = document.getElementById('historySection');
            if (section) section.style.display = history.length > 0 ? 'block' : 'none';
            
            if (this.historyList) {
                this.historyList.innerHTML = history.map((h, i) => `
                    <div onclick="this.parentElement.children[${i}].click()">
                        ${h.value} @ ${h.time}
                    </div>
                `).join('');
            }
        });
    }
}


try {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            if (!window.calculatorApp) {
                window.calculatorApp = new CalculatorApp();
            }
        });
    } else {
        if (!window.calculatorApp) {
            window.calculatorApp = new CalculatorApp();
        }
    }
} catch (e) {
    console.error('Calculator initialization error', e);
}
window.addEventListener('DOMContentLoaded', () => {
    new CalculatorApp();
});
