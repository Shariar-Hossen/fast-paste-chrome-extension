
(function () {
    try {
        
        const dragHandle = document.getElementById('dragHandle');
        const floatingWindow = document.getElementById('floatingWindow');
        const closeBtn = document.getElementById('closeFloatingBtn');
        const partInput = document.getElementById('part');
        const totalInput = document.getElementById('total');
        const resultDisplay = document.getElementById('result');
        const copyBtn = document.getElementById('copyBtn');
        const clearBtn = document.getElementById('clearBtn');
        const languageSelect = document.getElementById('languageSelect');

        if (!floatingWindow) {
            console.error('Calculator init: floatingWindow not found');
        } else {
            let isDragging = false;
            let offset = { x: 0, y: 0 };

            if (dragHandle) {
                dragHandle.addEventListener('mousedown', (e) => {
                    try {
                        isDragging = true;
                        const rect = floatingWindow.getBoundingClientRect();
                        offset.x = e.clientX - rect.left;
                        offset.y = e.clientY - rect.top;
                        dragHandle.style.cursor = 'grabbing';
                    } catch (err) { console.error('drag mousedown error', err); }
                });
            }

            document.addEventListener('mousemove', (e) => {
                try {
                    if (!isDragging) return;
                    const x = e.clientX - offset.x;
                    const y = e.clientY - offset.y;
                    floatingWindow.style.position = 'fixed';
                    floatingWindow.style.left = Math.max(0, Math.min(x, window.innerWidth - floatingWindow.offsetWidth)) + 'px';
                    floatingWindow.style.top = Math.max(0, Math.min(y, window.innerHeight - floatingWindow.offsetHeight)) + 'px';
                } catch (err) { console.error('drag move error', err); }
            });

            document.addEventListener('mouseup', () => {
                try { isDragging = false; if (dragHandle) dragHandle.style.cursor = 'move'; } catch (e) {}
            });

            if (closeBtn) {
                closeBtn.addEventListener('click', () => { try { window.close(); } catch (e) {} });
            }

            
            let autoCleanTimeout = null;

            function calculateResult() {
                try {
                    if (!partInput || !totalInput || !resultDisplay) return;
                    const part = parseFloat(partInput.value) || 0;
                    const total = parseFloat(totalInput.value) || 0;
                    const result = total === 0 ? 0 : (part / total);
                    resultDisplay.textContent = result.toFixed(4);
                } catch (err) { console.error('calculateResult error', err); }
            }

            
            if (partInput) partInput.addEventListener('input', calculateResult);
            if (totalInput) totalInput.addEventListener('input', calculateResult);

            
            if (copyBtn) {
                copyBtn.addEventListener('click', () => {
                    try {
                        const text = resultDisplay ? resultDisplay.textContent : '';
                        navigator.clipboard.writeText(text).then(() => {
                            const statusEl = document.getElementById('status');
                            if (statusEl) statusEl.textContent = '✓ কপি হয়েছে! (10 sec পর ক্লিয়ার হবে)';
                            if (autoCleanTimeout) clearTimeout(autoCleanTimeout);
                            autoCleanTimeout = setTimeout(() => {
                                if (partInput) partInput.value = '';
                                if (totalInput) totalInput.value = '';
                                if (resultDisplay) resultDisplay.textContent = '0.0000';
                                if (statusEl) statusEl.textContent = 'ইনপুট দিলেই ফলাফল দেখাবে';
                                autoCleanTimeout = null;
                            }, 10000);
                        }).catch(err => { console.error('clipboard write failed', err); });
                    } catch (err) { console.error('copy handler error', err); }
                });
            }

            if (clearBtn) {
                clearBtn.addEventListener('click', () => {
                    try {
                        if (partInput) partInput.value = '';
                        if (totalInput) totalInput.value = '';
                        if (resultDisplay) resultDisplay.textContent = '0.0000';
                        const statusEl = document.getElementById('status');
                        if (statusEl) statusEl.textContent = 'ইনপুট দিলেই ফলাফল দেখাবে';
                        if (autoCleanTimeout) { clearTimeout(autoCleanTimeout); autoCleanTimeout = null; }
                    } catch (err) { console.error('clear handler error', err); }
                });
            }

            
            window.addEventListener('blur', () => { try { setTimeout(() => { window.focus(); }, 100); } catch (e) {} });
            document.addEventListener('click', () => { try { window.focus(); } catch(e) {} });
            window.onload = function() { try { window.focus(); } catch(e) {} };
            document.addEventListener('visibilitychange', () => { try { if (!document.hidden) window.focus(); } catch(e) {} });
        }

        
        if (languageSelect) {
            languageSelect.addEventListener('change', (e) => {
                const lang = e.target.value;
                try {
                    if (lang === 'en') {
                        const hdr = document.querySelector('.header-title'); if (hdr) hdr.textContent = '📐 Land Calculator';
                        if (document.getElementById('partLabel')) document.getElementById('partLabel').textContent = 'Part Land Amount:';
                        if (document.getElementById('totalLabel')) document.getElementById('totalLabel').textContent = 'Total Land Amount:';
                        if (document.getElementById('resultLabelText')) document.getElementById('resultLabelText').textContent = 'Result (Part)';
                        if (document.getElementById('copyBtn')) document.getElementById('copyBtn').textContent = '📋 Copy';
                        if (document.getElementById('clearBtn')) document.getElementById('clearBtn').textContent = '🗑️ Clear';
                        if (document.getElementById('status')) document.getElementById('status').textContent = 'Enter values to see result';
                    } else {
                        const hdr = document.querySelector('.header-title'); if (hdr) hdr.textContent = '📐 জমি ক্যালকুলেটর';
                        if (document.getElementById('partLabel')) document.getElementById('partLabel').textContent = 'অংশ অনুযায়ী জমির পরিমান:';
                        if (document.getElementById('totalLabel')) document.getElementById('totalLabel').textContent = 'দাগে মোট জমির পরিমান:';
                        if (document.getElementById('resultLabelText')) document.getElementById('resultLabelText').textContent = 'ফলাফল (অংশ)';
                        if (document.getElementById('copyBtn')) document.getElementById('copyBtn').textContent = '📋 কপি';
                        if (document.getElementById('clearBtn')) document.getElementById('clearBtn').textContent = '🗑️ ক্লিয়ার';
                        if (document.getElementById('status')) document.getElementById('status').textContent = 'ইনপুট দিলেই ফলাফল দেখাবে';
                    }
                } catch (err) { console.error('language switch error', err); }
            });
        }
    } catch (e) {
        console.error('Calculator init error', e);
    }
})();
