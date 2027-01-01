// Shared Components: Sticky Top Bar (with Hamburger + Theme Toggle), Footer, Info Modal, Toast
(function (global) {
  function renderPublicTopBar() {
    return `
    <header class="sticky top-0 z-40 bg-[var(--bg)] border-b-2 border-[var(--border)]">
      <div class="lc-container h-16 flex items-center justify-between gap-3">
        <a href="/" data-route="/" class="flex items-center gap-2.5 shrink-0">
          <span class="marble-ball w-9 h-9 text-sm">L</span>
          <div class="leading-tight">
            <span class="font-display font-extrabold text-sm sm:text-base block">LogicCraft</span>
            <span class="text-[10px] font-bold lc-text-magenta block">Powered by SYRA Solutions</span>
          </div>
        </a>

        <!-- Desktop Nav Links -->
        <nav aria-label="Primary" class="hidden md:flex items-center gap-6 text-sm font-bold">
          <a href="#features" data-scroll="features" class="hover:text-[#D6249F] transition">Features</a>
          <a href="#courses" data-scroll="courses" class="hover:text-[#D6249F] transition">Courses</a>
          <a href="#how-it-works" data-scroll="how-it-works" class="hover:text-[#D6249F] transition">How it works</a>
          <a href="#faq" data-scroll="faq" class="hover:text-[#D6249F] transition">FAQ</a>
        </nav>

        <!-- Right Controls -->
        <div class="flex items-center gap-2 shrink-0">
          <button id="themeToggleBtn" type="button" aria-label="Toggle theme" title="Toggle Light/Dark theme" class="btn-outline-ink w-10 h-10 inline-flex items-center justify-center rounded-2xl">
            <i data-lucide="moon" class="w-4 h-4 dark:hidden"></i>
            <i data-lucide="sun" class="w-4 h-4 hidden dark:inline text-[#FFC400]"></i>
          </button>
          <a href="/signin" data-route="/signin" class="hidden sm:inline-flex btn-outline-ink px-4 py-2 text-xs sm:text-sm">Sign In</a>
          <a href="/signup" data-route="/signup" class="hidden sm:inline-flex btn-coral px-4 py-2 text-xs sm:text-sm">Start free</a>
          <button id="mobileMenuToggleBtn" type="button" aria-label="Open menu" class="md:hidden btn-outline-ink w-10 h-10 inline-flex items-center justify-center rounded-2xl">
            <i data-lucide="menu" class="w-5 h-5"></i>
          </button>
        </div>
      </div>

      <!-- Mobile Hamburger Drawer -->
      <div id="mobileNavDrawer" class="hidden md:hidden border-t-2 border-[var(--border)] bg-[var(--bg)] px-4 py-4 space-y-3">
        <nav class="flex flex-col gap-2 text-sm font-bold">
          <a href="#features" data-scroll="features" class="py-1.5">Features</a>
          <a href="#courses" data-scroll="courses" class="py-1.5">Courses</a>
          <a href="#how-it-works" data-scroll="how-it-works" class="py-1.5">How it works</a>
          <a href="#faq" data-scroll="faq" class="py-1.5">FAQ</a>
        </nav>
        <div class="grid grid-cols-2 gap-2 pt-2 border-t-2 border-[var(--border)]">
          <a href="/signin" data-route="/signin" class="btn-outline-ink py-2.5 text-center text-xs">Sign In</a>
          <a href="/signup" data-route="/signup" class="btn-coral py-2.5 text-center text-xs">Start free</a>
        </div>
      </div>
    </header>`;
  }

  function renderFooter() {
    const year = new Date().getFullYear();
    return `
    <footer class="border-t-2 border-[var(--border)] bg-[var(--bg)] py-10">
      <div class="lc-container flex flex-col md:flex-row items-center justify-between gap-4 text-xs sm:text-sm font-semibold">
        <div class="flex items-center gap-2">
          <span class="marble-ball w-6 h-6 text-[10px]">L</span>
          <span>LogicCraft · Powered by SYRA Solutions</span>
        </div>
        <div class="flex flex-wrap items-center justify-center gap-5">
          <button type="button" data-info-modal="about" class="hover:underline">About SYRA</button>
          <button type="button" data-info-modal="contact" class="hover:underline">Contact</button>
          <button type="button" data-info-modal="privacy" class="hover:underline">Privacy</button>
          <button type="button" data-info-modal="terms" class="hover:underline">Terms</button>
          <a href="/verify" data-route="/verify" class="underline decoration-2 decoration-[#D6249F]">Verify</a>
        </div>
        <div class="lc-text-muted">© ${year} SYRA Solutions</div>
      </div>
    </footer>`;
  }

  function showToast(msg, tone = 'success') {
    const wrap = document.getElementById('toastWrap');
    if (!wrap) return;
    const colors = {
      success: 'bg-[#00B8A9] text-[#10231F] border-2 border-[#10231F]',
      info: 'bg-[#FFC400] text-[#10231F] border-2 border-[#10231F]',
      warn: 'bg-[#FFC400] text-[#10231F] border-2 border-[#10231F]',
      error: 'bg-[#FF5436] text-[#10231F] border-2 border-[#10231F]'
    };
    const el = document.createElement('div');
    el.className = `pointer-events-auto px-4 py-2.5 rounded-2xl shadow-md text-xs sm:text-sm font-bold flex items-center gap-2 ${colors[tone] || colors.info}`;
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 250); }, 2600);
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
    renderPublicTopBar,
    renderFooter,
    showToast,
    openInfoModal,
    closeInfoModal
  };
})(window);
