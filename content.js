
class SnippetInjector {
  constructor() {
    this.snippets = [];
    this.activeElement = null;
    this.init();
  }

  async init() {
    await this.loadSnippets();
    this.setupListeners();
    
    this._refreshInterval = setInterval(() => {
      this.loadSnippets().catch(() => {});
    }, 3000);
  }

  async loadSnippets() {
    const data = await chrome.storage.sync.get('snippets');
    this.snippets = data.snippets || [];
    
    this.snippets.forEach(s => {
      if (s && typeof s.name === 'string') s._nameNorm = s.name.trim();
    });
  }

  setupListeners() {
    
    const self = this;

    
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      if (request && request.action === 'updateSnippets') {
        
        self.snippets = [];
        const newSnippets = request.snippets || [];
        self.snippets = newSnippets;
        
        self.snippets.forEach(s => {
          if (s && typeof s.name === 'string') s._nameNorm = s.name.trim();
        });
      }
    });

    
    
    
    chrome.storage.onChanged.addListener((changes, areaName) => {
      try {
        if (areaName === 'sync' && changes.snippets) {
          
          self.snippets = [];
          const newSnippets = changes.snippets.newValue || [];
          self.snippets = newSnippets;
          
          self.snippets.forEach(s => {
            if (s && typeof s.name === 'string') s._nameNorm = s.name.trim();
          });
        }
      } catch (e) {
        console.error('storage.onChanged handler error', e);
      }
    });

    
    document.addEventListener('focus', (e) => {
      if (this.isEditable(e.target)) {
        this.activeElement = e.target;
        
        this.loadSnippets().catch(() => {});
      }
    }, true);

    document.addEventListener('blur', () => {
      this.activeElement = null;
    }, true);

    
    document.addEventListener('keydown', (e) => {
      this.handleShortcut(e);
    }, true);

    
    document.addEventListener('input', (e) => {
      if (this.isEditable(e.target)) {
        this.checkForSnippet(e.target);
      }
    }, true);
  }

  handleShortcut(e) {
    if (!this.activeElement || !this.isEditable(this.activeElement)) return;

    
    if (e.key === ' ' || e.key === 'Enter') {
      const value = this.getValue(this.activeElement);
      const words = value.trim().split(/\s+/);
      const lastWord = words[words.length - 1] || '';

      
      const snippet = this.snippets.find(s => s._nameNorm && s._nameNorm.toLowerCase() === lastWord.toLowerCase());

      if (snippet) {
        e.preventDefault();
        this.insertSnippet(this.activeElement, snippet, e.key);
      }
    }
  }

  checkForSnippet(element) {
    const value = this.getValue(element);
    const words = value.split(/\s+/);
    const lastWord = words[words.length - 1];
    const snippet = this.snippets.find(s => s._nameNorm && s._nameNorm.toLowerCase() === (lastWord || '').toLowerCase());
    if (snippet) {
      
      const newValue = value.substring(0, value.length - lastWord.length) + 
                       this.processSnippetText(snippet.text);
      this.setValue(element, newValue);
    }
  }

  insertSnippet(element, snippet, key) {
    const currentValue = this.getValue(element);
    const snippetText = this.processSnippetText(snippet.text);
    
    
    const words = currentValue.trim().split(/\s+/);
    const triggerWord = words[words.length - 1];
    
    
    if (triggerWord.toLowerCase() === snippet.name.toLowerCase()) {
      words.pop();
      const beforeTrigger = words.join(' ');
      const newValue = (beforeTrigger ? beforeTrigger + ' ' : '') + snippetText;
      this.setValue(element, newValue);
      
      
      if (element.focus) element.focus();
      if (element.setSelectionRange) {
        element.setSelectionRange(newValue.length, newValue.length);
      }
    }
  }

  processSnippetText(text) {
    
    text = text.replace('{cursor}', '');
    text = text.replace(/{date}/g, new Date().toLocaleDateString());
    text = text.replace(/{time}/g, new Date().toLocaleTimeString());
    return text;
  }

  getSelectedText() {
    if (this.activeElement.isContentEditable) {
      const selection = window.getSelection();
      return selection.toString();
    }
    return this.activeElement.value.substring(
      this.activeElement.selectionStart,
      this.activeElement.selectionEnd
    );
  }

  getValue(element) {
    if (element.isContentEditable) {
      return element.textContent;
    }
    return element.value;
  }

  setValue(element, value) {
    if (element.isContentEditable) {
      element.textContent = value;
    } else {
      element.value = value;
    }
    
    element.dispatchEvent(new Event('input', { bubbles: true }));
  }

  isEditable(element) {
    return (
      element.tagName === 'TEXTAREA' ||
      (element.tagName === 'INPUT' && 
       ['text', 'email', 'search', 'url', 'number'].includes(element.type))
      ) ||
      element.isContentEditable === true;
  }

  escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}


const injector = new SnippetInjector();
