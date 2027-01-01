// Shared Components: Floating Glass Navbar, Footer, Syntax Highlighter, Info Modal, Toast
(function (global) {
  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const PY_KW = new Set([
    'for', 'in', 'if', 'elif', 'else', 'while', 'def', 'return',
    'and', 'or', 'not', 'True', 'False', 'None'
  ]);
  const PY_FN = new Set(['print', 'range', 'len', 'int', 'str', 'float']);

  function highlightPythonLine(line) {
    const s = String(line || '');
    let out = '';
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (ch === '#') {
        out += `<span class="lc-syn-com">${esc(s.slice(i))}</span>`;
        break;
      }
      if (ch === '"' || ch === "'") {
        let j = i + 1;
        while (j < s.length && s[j] !== ch) {
          if (s[j] === '\\') j++;
          j++;
        }
        if (j < s.length) j++;
        out += `<span class="lc-syn-str">${esc(s.slice(i, j))}</span>`;
        i = j;
        continue;
      }
      if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_]/.test(s[i - 1]))) {
        let j = i;
        while (j < s.length && /[0-9.]/.test(s[j])) j++;
        out += `<span class="lc-syn-num">${esc(s.slice(i, j))}</span>`;
        i = j;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        let j = i;
        while (j < s.length && /[A-Za-z0-9_]/.test(s[j])) j++;
        const word = s.slice(i, j);
        if (PY_KW.has(word)) out += `<span class="lc-syn-kw">${esc(word)}</span>`;
        else if (PY_FN.has(word)) out += `<span class="lc-syn-fn">${esc(word)}</span>`;
        else out += esc(word);
        i = j;
        continue;
      }
      out += esc(ch);
      i++;
    }
    return out || ' ';
  }

  function highlightPython(code) {
    return String(code || '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map(highlightPythonLine)
      .join('\n');
  }

  function renderBrandLogo(sizeCls = 'w-9 h-9') {
    return `<span class="lc-brand-tile ${sizeCls} shrink-0 group-hover:scale-105"><img src="/static/img/logo.png?v=20270101_v8" alt="LogicCraft logo" class="w-full h-full object-contain" /></span>`;
  }

  function renderPublicTopBar(prefs, currentUser) {
    const isVerify = global.LogicCraftRouter && global.LogicCraftRouter.getRoute().startsWith('/verify');
    const isDocked = Boolean(global.__lcNavDocked || ((global.scrollY || global.pageYOffset || 0) > 48));
    return `
    <header id="publicHeader" class="${isDocked ? 'is-docked ' : ''}fixed top-0 inset-x-0 z-40 pt-3 px-3 sm:px-6 pointer-events-none">
      <div class="lc-container !px-0 pointer-events-auto">
        <div id="publicNavDock" class="lc-nav-dock lc-glass-strong !rounded-full mx-auto px-3.5 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-3">
          <a href="/" data-route="/" class="flex items-center gap-2.5 shrink-0 group">
            ${renderBrandLogo('w-8 h-8 sm:w-9 sm:h-9')}
            <div class="leading-tight">
              <span class="lc-dock-title font-display font-bold text-sm sm:text-base tracking-tight block transition-all duration-300">LogicCraft</span>
              <span class="lc-dock-sub text-[10px] font-semibold lc-text-muted block">by SYRA Solutions</span>
            </div>
          </a>

          <!-- Floating Center Pill Navigation -->
          <nav aria-label="Primary" class="lc-dock-nav hidden md:flex items-center gap-1 p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] text-xs sm:text-sm font-medium transition-all duration-300">
            <a href="#visualizer" data-scroll="visualizer" data-dock-sec="visualizer" class="lc-dock-link px-3.5 py-1.5 rounded-full hover:bg-white/80 dark:hover:bg-white/10 transition-all duration-200">Engine</a>
            <a href="#moves" data-scroll="moves" data-dock-sec="moves" class="lc-dock-link px-3.5 py-1.5 rounded-full hover:bg-white/80 dark:hover:bg-white/10 transition-all duration-200">Primitives</a>
            <a href="#journey" data-scroll="journey" data-dock-sec="journey" class="lc-dock-link px-3.5 py-1.5 rounded-full hover:bg-white/80 dark:hover:bg-white/10 transition-all duration-200">Method</a>
            <a href="#studio" data-scroll="studio" data-dock-sec="studio" class="lc-dock-link px-3.5 py-1.5 rounded-full hover:bg-white/80 dark:hover:bg-white/10 transition-all duration-200">Studio</a>
            <a href="/verify" data-route="/verify" class="lc-dock-link px-3.5 py-1.5 rounded-full transition-all duration-200 ${isVerify ? 'bg-white dark:bg-white/15 font-semibold shadow-sm' : 'hover:bg-white/80 dark:hover:bg-white/10'}">Verify</a>
          </nav>

          <!-- Right Controls -->
          <div class="flex items-center gap-2 shrink-0">
            <button id="readableToggleBtn" type="button" aria-label="Toggle readable spacing" title="Readable spacing" class="lc-dock-optional hidden sm:inline-flex btn-glass-icon w-9 h-9 ${prefs && prefs.readable ? 'ring-2 ring-[#E2549A]' : ''}">
              <i data-lucide="type" class="w-4 h-4"></i>
            </button>
            <button id="themeToggleBtn" type="button" aria-label="Toggle theme" title="Toggle Light/Dark theme" class="lc-dock-theme btn-glass-icon w-9 h-9 transition-all duration-300">
              <i data-lucide="moon" class="w-4 h-4 dark:hidden"></i>
              <i data-lucide="sun" class="w-4 h-4 hidden dark:inline text-[#F5B82E]"></i>
            </button>
            ${currentUser ? `
              <a href="/dashboard" data-route="/dashboard" class="lc-dock-cta hidden sm:inline-flex btn-primary px-4 py-2 text-xs sm:text-sm">
                <span>Studio</span>
                <i data-lucide="arrow-up-right" class="w-4 h-4"></i>
              </a>
            ` : `
              <a href="/signin" data-route="/signin" class="lc-dock-optional hidden sm:inline-flex btn-glass px-4 py-2 text-xs sm:text-sm">Sign In</a>
              <a href="/signup" data-route="/signup" class="lc-dock-cta hidden sm:inline-flex btn-primary px-4 py-2 text-xs sm:text-sm">
                <span>Start Free</span>
                <i data-lucide="arrow-up-right" class="w-4 h-4"></i>
              </a>
            `}
            <button id="mobileMenuToggleBtn" type="button" aria-label="Open menu" class="lc-dock-theme md:hidden btn-glass-icon w-9 h-9">
              <i data-lucide="menu" class="w-4 h-4"></i>
            </button>
          </div>
        </div>

        <!-- Mobile Glass Drawer -->
        <div id="mobileNavDrawer" class="hidden md:hidden mt-2 lc-glass-strong p-4 space-y-3 view-enter">
          <nav class="flex flex-col gap-1 text-sm font-medium">
            <a href="#visualizer" data-scroll="visualizer" class="px-3.5 py-2 rounded-2xl hover:bg-black/5 dark:hover:bg-white/10">Live Engine</a>
            <a href="#moves" data-scroll="moves" class="px-3.5 py-2 rounded-2xl hover:bg-black/5 dark:hover:bg-white/10">Core Moves</a>
            <a href="#journey" data-scroll="journey" class="px-3.5 py-2 rounded-2xl hover:bg-black/5 dark:hover:bg-white/10">How It Works</a>
            <a href="#studio" data-scroll="studio" class="px-3.5 py-2 rounded-2xl hover:bg-black/5 dark:hover:bg-white/10">Studio Tour</a>
            <a href="/verify" data-route="/verify" class="px-3.5 py-2 rounded-2xl hover:bg-black/5 dark:hover:bg-white/10">Verify Certificate</a>
          </nav>
          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-black/10 dark:border-white/10">
            ${currentUser ? `
              <a href="/dashboard" data-route="/dashboard" class="col-span-2 btn-primary py-2.5 text-center text-xs">Open Learning Studio →</a>
            ` : `
              <a href="/signin" data-route="/signin" class="btn-glass py-2.5 text-center text-xs">Sign In</a>
              <a href="/signup" data-route="/signup" class="btn-primary py-2.5 text-center text-xs">Start Free</a>
            `}
          </div>
        </div>
      </div>
    </header>
    <div class="h-[76px] shrink-0" aria-hidden="true"></div>`;
  }

  function renderFooter() {
    const year = new Date().getFullYear();
    return `
    <footer class="pt-8 pb-12 mt-auto px-3 sm:px-6">
      <div class="lc-container !px-0">
        <div class="lc-glass p-6 sm:p-8 space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            <div class="md:col-span-5 space-y-3">
              <div class="flex items-center gap-2.5">
                ${renderBrandLogo('w-8 h-8')}
                <div>
                  <div class="font-display font-bold text-sm">LogicCraft</div>
                  <div class="text-[11px] font-medium lc-text-muted">Powered by SYRA Solutions</div>
                </div>
              </div>
              <p class="text-xs sm:text-sm lc-text-muted max-w-sm leading-relaxed">
                A calm, visual execution studio built to make program logic clear, inspectable, and intuitive.
              </p>
            </div>

            <div class="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs sm:text-sm font-medium">
              <div class="space-y-2">
                <div class="text-[11px] font-bold uppercase tracking-wider lc-text-soft">Experience</div>
                <div class="flex flex-col gap-1.5">
                  <a href="#visualizer" data-scroll="visualizer" class="hover:opacity-75">Live Engine</a>
                  <a href="#moves" data-scroll="moves" class="hover:opacity-75">Core Primitives</a>
                  <a href="#studio" data-scroll="studio" class="hover:opacity-75">Workspace</a>
                  <a href="/verify" data-route="/verify" class="lc-text-magenta font-semibold hover:underline">Verify Credential</a>
                </div>
              </div>
              <div class="space-y-2">
                <div class="text-[11px] font-bold uppercase tracking-wider lc-text-soft">SYRA Solutions</div>
                <div class="flex flex-col gap-1.5">
                  <button type="button" data-info-modal="about" class="text-left hover:opacity-75">About SYRA</button>
                  <button type="button" data-info-modal="contact" class="text-left hover:opacity-75">Contact</button>
                  <button type="button" data-info-modal="privacy" class="text-left hover:opacity-75">Privacy</button>
                  <button type="button" data-info-modal="terms" class="text-left hover:opacity-75">Terms</button>
                </div>
              </div>
              <div class="space-y-2 col-span-2 sm:col-span-1">
                <div class="text-[11px] font-bold uppercase tracking-wider lc-text-soft">Curriculum</div>
                <div class="flex flex-wrap gap-1.5">
                  <span class="px-2.5 py-1 rounded-full bg-[#16B896]/15 lc-text-teal text-[11px] font-semibold">Core Logic</span>
                  <span class="px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/10 lc-text-muted text-[11px]">Systems · Soon</span>
                  <span class="px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/10 lc-text-muted text-[11px]">Web · Soon</span>
                </div>
              </div>
            </div>
          </div>

          <div class="pt-5 border-t border-black/10 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs lc-text-muted">
            <span>© ${year} SYRA Solutions. All rights reserved.</span>
            <span>Interactive Visual Execution Engine</span>
          </div>
        </div>
      </div>
    </footer>`;
  }

  function showToast(msg, tone = 'success') {
    const wrap = document.getElementById('toastWrap');
    if (!wrap) return;
    const styles = {
      success: { cls: 'border-l-4 border-l-[#16B896]', iconCls: 'lc-text-teal', icon: 'check-circle-2' },
      info: { cls: 'border-l-4 border-l-[#F5B82E]', iconCls: 'text-[#D8960B] dark:text-[#F5B82E]', icon: 'sparkles' },
      warn: { cls: 'border-l-4 border-l-[#F5B82E]', iconCls: 'text-[#D8960B] dark:text-[#F5B82E]', icon: 'alert-triangle' },
      error: { cls: 'border-l-4 border-l-[#FF6B57]', iconCls: 'text-[#E14A35]', icon: 'alert-circle' }
    };
    const cfg = styles[tone] || styles.info;
    const el = document.createElement('div');
    el.className = `pointer-events-auto toast-enter lc-glass-strong !rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold flex items-center gap-2.5 ${cfg.cls}`;
    el.innerHTML = `<i data-lucide="${cfg.icon}" class="w-4 h-4 shrink-0 ${cfg.iconCls}"></i><span class="flex-1">${esc(msg)}</span>`;
    wrap.appendChild(el);
    if (global.lucide && typeof global.lucide.createIcons === 'function') {
      global.lucide.createIcons({ nodes: [el] });
    }
    setTimeout(() => {
      el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      el.style.opacity = '0';
      el.style.transform = 'translateX(12px)';
      setTimeout(() => el.remove(), 260);
    }, 2700);
  }

  const INFO_COPY = {
    about: {
      title: 'About SYRA Solutions',
      body: 'SYRA Solutions builds calm, visual, beginner-first coding tools for students from every department.'
    },
    contact: {
      title: 'Contact SYRA Solutions',
      body: 'Questions or campus feedback? Reach us at support@syrasolutions.in.'
    },
    privacy: {
      title: 'Privacy Policy',
      body: 'We store only your name (for certificates), email, and department. Your code runs safely in your browser.'
    },
    terms: {
      title: 'Terms of Use',
      body: 'LogicCraft is provided for self-paced learning. Certificates are issued upon completing the track and verified at /verify.'
    }
  };

  function openInfoModal(key) {
    const item = INFO_COPY[key];
    const modal = document.getElementById('infoModal');
    if (!item || !modal) return;
    document.getElementById('infoModalTitle').textContent = item.title;
    document.getElementById('infoModalBody').textContent = item.body;
    modal.classList.remove('hidden');
  }

  function closeInfoModal() {
    const modal = document.getElementById('infoModal');
    if (modal) modal.classList.add('hidden');
  }

  global.LogicCraftUI = {
    renderBrandLogo,
    renderPublicTopBar,
    renderFooter,
    showToast,
    openInfoModal,
    closeInfoModal,
    highlightPython,
    highlightPythonLine
  };
})(window);
