(function() {
  try {
    
    if (document.getElementById('fastpaste-floating-overlay')) {
      const existing = document.getElementById('fastpaste-floating-overlay');
      existing.style.display = existing.style.display === 'none' ? '' : 'none';
      existing.style.zIndex = 2147483647;
      return;
    }

    
    const style = document.createElement('style');
    style.id = 'fastpaste-floating-overlay-style';
    style.textContent = `
#fastpaste-floating-overlay { position: fixed; right: 12px; top: 120px; width: 340px; max-width: calc(100% - 24px); z-index: 2147483647; font-family: Arial, sans-serif; }
#fastpaste-floating-overlay .fp-container { background: #fff; border-radius: 10px; box-shadow: 0 8px 30px rgba(0,0,0,0.35); overflow: hidden; border: 1px solid rgba(0,0,0,0.06); }
#fastpaste-floating-overlay .fp-header { background: linear-gradient(135deg,#667eea,#764ba2); color: #fff; padding: 8px 10px; cursor: move; display:flex; align-items:center; justify-content:space-between; }
#fastpaste-floating-overlay .fp-title { font-weight:700; font-size:13px; }
#fastpaste-floating-overlay .fp-close { background: rgba(255,255,255,0.2); border: none; color: #fff; width:28px; height:28px; border-radius:6px; cursor:pointer; }
#fastpaste-floating-overlay .fp-body { padding:10px; }
#fastpaste-floating-overlay input[type=number], #fastpaste-floating-overlay select { width:100%; padding:8px; margin-top:6px; margin-bottom:10px; border:1px solid #ddd; border-radius:6px; }
#fastpaste-floating-overlay .fp-result { background: linear-gradient(135deg,#e1f5fe,#b3e5fc); padding:12px; border-radius:6px; text-align:center; font-weight:700; color:#1b5e20; }
#fastpaste-floating-overlay .fp-buttons { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:10px; }
#fastpaste-floating-overlay button { padding:8px; border-radius:6px; border:none; cursor:pointer; font-weight:700; }
#fastpaste-floating-overlay .fp-copy { background:#2196f3; color:#fff; }
#fastpaste-floating-overlay .fp-clear { background:#ff9800; color:#fff; }
#fastpaste-floating-overlay .fp-status { font-size:12px; color:#555; text-align:center; margin-top:8px; }
`;
    document.head.appendChild(style);

    
    const wrapper = document.createElement('div');
    wrapper.id = 'fastpaste-floating-overlay';
    wrapper.innerHTML = `
      <div class="fp-container">
        <div class="fp-header" id="fpDragHandle">
          <div class="fp-title">📐 জমি ক্যালকুলেটর</div>
          <div style="display:flex; gap:8px; align-items:center;">
            <select id="fpLang" aria-label="Language" style="background:transparent;border:none;color:#fff;outline:none;">
              <option value="bn">বাংলা</option>
              <option value="en">English</option>
            </select>
            <button class="fp-close" id="fpCloseBtn" title="Close">✕</button>
          </div>
        </div>
        <div class="fp-body">
          <label id="fpPartLabel">অংশ অনুযায়ী জমির পরিমান:</label>
          <input type="number" id="fpPart" step="0.0001" placeholder="0">
          <label id="fpTotalLabel">দাগে মোট জমির পরিমান:</label>
          <input type="number" id="fpTotal" step="0.0001" placeholder="0">

          <div class="fp-result" id="fpResult">0.0000</div>

          <div class="fp-buttons">
            <button class="fp-copy" id="fpCopyBtn">📋 কপি</button>
            <button class="fp-clear" id="fpClearBtn">🗑️ ক্লিয়ার</button>
          </div>

          <div class="fp-status" id="fpStatus">ইনপুট দিলেই ফলাফল দেখাবে</div>
        </div>
      </div>
    `;

    document.documentElement.appendChild(wrapper);

    
    try {
      const pos = localStorage.getItem('fastpaste_overlay_pos');
      if (pos) {
        const p = JSON.parse(pos);
        if (p.top !== undefined) wrapper.style.top = p.top + 'px';
        if (p.right !== undefined) wrapper.style.right = p.right + 'px';
        if (p.left !== undefined) wrapper.style.left = p.left + 'px';
      }
    } catch (e) {}

    
    const dragHandle = document.getElementById('fpDragHandle');
    const fpCloseBtn = document.getElementById('fpCloseBtn');
    const fpPart = document.getElementById('fpPart');
    const fpTotal = document.getElementById('fpTotal');
    const fpResult = document.getElementById('fpResult');
    const fpCopyBtn = document.getElementById('fpCopyBtn');
    const fpClearBtn = document.getElementById('fpClearBtn');
    const fpStatus = document.getElementById('fpStatus');
    const fpLang = document.getElementById('fpLang');

    
    function calculate() {
      try {
        const part = parseFloat(fpPart.value) || 0;
        const total = parseFloat(fpTotal.value) || 0;
        const res = total === 0 ? 0 : (part / total);
        fpResult.textContent = res.toFixed(4);
      } catch (e) { console.error(e); }
    }

    if (fpPart) fpPart.addEventListener('input', calculate);
    if (fpTotal) fpTotal.addEventListener('input', calculate);

    
    let autoClearTimeout = null;
    if (fpCopyBtn) fpCopyBtn.addEventListener('click', () => {
      try {
        const text = fpResult ? fpResult.textContent : '';
        navigator.clipboard.writeText(text).then(() => {
          if (fpStatus) fpStatus.textContent = '✓ কপি হয়েছে! (10 sec পর ক্লিয়ার হবে)';
          if (autoClearTimeout) clearTimeout(autoClearTimeout);
          autoClearTimeout = setTimeout(() => {
            if (fpPart) fpPart.value = '';
            if (fpTotal) fpTotal.value = '';
            if (fpResult) fpResult.textContent = '0.0000';
            if (fpStatus) fpStatus.textContent = 'ইনপুট দিলেই ফলাফল দেখাবে';
            autoClearTimeout = null;
          }, 10000);
        }).catch(err => { console.error('clipboard write failed', err); });
      } catch (e) { console.error(e); }
    });

    if (fpClearBtn) fpClearBtn.addEventListener('click', () => {
      try {
        if (fpPart) fpPart.value = '';
        if (fpTotal) fpTotal.value = '';
        if (fpResult) fpResult.textContent = '0.0000';
        if (fpStatus) fpStatus.textContent = 'ইনপুট দিলেই ফলাফল দেখাবে';
        if (autoClearTimeout) { clearTimeout(autoClearTimeout); autoClearTimeout = null; }
      } catch (e) { console.error(e); }
    });

    
    if (fpLang) fpLang.addEventListener('change', (e) => {
      const lang = e.target.value;
      if (lang === 'en') {
        const t = document.querySelector('#fastpaste-floating-overlay .fp-title'); if (t) t.textContent = '📐 Land Calculator';
        if (document.getElementById('fpPartLabel')) document.getElementById('fpPartLabel').textContent = 'Part Land Amount:';
        if (document.getElementById('fpTotalLabel')) document.getElementById('fpTotalLabel').textContent = 'Total Land Amount:';
        if (fpResult) {};
        if (fpCopyBtn) fpCopyBtn.textContent = '📋 Copy';
        if (fpClearBtn) fpClearBtn.textContent = '🗑️ Clear';
        if (fpStatus) fpStatus.textContent = 'Enter values to see result';
      } else {
        const t = document.querySelector('#fastpaste-floating-overlay .fp-title'); if (t) t.textContent = '📐 জমি ক্যালকুলেটর';
        if (document.getElementById('fpPartLabel')) document.getElementById('fpPartLabel').textContent = 'অংশ অনুযায়ী জমির পরিমান:';
        if (document.getElementById('fpTotalLabel')) document.getElementById('fpTotalLabel').textContent = 'দাগে মোট জমির পরিমান:';
        if (fpCopyBtn) fpCopyBtn.textContent = '📋 কপি';
        if (fpClearBtn) fpClearBtn.textContent = '🗑️ ক্লিয়ার';
        if (fpStatus) fpStatus.textContent = 'ইনপুট দিলেই ফলাফল দেখাবে';
      }
    });

    
    if (fpCloseBtn) fpCloseBtn.addEventListener('click', () => {
      try {
        wrapper.remove();
        const s = document.getElementById('fastpaste-floating-overlay-style'); if (s) s.remove();
      } catch (e) { console.error(e); }
    });

    
    (function makeDraggable() {
      let isDown = false;
      let startX = 0, startY = 0;
      let startTop = 0, startRight = null, startLeft = null;

      function onDown(e) {
        isDown = true;
        startX = e.clientX || (e.touches && e.touches[0].clientX);
        startY = e.clientY || (e.touches && e.touches[0].clientY);
        const rect = wrapper.getBoundingClientRect();
        startTop = rect.top;
        startLeft = rect.left;
        
        startRight = window.innerWidth - rect.right;
        document.addEventListener('mousemove', onMove);
        document.addEventListener('mouseup', onUp);
        document.addEventListener('touchmove', onMove);
        document.addEventListener('touchend', onUp);
      }

      function onMove(e) {
        if (!isDown) return;
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);
        const dx = clientX - startX;
        const dy = clientY - startY;
        let newTop = startTop + dy;
        let newLeft = startLeft + dx;

        
        newTop = Math.max(8, Math.min(newTop, window.innerHeight - wrapper.offsetHeight - 8));
        newLeft = Math.max(8, Math.min(newLeft, window.innerWidth - wrapper.offsetWidth - 8));

        wrapper.style.top = newTop + 'px';
        wrapper.style.left = newLeft + 'px';
        
        wrapper.style.right = 'auto';
      }

      function onUp() {
        if (!isDown) return;
        isDown = false;
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        document.removeEventListener('touchmove', onMove);
        document.removeEventListener('touchend', onUp);
        
        try {
          const rect = wrapper.getBoundingClientRect();
          const pos = { top: rect.top, left: rect.left };
          localStorage.setItem('fastpaste_overlay_pos', JSON.stringify(pos));
        } catch (e) {}
      }

      if (dragHandle) {
        dragHandle.addEventListener('mousedown', onDown);
        dragHandle.addEventListener('touchstart', onDown, { passive: true });
      }
    })();

    
    wrapper.addEventListener('mousedown', () => { wrapper.style.zIndex = 2147483647; });

    
    try { wrapper.focus(); } catch (e) {}

  } catch (err) {
    console.error('overlay inject error', err);
  }
})();
