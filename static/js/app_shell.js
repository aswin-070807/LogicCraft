// Marble Run App Shell (Desktop Sidebar + Mobile 4-Tab Bottom Bar + Cheat-Sheet Drawer)
(function (global) {
  const { escapeHtml } = global.LogicCraftTracer;

  let drawerOpen = false;
  let drawerSearch = '';
  let drawerLang = 'Python';

  function renderAppShell(user, activeRoute, prefs, mainHtml) {
    const initial = (user.full_name || 'L').trim().charAt(0).toUpperCase();
    const xp = user.progress ? user.progress.xp : 0;
    const streak = user.progress ? user.progress.streak : 1;
    const navItems = [
      { route: '/learn', label: 'Learn', icon: 'book-open' },
      { route: '/practice', label: 'Practice', icon: 'swords' },
      { route: '/lab', label: 'Visual Lab', icon: 'play-square' },
      { route: '/profile', label: 'Profile', icon: 'user' }
    ];

    return `
    <div class="min-h-screen flex flex-col bg-white text-[#10231F]">
      <!-- Slim Top Bar -->
      <header class="sticky top-0 z-30 h-16 bg-white border-b-2 border-[#10231F] px-3 sm:px-5 flex items-center justify-between gap-2">
        <a href="/dashboard" data-route="/dashboard" class="flex items-center gap-2.5 shrink-0">
          <span class="marble-ball w-9 h-9 text-sm">L</span>
          <div class="leading-tight">
            <span class="font-display font-extrabold text-sm sm:text-base block">LogicCraft</span>
            <span class="hidden sm:block text-[10px] font-bold text-[#D6249F]">Powered by SYRA Solutions</span>
          </div>
        </a>

        <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button id="drawerToggleBtn" type="button" title="Cheat-Sheets" class="btn-outline-ink inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs">
            <i data-lucide="library" class="w-3.5 h-3.5"></i>
            <span class="hidden sm:inline">Cheat-Sheets</span>
          </button>
          <button id="focusToggleBtn" type="button" title="Focus Mode" class="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border-2 border-[#10231F]">
            <i data-lucide="maximize-2" class="w-3.5 h-3.5"></i>
            <span>${prefs.focusMode ? 'Exit Focus' : 'Focus'}</span>
          </button>
          <button id="readableToggleBtn" type="button" title="Readable Spacing" class="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-xl border-2 border-[#10231F]">
            <i data-lucide="type" class="w-4 h-4"></i>
          </button>
          <button id="themeToggleBtn" type="button" aria-label="Toggle theme" title="Toggle Light/Dark theme" class="inline-flex items-center justify-center w-9 h-9 rounded-xl border-2 border-[var(--border)]">
            <i data-lucide="moon" class="w-4 h-4 dark:hidden"></i>
            <i data-lucide="sun" class="w-4 h-4 hidden dark:inline text-[#FFC400]"></i>
          </button>
          <div class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#FFC400] border-2 border-[#10231F] text-[#10231F] text-xs font-extrabold focus-hide">
            <span>★ ${xp} XP</span>
          </div>
          <div class="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#00B8A9]/25 border-2 border-[#10231F] text-[#10231F] text-xs font-extrabold focus-hide">
            <span>🔥 ${streak}d</span>
          </div>
          <a href="/profile" data-route="/profile" class="marble-ball w-9 h-9 text-xs">${escapeHtml(initial)}</a>
        </div>
      </header>

      <div class="flex flex-1 min-h-0">
        <!-- Desktop Left Sidebar -->
        <aside class="hidden md:flex flex-col w-56 shrink-0 border-r-2 border-[#10231F] bg-[#F6F7F5] px-3 py-4 gap-1.5 focus-hide">
          <a href="/dashboard" data-route="/dashboard" class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold border-2 transition ${activeRoute === '/dashboard' ? 'bg-[#FFC400] border-[#10231F]' : 'border-transparent hover:bg-white'}">
            <i data-lucide="layout-dashboard" class="w-4 h-4"></i><span>Dashboard</span>
          </a>
          ${navItems.map(n => `
            <a href="${n.route}" data-route="${n.route}" class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold border-2 transition ${activeRoute === n.route ? 'bg-[#FFC400] border-[#10231F]' : 'border-transparent hover:bg-white'}">
              <i data-lucide="${n.icon}" class="w-4 h-4"></i><span>${n.label}</span>
            </a>
          `).join('')}
        </aside>

        <!-- Main Content -->
        <main class="flex-1 min-w-0 p-4 sm:p-6 pb-24 md:pb-8 max-w-6xl mx-auto w-full">
          ${mainHtml}
        </main>
      </div>

      <!-- Mobile 4-Tab Bottom Navigation -->
      <nav aria-label="Mobile navigation" class="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white border-t-2 border-[#10231F] grid grid-cols-4 items-center px-1 focus-hide">
        ${navItems.map(n => `
          <a href="${n.route}" data-route="${n.route}" class="flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${activeRoute === n.route ? 'text-[#D6249F]' : 'text-[#455A55]'}">
            <i data-lucide="${n.icon}" class="w-5 h-5"></i><span>${n.label}</span>
          </a>
        `).join('')}
      </nav>

      ${renderCheatSheetDrawer()}
    </div>`;
  }

  function renderCheatSheetDrawer() {
    if (!drawerOpen) return '';
    const q = drawerSearch.toLowerCase();
    const items = (global.LogicCraftCheatSheets || []).filter(r =>
      !q || r.title.toLowerCase().includes(q) || r.cat.toLowerCase().includes(q) || r.summary.toLowerCase().includes(q)
    );
    return `
    <div class="fixed inset-0 z-50 flex justify-end bg-[#10231F]/50" id="drawerBackdrop">
      <aside class="w-full max-w-md bg-white h-full border-l-4 border-[#10231F] flex flex-col">
        <div class="px-5 py-4 border-b-2 border-[#10231F] flex items-center justify-between">
          <div class="font-display font-extrabold text-base">Cheat-Sheets</div>
          <button id="closeDrawerBtn" type="button" class="w-8 h-8 rounded-xl border-2 border-[#10231F] flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
        </div>
        <div class="p-4 space-y-3 border-b-2 border-[#D6DDD9]">
          <input id="drawerSearchInp" type="text" value="${escapeHtml(drawerSearch)}" placeholder="Search syntax..." class="w-full px-3 py-2 rounded-xl border-2 border-[#10231F] text-xs" />
          <div class="flex gap-1">
            ${['Python', 'C', 'Java', 'JavaScript'].map(l => `
              <button type="button" data-drawer-lang="${l}" class="px-2.5 py-1 rounded-lg border-2 border-[#10231F] text-xs font-bold ${drawerLang === l ? 'bg-[#FFC400]' : 'bg-white'}">${l}</button>
            `).join('')}
          </div>
        </div>
        <div class="flex-1 overflow-y-auto custom-scroll p-4 space-y-3">
          ${items.map(r => `
            <div class="p-3.5 rounded-2xl border-2 border-[#10231F] space-y-2">
              <div class="text-xs font-extrabold text-[#D6249F]">${escapeHtml(r.cat)} · ${escapeHtml(r.title)}</div>
              <p class="text-xs text-[#455A55]">${escapeHtml(r.summary)}</p>
              <pre class="rounded-xl bg-[#10231F] text-white p-2.5 text-[11px] code-area overflow-x-auto">${escapeHtml(r.langs[drawerLang])}</pre>
            </div>
          `).join('')}
        </div>
      </aside>
    </div>`;
  }

  function bindShellEvents(rerender) {
    const dt = document.getElementById('drawerToggleBtn');
    if (dt) dt.onclick = () => { drawerOpen = true; rerender(); };
    const cd = document.getElementById('closeDrawerBtn');
    if (cd) cd.onclick = () => { drawerOpen = false; rerender(); };
    const bd = document.getElementById('drawerBackdrop');
    if (bd) bd.onclick = (e) => { if (e.target.id === 'drawerBackdrop') { drawerOpen = false; rerender(); } };
    const ds = document.getElementById('drawerSearchInp');
    if (ds) {
      ds.oninput = () => {
        drawerSearch = ds.value;
        rerender();
        const nf = document.getElementById('drawerSearchInp');
        if (nf) { nf.focus(); nf.setSelectionRange(nf.value.length, nf.value.length); }
      };
    }
    document.querySelectorAll('[data-drawer-lang]').forEach(btn => {
      btn.onclick = () => { drawerLang = btn.dataset.drawerLang; rerender(); };
    });
  }

  global.LogicCraftShell = { renderAppShell, bindShellEvents };
})(window);
